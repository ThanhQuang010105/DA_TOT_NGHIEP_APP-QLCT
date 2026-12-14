import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { t, tf } from '@/core/i18n/vi';
import { formatTenths, formatVnd } from '@/core/money';
import { Icon } from '@/shared/Icon';
import { categoryIcon } from '@/shared/icons';
import { colors, tabular } from '@/shared/theme';
import { buildDonutParts, MAX_DONUT_SLICES } from '../logic/reportPresentation';
import type { CategorySlice } from '../types';

const DONUT_SIZE = 204;
const DONUT_RADIUS = 72;
const DONUT_STROKE = 28;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

/**
 * Biểu đồ Donut cơ cấu theo danh mục + chú giải đầy đủ (BR-F05-06, BR-F05-07, BR-F05-09).
 * Tối đa 7 mảng bấm được + 1 mảng "Còn lại" (màu `colors.outline`, không bấm được); chú giải liệt kê mọi danh mục.
 */
export function DonutChart(props: {
  slices: CategorySlice[];
  total: number;
  onSelectCategory: (categoryId: string) => void;
}) {
  const parts = buildDonutParts(props.slices, MAX_DONUT_SLICES);
  const restCount = props.slices.length > MAX_DONUT_SLICES ? props.slices.length - (MAX_DONUT_SLICES - 1) : 0;
  let offset = 0;

  return (
    <View>
      <View style={styles.donutWrap} testID="report-donut">
        <Svg width={DONUT_SIZE} height={DONUT_SIZE} viewBox={`0 0 ${DONUT_SIZE} ${DONUT_SIZE}`}>
          <Circle
            cx={DONUT_SIZE / 2}
            cy={DONUT_SIZE / 2}
            r={DONUT_RADIUS}
            fill="none"
            stroke={colors.surfaceContainer}
            strokeWidth={DONUT_STROKE}
          />
          <G rotation={-90} origin={`${DONUT_SIZE / 2}, ${DONUT_SIZE / 2}`}>
            {parts.map((p, i) => {
              const len = props.total > 0 ? (p.value / props.total) * DONUT_CIRCUMFERENCE : 0;
              const gap = Math.max(0, DONUT_CIRCUMFERENCE - len);
              const el = (
                <Circle
                  key={p.id ?? `rest-${i}`}
                  testID={p.id ? `report-slice-${p.id}` : 'report-slice-rest'}
                  cx={DONUT_SIZE / 2}
                  cy={DONUT_SIZE / 2}
                  r={DONUT_RADIUS}
                  fill="none"
                  stroke={p.color ?? colors.outline}
                  strokeWidth={DONUT_STROKE}
                  strokeDasharray={`${len} ${gap}`}
                  strokeDashoffset={-offset}
                  onPress={p.id ? () => props.onSelectCategory(p.id as string) : undefined}
                />
              );
              offset += len;
              return el;
            })}
          </G>
        </Svg>
        <View style={styles.donutCenter} pointerEvents="none">
          <Text style={styles.donutLabel}>{t('report.pie.centerTotal')}</Text>
          <Text style={styles.donutValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
            {formatVnd(props.total)}
          </Text>
        </View>
      </View>

      {restCount > 0 ? (
        <Text style={styles.restHint} testID="report-donut-rest-hint">
          {tf('report.pie.restHint', { n: restCount })}
        </Text>
      ) : null}

      <View style={styles.legendList}>
        {props.slices.map((s, idx) => (
          <Pressable
            key={s.categoryId}
            accessibilityRole="button"
            onPress={() => props.onSelectCategory(s.categoryId)}
            style={({ pressed }) => [
              styles.legendRow,
              idx < props.slices.length - 1 && styles.legendBorder,
              pressed && styles.legendPressed,
            ]}
            testID={`report-legend-${s.categoryId}`}
          >
            <View style={[styles.swatch, { backgroundColor: s.color }]}>
              <Icon name={categoryIcon(s.icon)} size={14} color={colors.onPrimary} />
            </View>
            <View style={styles.legendBody}>
              <Text style={styles.legendName} numberOfLines={1}>
                {s.name + (s.archived ? t('report.pie.archivedSuffix') : '')}
              </Text>
              <Text style={styles.legendCount}>{tf('report.pie.txCount', { n: s.count })}</Text>
            </View>
            <Text style={styles.legendAmt} numberOfLines={1}>
              {formatVnd(s.total)}
            </Text>
            <View style={styles.pctPill}>
              <Text style={styles.legendPct}>{formatTenths(s.percentTenths)}</Text>
            </View>
            <Icon name="chevron-right" size={18} color={colors.outline} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  donutWrap: { alignItems: 'center', marginVertical: 8 },
  donutCenter: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 58,
  },
  donutLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.8, color: colors.muted },
  donutValue: { fontSize: 15, fontWeight: '800', color: colors.onSurface, marginTop: 2, ...tabular },
  restHint: { fontSize: 12, color: colors.muted, textAlign: 'center', marginBottom: 6, paddingHorizontal: 8 },
  legendList: { marginTop: 6 },
  legendRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  legendBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.surfaceContainerHighest },
  legendPressed: { backgroundColor: colors.surfaceContainerLow },
  swatch: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  legendBody: { flex: 1 },
  legendName: { fontSize: 14, fontWeight: '600', color: colors.onSurface },
  legendCount: { fontSize: 11, color: colors.muted, marginTop: 1, ...tabular },
  legendAmt: { fontSize: 14, fontWeight: '700', color: colors.onSurface, ...tabular },
  pctPill: {
    minWidth: 52,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainer,
    alignItems: 'flex-end',
  },
  legendPct: { fontSize: 12, fontWeight: '700', color: colors.muted, ...tabular },
});

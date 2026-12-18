import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { ReportPeriod } from '@/core/types';
import { Icon } from '@/shared/Icon';
import { colors, sizes, tabular } from '@/shared/theme';
import { formatBarAxisLabel, formatBarTooltipRange } from '../logic/reportPresentation';
import type { Bar } from '../types';

const BAR_HEIGHT = 132;

/**
 * Biểu đồ cột Thu & Chi theo từng đoạn của kỳ (REQ-F05-05, F05 §5.2.d).
 * Chạm vào một cột để xem chú thích nổi "{khoảng ngày}: Thu {x}, Chi {y}" và mở danh sách giao dịch đoạn đó.
 */
export function IncomeExpenseBarChart(props: {
  period: ReportPeriod;
  bars: Bar[];
  selectedIndex: number | null;
  onSelectIndex: (index: number | null) => void;
  onOpenBar: (bar: Bar) => void;
}) {
  const max = Math.max(1, ...props.bars.flatMap((b) => [b.income, b.expense]));
  const selectedBar = props.selectedIndex !== null ? props.bars[props.selectedIndex] ?? null : null;

  const toggle = (index: number) => {
    props.onSelectIndex(props.selectedIndex === index ? null : index);
  };

  return (
    <View testID="report-bars">
      {selectedBar ? (
        <View style={styles.tooltip} testID="report-bar-tooltip">
          <Text style={styles.tooltipText}>
            {tf('report.bar.tooltip', {
              range: formatBarTooltipRange(props.period, selectedBar),
              income: formatVnd(selectedBar.income),
              expense: formatVnd(selectedBar.expense),
            })}
          </Text>
          <Pressable
            testID="report-bar-drilldown"
            accessibilityRole="button"
            onPress={() => props.onOpenBar(selectedBar)}
            style={({ pressed }) => [styles.tooltipBtn, pressed && styles.tooltipBtnPressed]}
          >
            <Text style={styles.tooltipBtnText}>{t('report.bar.viewTransactions')}</Text>
            <Icon name="chevron-right" size={16} color={colors.primaryStrong} />
          </Pressable>
        </View>
      ) : (
        <Text style={styles.tapHint}>{t('report.bar.tapHint')}</Text>
      )}

      <View style={styles.chartArea}>
        <View style={styles.gridOverlay} pointerEvents="none">
          <View style={styles.gridLine} />
          <View style={styles.gridLine} />
          <View style={styles.gridLine} />
        </View>
        <View style={styles.columnsRow}>
          {props.bars.map((b, i) => {
            const selected = props.selectedIndex === i;
            const incH = Math.max(b.income > 0 ? 4 : 0, (b.income / max) * BAR_HEIGHT);
            const expH = Math.max(b.expense > 0 ? 4 : 0, (b.expense / max) * BAR_HEIGHT);
            return (
              <Pressable
                key={b.from + i}
                testID={`report-bar-${i}`}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => toggle(i)}
                style={[styles.colPress, selected && styles.colPressActive]}
              >
                <View style={styles.barPair}>
                  <View style={[styles.bar, styles.barIncome, { height: incH }]} />
                  <View style={[styles.bar, styles.barExpense, { height: expH }]} />
                </View>
                <Text
                  style={[styles.barLabel, selected && styles.barLabelActive]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.6}
                >
                  {formatBarAxisLabel(props.period, b, i)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.barLegendRow}>
        <View style={styles.barLegendItem}>
          <View style={[styles.barLegendDot, { backgroundColor: colors.income }]} />
          <Text style={styles.legendText}>{t('report.card.income')}</Text>
        </View>
        <View style={styles.barLegendItem}>
          <View style={[styles.barLegendDot, { backgroundColor: colors.chartExpense }]} />
          <Text style={styles.legendText}>{t('report.card.expense')}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tapHint: { fontSize: 12, color: colors.muted, marginBottom: 10 },
  tooltip: {
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    borderRadius: sizes.radius,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    gap: 8,
  },
  tooltipText: { fontSize: 13, fontWeight: '600', color: colors.onSurface, ...tabular },
  tooltipBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.secondaryContainer,
  },
  tooltipBtnPressed: { opacity: 0.8 },
  tooltipBtnText: { fontSize: 12, fontWeight: '700', color: colors.primaryStrong },
  chartArea: { position: 'relative', paddingTop: 4 },
  gridOverlay: {
    position: 'absolute',
    top: 4,
    height: BAR_HEIGHT,
    left: 0,
    right: 0,
    justifyContent: 'space-between',
  },
  gridLine: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.surfaceContainerHigh,
  },
  columnsRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  colPress: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  colPressActive: {
    backgroundColor: colors.secondaryContainer,
    borderColor: colors.primary,
  },
  barPair: {
    width: '100%',
    height: BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 3,
  },
  bar: {
    width: '38%',
    maxWidth: 12,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  barIncome: { backgroundColor: colors.income },
  barExpense: { backgroundColor: colors.chartExpense },
  barLabel: { fontSize: 11, fontWeight: '500', color: colors.muted, textAlign: 'center', marginTop: 6, ...tabular },
  barLabelActive: { color: colors.primaryStrong, fontWeight: '700' },
  barLegendRow: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 12 },
  barLegendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  barLegendDot: { width: 10, height: 10, borderRadius: 3 },
  legendText: { fontSize: 12, color: colors.muted },
});

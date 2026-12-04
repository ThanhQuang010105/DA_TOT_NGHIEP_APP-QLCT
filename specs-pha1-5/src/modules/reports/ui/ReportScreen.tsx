import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { monthLabel, weekLabel } from '@/core/date';
import { formatSignedVnd, formatTenths, formatVnd } from '@/core/money';
import type { IsoDate, ReportPeriod } from '@/core/types';
import { useLoad } from '@/shared/hooks';
import { Icon } from '@/shared/Icon';
import { categoryIcon } from '@/shared/icons';
import { colors, shadow, sizes, tabular } from '@/shared/theme';
import { Async, Card, EmptyState, Segmented, TabHeader } from '@/shared/ui';
import type { Bar, CategorySlice, Report, ReportService } from '../types';

export interface ReportUi {
  reports: ReportService;
  today: () => IsoDate;
}

const PERIODS: { value: ReportPeriod; label: string }[] = [
  { value: 'week', label: 'Tuần' },
  { value: 'month', label: 'Tháng' },
  { value: 'year', label: 'Năm' },
];
const PERIOD_PREV: Record<ReportPeriod, string> = { week: 'tuần trước', month: 'tháng trước', year: 'năm trước' };
const MAX_SLICES = 8; // 7 hạng mục lớn nhất + "Còn lại" (BR-F05-07)

function rangeLabel(r: Report): string {
  if (r.period === 'week') return weekLabel(r.range.from, r.range.to);
  if (r.period === 'month') return monthLabel(r.range.from);
  return `Năm ${r.range.from.slice(0, 4)}`;
}

function barLabel(period: ReportPeriod, b: Bar, i: number): string {
  if (period === 'year') return `T${i + 1}`;
  if (period === 'week') return ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][i] ?? '';
  const a = b.from.slice(8);
  return b.from === b.to ? a : `${a}–${b.to.slice(8)}`;
}

/** SCR-50 Báo cáo theo kỳ: KPI dòng tiền, so sánh kỳ trước, biểu đồ Donut theo hạng mục và biểu đồ cột Thu/Chi có đường gióng. */
export function ReportScreen(props: { ui: ReportUi }) {
  const { ui } = props;
  const router = useRouter();
  const [period, setPeriod] = useState<ReportPeriod>('month');
  const [anchor, setAnchor] = useState<IsoDate>(ui.today());
  const [pieKind, setPieKind] = useState<'expense' | 'income'>('expense');
  const { state, reload } = useLoad(async () => {
    const r = await ui.reports.getReport({ period, anchor });
    if (!r.ok) throw new Error(r.error.message);
    return r.value;
  }, [period, anchor]);

  const openList = (r: Report, categoryId?: string) => {
    const filter = { from: r.range.from, to: r.range.to, kinds: [pieKind], ...(categoryId ? { categoryId } : {}) };
    router.push({ pathname: '/transactions', params: { filter: encodeURIComponent(JSON.stringify(filter)) } });
  };
  const openKind = (r: Report, kind: 'expense' | 'income') => {
    const filter = { from: r.range.from, to: r.range.to, kinds: [kind] };
    router.push({ pathname: '/transactions', params: { filter: encodeURIComponent(JSON.stringify(filter)) } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} testID="report-root">
      <TabHeader title="Báo cáo" />
      <View style={{ paddingHorizontal: 16 }}>
        <Segmented
          options={PERIODS}
          value={period}
          onChange={(p) => {
            setPeriod(p);
            setAnchor(ui.today());
          }}
          testID="report-period"
        />
      </View>
      <Async state={state} onRetry={reload} errorMessage="Không tải được báo cáo." skeletonLines={8}>
        {(r) => {
          const slices = pieKind === 'expense' ? r.expenseSlices : r.incomeSlices;
          const sum = slices.reduce((s, x) => s + x.total, 0);
          const net = r.totals.net;
          const compare = (kind: 'expense' | 'income') => {
            const c = r.change[kind];
            if (c.percent === null) return <Text style={styles.cmpMuted}>{`${kind === 'expense' ? 'Chi' : 'Thu'}: Kỳ trước chưa có dữ liệu`}</Text>;
            if (c.diff === 0) return <Text style={styles.cmpMuted}>{`${kind === 'expense' ? 'Chi' : 'Thu'} không đổi so với ${PERIOD_PREV[r.period]}`}</Text>;
            const up = c.diff > 0;
            const good = kind === 'expense' ? !up : up; // chi giảm / thu tăng là tốt (BR-F05-14)
            const fg = good ? colors.primaryStrong : colors.onErrorContainer;
            const bg = good ? colors.secondaryContainer : colors.errorContainer;
            return (
              <View style={[styles.trendBadge, { backgroundColor: bg }]}>
                <Icon name={up ? 'trending-up' : 'trending-down'} size={15} color={fg} />
                <Text style={[styles.cmp, { color: fg }]}>
                  {`${kind === 'expense' ? 'Chi' : 'Thu'} ${up ? 'tăng' : 'giảm'} ${Math.abs(c.percent)}% (${c.diff > 0 ? '+' : '−'}${formatVnd(Math.abs(c.diff))}) vs ${PERIOD_PREV[r.period]}`}
                </Text>
              </View>
            );
          };
          return (
            <View style={{ flex: 1 }}>
              <View style={styles.navBar}>
                <NavBtn icon="chevron-left" disabled={!r.canGoPrevious} onPress={() => setAnchor(ui.reports.shiftAnchor(period, anchor, -1))} testID="report-prev" />
                <View style={{ alignItems: 'center' }}>
                  <Text style={styles.navLabel} testID="report-range">{rangeLabel(r)}</Text>
                  {r.range.to >= ui.today() ? <Text style={styles.note}>Kỳ này đang diễn ra</Text> : null}
                </View>
                <NavBtn icon="chevron-right" disabled={!r.canGoNext} onPress={() => setAnchor(ui.reports.shiftAnchor(period, anchor, 1))} testID="report-next" />
              </View>

              <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 }}>
                <View style={styles.cards}>
                  <Pressable style={({ pressed }) => [styles.stat, pressed && { opacity: 0.9 }]} onPress={() => openKind(r, 'expense')} testID="report-expense">
                    <Text style={styles.statLabel}>Chi tiêu</Text>
                    <Text style={[styles.statValue, { color: colors.expense }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                      {formatVnd(r.totals.expense)}
                    </Text>
                  </Pressable>
                  <Pressable style={({ pressed }) => [styles.stat, pressed && { opacity: 0.9 }]} onPress={() => openKind(r, 'income')} testID="report-income">
                    <Text style={styles.statLabel}>Thu nhập</Text>
                    <Text style={[styles.statValue, { color: colors.income }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                      {formatVnd(r.totals.income)}
                    </Text>
                  </Pressable>
                  <View style={styles.stat} testID="report-net">
                    <Text style={styles.statLabel}>Chênh lệch</Text>
                    <Text
                      style={[styles.statValue, { color: net < 0 ? colors.danger : colors.onSurface }]}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.75}
                    >
                      {(net > 0 ? '+' : '') + formatVnd(net)}
                    </Text>
                  </View>
                </View>

                <View style={{ gap: 6, marginBottom: 14 }}>
                  {compare('expense')}
                  {compare('income')}
                </View>

                {r.isEmpty ? (
                  <Card>
                    <EmptyState icon="bar-chart" message="Chưa có giao dịch trong kỳ này." actionLabel="Thêm giao dịch" onAction={() => router.push('/transactions/new')} />
                  </Card>
                ) : (
                  <>
                    <Card>
                      <View style={styles.cardHead}>
                        <Text style={styles.cardTitle}>Cơ cấu theo danh mục</Text>
                      </View>
                      <Segmented options={[{ value: 'expense', label: 'Chi tiêu' }, { value: 'income', label: 'Thu nhập' }]} value={pieKind} onChange={setPieKind} testID="report-pie-kind" />
                      {slices.length === 0 ? (
                        <Text style={[styles.cmpMuted, { textAlign: 'center', paddingVertical: 20 }]}>Không có dữ liệu cho loại này.</Text>
                      ) : (
                        <>
                          <Donut slices={slices} total={sum} onSlice={(id) => openList(r, id)} />
                          <View style={{ marginTop: 6 }}>
                            {slices.map((s, idx) => (
                              <Pressable
                                key={s.categoryId}
                                accessibilityRole="button"
                                onPress={() => openList(r, s.categoryId)}
                                style={({ pressed }) => [
                                  styles.legend,
                                  idx < slices.length - 1 && styles.legendBorder,
                                  pressed && { backgroundColor: colors.surfaceContainerLow },
                                ]}
                                testID={`report-legend-${s.categoryId}`}
                              >
                                <View style={[styles.swatch, { backgroundColor: s.color }]}>
                                  <Icon name={categoryIcon(s.icon)} size={14} color={colors.onPrimary} />
                                </View>
                                <Text style={styles.legendName} numberOfLines={1}>
                                  {s.name + (s.archived ? ' (đã lưu trữ)' : '')}
                                </Text>
                                <Text style={styles.legendAmt}>{formatSignedVnd(pieKind, s.total).slice(1)}</Text>
                                <View style={styles.pctPill}>
                                  <Text style={styles.legendPct}>{formatTenths(s.percentTenths)}</Text>
                                </View>
                              </Pressable>
                            ))}
                          </View>
                        </>
                      )}
                    </Card>

                    <Card>
                      <Text style={[styles.cardTitle, { marginBottom: 14 }]}>Biến động Thu & Chi</Text>
                      <Bars period={r.period} bars={r.bars} />
                    </Card>
                  </>
                )}
              </ScrollView>
            </View>
          );
        }}
      </Async>
    </View>
  );
}

function NavBtn(props: { icon: 'chevron-left' | 'chevron-right'; disabled: boolean; onPress: () => void; testID: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={props.disabled}
      onPress={props.onPress}
      testID={props.testID}
      style={[styles.navBtn, props.disabled && { opacity: 0.3 }]}
    >
      <Icon name={props.icon} size={22} color={colors.onSurface} />
    </Pressable>
  );
}

/** Biểu đồ tròn rỗng giữa; tối đa 8 mảng, phần dư gộp thành "Còn lại" không bấm được (BR-F05-07, DEC-52). */
function Donut(props: { slices: CategorySlice[]; total: number; onSlice: (categoryId: string) => void }) {
  const size = 204;
  const r = 72;
  const stroke = 28;
  const circ = 2 * Math.PI * r;
  const main = props.slices.length > MAX_SLICES ? props.slices.slice(0, MAX_SLICES - 1) : props.slices;
  const restTotal = props.slices.length > MAX_SLICES ? props.slices.slice(MAX_SLICES - 1).reduce((s, x) => s + x.total, 0) : 0;
  const parts = [
    ...main.map((s) => ({ id: s.categoryId as string | null, color: s.color, value: s.total })),
    ...(restTotal > 0 ? [{ id: null, color: colors.outline, value: restTotal }] : []),
  ];
  let offset = 0;
  return (
    <View style={{ alignItems: 'center', marginVertical: 8 }} testID="report-donut">
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors.surfaceContainer} strokeWidth={stroke} />
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          {parts.map((p, i) => {
            const len = props.total > 0 ? (p.value / props.total) * circ : 0;
            const el = (
              <Circle
                key={p.id ?? `rest-${i}`}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={p.color}
                strokeWidth={stroke}
                strokeDasharray={`${len} ${circ - len}`}
                strokeDashoffset={-offset}
                onPress={p.id ? () => props.onSlice(p.id as string) : undefined}
              />
            );
            offset += len;
            return el;
          })}
        </G>
      </Svg>
      <View style={styles.donutCenter} pointerEvents="none">
        <Text style={styles.donutLabel}>TỔNG CỘNG</Text>
        <Text style={styles.donutValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
          {formatVnd(props.total)}
        </Text>
      </View>
    </View>
  );
}

/** Biểu đồ cột có đường gióng ngang tinh tế và đầu cột bo tròn. */
function Bars(props: { period: ReportPeriod; bars: Bar[] }) {
  const max = Math.max(1, ...props.bars.flatMap((b) => [b.income, b.expense]));
  const H = 132;
  return (
    <View testID="report-bars">
      <View style={{ height: H + 4, justifyContent: 'flex-end' }}>
        <View style={styles.gridOverlay} pointerEvents="none">
          <View style={styles.gridLine} />
          <View style={styles.gridLine} />
          <View style={styles.gridLine} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: H, gap: 4 }}>
          {props.bars.map((b, i) => (
            <View key={b.from + i} style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 3 }}>
              <View
                style={{
                  width: '38%',
                  maxWidth: 12,
                  height: Math.max(b.income > 0 ? 3 : 0, (b.income / max) * H),
                  backgroundColor: colors.income,
                  borderTopLeftRadius: 4,
                  borderTopRightRadius: 4,
                }}
              />
              <View
                style={{
                  width: '38%',
                  maxWidth: 12,
                  height: Math.max(b.expense > 0 ? 3 : 0, (b.expense / max) * H),
                  backgroundColor: colors.chartExpense,
                  borderTopLeftRadius: 4,
                  borderTopRightRadius: 4,
                }}
              />
            </View>
          ))}
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 4, marginTop: 6 }}>
        {props.bars.map((b, i) => (
          <Text key={b.from + i} style={styles.barLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
            {barLabel(props.period, b, i)}
          </Text>
        ))}
      </View>
      <View style={styles.barLegendRow}>
        <View style={styles.barLegendItem}>
          <View style={[styles.barLegendDot, { backgroundColor: colors.income }]} />
          <Text style={styles.cmpMuted}>Thu nhập</Text>
        </View>
        <View style={styles.barLegendItem}>
          <View style={[styles.barLegendDot, { backgroundColor: colors.chartExpense }]} />
          <Text style={styles.cmpMuted}>Chi tiêu</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 6,
    paddingHorizontal: 6,
    paddingVertical: 4,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  navBtn: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  navLabel: { fontSize: 15, fontWeight: '700', color: colors.onSurface },
  note: { fontSize: 11, fontWeight: '500', color: colors.muted, marginTop: 1 },
  cards: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: sizes.radius,
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  statLabel: { fontSize: 12, fontWeight: '600', color: colors.muted },
  statValue: { fontSize: 15, fontWeight: '800', color: colors.onSurface, marginTop: 4, ...tabular },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  cmp: { fontSize: 12, fontWeight: '600', flex: 1, ...tabular },
  cmpMuted: { fontSize: 12, color: colors.muted },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.onSurface, letterSpacing: -0.2 },
  legend: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  legendBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.surfaceContainerHighest },
  swatch: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  legendName: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.onSurface },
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
  gridOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'space-between',
  },
  gridLine: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.surfaceContainerHigh,
  },
  barLabel: { flex: 1, fontSize: 11, fontWeight: '500', color: colors.muted, textAlign: 'center', ...tabular },
  barLegendRow: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 12 },
  barLegendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  barLegendDot: { width: 10, height: 10, borderRadius: 3 },
});

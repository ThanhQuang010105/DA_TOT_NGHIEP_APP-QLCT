import { Icon, type IconName } from '@/shared/Icon';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { monthLabel, weekLabel } from '@/core/date';
import { formatSignedVnd, formatTenths, formatVnd } from '@/core/money';
import type { IsoDate, ReportPeriod } from '@/core/types';
import { useLoad } from '@/shared/hooks';
import { categoryIcon } from '@/shared/icons';
import { colors, sizes } from '@/shared/theme';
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
const REST_COLOR = '#9E9E9E';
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

/** SCR-50 Báo cáo theo kỳ: tổng, so sánh kỳ trước, biểu đồ tròn theo hạng mục, biểu đồ cột (BR-F05). */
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
        <Segmented options={PERIODS} value={period} onChange={(p) => { setPeriod(p); setAnchor(ui.today()); }} testID="report-period" />
      </View>
      <Async state={state} onRetry={reload} errorMessage="Không tải được báo cáo." skeletonLines={8}>
        {(r) => {
          const slices = pieKind === 'expense' ? r.expenseSlices : r.incomeSlices;
          const sum = slices.reduce((s, x) => s + x.total, 0);
          const net = r.totals.net;
          const compare = (kind: 'expense' | 'income') => {
            const c = r.change[kind];
            if (c.percent === null) return <Text style={styles.cmpMuted}>Kỳ trước không có dữ liệu</Text>;
            if (c.diff === 0) return <Text style={styles.cmpMuted}>{`Không đổi so với ${PERIOD_PREV[r.period]}`}</Text>;
            const up = c.diff > 0;
            const good = kind === 'expense' ? !up : up; // chi giảm / thu tăng là tốt (BR-F05-14)
            const color = good ? colors.income : colors.danger;
            return (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Icon name={up ? 'arrow-upward' : 'arrow-downward'} size={14} color={color} />
                <Text style={[styles.cmp, { color }]}>{`${kind === 'expense' ? 'Chi' : 'Thu'} ${up ? 'tăng' : 'giảm'} ${Math.abs(c.percent)}% (${c.diff > 0 ? '+' : '-'}${formatVnd(Math.abs(c.diff))}) so với ${PERIOD_PREV[r.period]}`}</Text>
              </View>
            );
          };
          return (
            <View style={{ flex: 1 }}>
              <View style={styles.nav}>
                <NavBtn icon="chevron-left" disabled={!r.canGoPrevious} onPress={() => setAnchor(ui.reports.shiftAnchor(period, anchor, -1))} testID="report-prev" />
                <Text style={styles.navLabel} testID="report-range">{rangeLabel(r)}</Text>
                <NavBtn icon="chevron-right" disabled={!r.canGoNext} onPress={() => setAnchor(ui.reports.shiftAnchor(period, anchor, 1))} testID="report-next" />
              </View>
              {r.range.to >= ui.today() ? <Text style={styles.note}>Kỳ này chưa kết thúc</Text> : null}
              <ScrollBody>
                <View style={styles.cards}>
                  <Pressable style={styles.stat} onPress={() => openKind(r, 'expense')} testID="report-expense">
                    <Text style={styles.statLabel}>Chi</Text>
                    <Text style={[styles.statValue, { color: colors.expense }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>{formatVnd(r.totals.expense)}</Text>
                  </Pressable>
                  <Pressable style={styles.stat} onPress={() => openKind(r, 'income')} testID="report-income">
                    <Text style={styles.statLabel}>Thu</Text>
                    <Text style={[styles.statValue, { color: colors.income }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>{formatVnd(r.totals.income)}</Text>
                  </Pressable>
                  <View style={styles.stat} testID="report-net">
                    <Text style={styles.statLabel}>Chênh lệch</Text>
                    <Text style={[styles.statValue, net < 0 && { color: colors.danger }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>{net > 0 ? '+' : ''}{formatVnd(net)}</Text>
                  </View>
                </View>
                <View style={{ gap: 4, marginBottom: 12 }}>{compare('expense')}{compare('income')}</View>
                {r.isEmpty ? (
                  <EmptyState icon="bar-chart" message="Chưa có giao dịch trong kỳ này." actionLabel="Thêm giao dịch" onAction={() => router.push('/transactions/new')} />
                ) : (
                  <>
                    <Segmented options={[{ value: 'expense', label: 'Chi' }, { value: 'income', label: 'Thu' }]} value={pieKind} onChange={setPieKind} testID="report-pie-kind" />
                    {slices.length === 0 ? (
                      <Text style={styles.cmpMuted}>Không có dữ liệu cho loại này.</Text>
                    ) : (
                      <Card>
                        <Donut slices={slices} total={sum} onSlice={(id) => openList(r, id)} />
                        {slices.map((s) => (
                          <Pressable key={s.categoryId} accessibilityRole="button" onPress={() => openList(r, s.categoryId)} style={styles.legend} testID={`report-legend-${s.categoryId}`}>
                            <View style={[styles.swatch, { backgroundColor: s.color }]}><Icon name={categoryIcon(s.icon)} size={14} color="#FFFFFF" /></View>
                            <Text style={styles.legendName} numberOfLines={1}>{s.name + (s.archived ? ' (đã lưu trữ)' : '')}</Text>
                            <Text style={styles.legendAmt}>{formatSignedVnd(pieKind, s.total).slice(1)}</Text>
                            <Text style={styles.legendPct}>{formatTenths(s.percentTenths)}</Text>
                          </Pressable>
                        ))}
                      </Card>
                    )}
                    <Card><Bars period={r.period} bars={r.bars} /></Card>
                  </>
                )}
              </ScrollBody>
            </View>
          );
        }}
      </Async>
    </View>
  );
}

function ScrollBody(props: { children: React.ReactNode }) {
  return <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>{props.children}</ScrollView>;
}

function NavBtn(props: { icon: 'chevron-left' | 'chevron-right'; disabled: boolean; onPress: () => void; testID: string }) {
  return (
    <Pressable accessibilityRole="button" disabled={props.disabled} onPress={props.onPress} testID={props.testID} style={[styles.navBtn, props.disabled && { opacity: 0.3 }]}>
      <Icon name={props.icon} size={26} color={colors.onSurface} />
    </Pressable>
  );
}

/** Biểu đồ tròn rỗng giữa; tối đa 8 mảng, phần dư gộp thành "Còn lại" không bấm được (BR-F05-07, DEC-52). */
function Donut(props: { slices: CategorySlice[]; total: number; onSlice: (categoryId: string) => void }) {
  const size = 200;
  const r = 70;
  const stroke = 32;
  const circ = 2 * Math.PI * r;
  const main = props.slices.length > MAX_SLICES ? props.slices.slice(0, MAX_SLICES - 1) : props.slices;
  const restTotal = props.slices.length > MAX_SLICES ? props.slices.slice(MAX_SLICES - 1).reduce((s, x) => s + x.total, 0) : 0;
  const parts = [...main.map((s) => ({ id: s.categoryId as string | null, color: s.color, value: s.total })), ...(restTotal > 0 ? [{ id: null, color: REST_COLOR, value: restTotal }] : [])];
  let offset = 0;
  return (
    <View style={{ alignItems: 'center', marginBottom: 8 }} testID="report-donut">
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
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
        <Text style={styles.donutLabel}>Tổng</Text>
        <Text style={styles.donutValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{formatVnd(props.total)}</Text>
      </View>
    </View>
  );
}

/** Biểu đồ cột: hai cột mỗi đoạn (Thu xanh lá, Chi cam), vẽ bằng View. */
function Bars(props: { period: ReportPeriod; bars: Bar[] }) {
  const max = Math.max(1, ...props.bars.flatMap((b) => [b.income, b.expense]));
  const H = 120;
  return (
    <View testID="report-bars">
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: H + 4, gap: 4 }}>
        {props.bars.map((b, i) => (
          <View key={b.from + i} style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 2 }}>
            <View style={{ width: '40%', maxWidth: 14, height: Math.max(b.income > 0 ? 2 : 0, (b.income / max) * H), backgroundColor: colors.income, borderRadius: 2 }} />
            <View style={{ width: '40%', maxWidth: 14, height: Math.max(b.expense > 0 ? 2 : 0, (b.expense / max) * H), backgroundColor: '#EF6C00', borderRadius: 2 }} />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 4, marginTop: 4 }}>
        {props.bars.map((b, i) => (
          <Text key={b.from + i} style={styles.barLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>{barLabel(props.period, b, i)}</Text>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 16, marginTop: 8 }}>
        <Text style={styles.cmpMuted}>▮ Thu</Text>
        <Text style={[styles.cmpMuted, { color: '#EF6C00' }]}>▮ Chi</Text>
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  title: { fontSize: sizes.title, fontWeight: '700', color: colors.onSurface, marginBottom: 8 },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 },
  navBtn: { minWidth: sizes.minTouch, minHeight: sizes.minTouch, alignItems: 'center', justifyContent: 'center' },
  navLabel: { fontSize: 16, fontWeight: '700', color: colors.onSurface },
  note: { textAlign: 'center', fontSize: 12, color: colors.muted },
  cards: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  stat: { flex: 1, backgroundColor: colors.surface, borderRadius: sizes.radius, padding: 12 },
  statLabel: { fontSize: 13, color: colors.muted },
  statValue: { fontSize: 16, fontWeight: '700', color: colors.onSurface, marginTop: 4 },
  cmp: { fontSize: 13 },
  cmpMuted: { fontSize: 13, color: colors.muted },
  legend: { minHeight: sizes.minTouch, flexDirection: 'row', alignItems: 'center', gap: 8 },
  swatch: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  legendName: { flex: 1, fontSize: 14, color: colors.onSurface },
  legendAmt: { fontSize: 14, fontWeight: '600', color: colors.onSurface },
  legendPct: { width: 56, textAlign: 'right', fontSize: 13, color: colors.muted },
  donutCenter: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 60 },
  donutLabel: { fontSize: 12, color: colors.muted },
  donutValue: { fontSize: 16, fontWeight: '700', color: colors.onSurface },
  barLabel: { flex: 1, fontSize: 11, color: colors.muted, textAlign: 'center' },
});

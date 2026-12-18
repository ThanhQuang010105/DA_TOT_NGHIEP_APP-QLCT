import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { t, tf, type ViKey } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { CategoryKind, IsoDate, ReportPeriod } from '@/core/types';
import { useLoad } from '@/shared/hooks';
import { Icon } from '@/shared/Icon';
import { colors, shadow, sizes, tabular } from '@/shared/theme';
import { Async, Card, EmptyState, Segmented, TabHeader } from '@/shared/ui';
import {
  buildDrilldownFilter,
  clampReportAnchor,
  formatPeriodRangeLabel,
  stepReportAnchor,
} from '../logic/reportPresentation';
import type { Bar, Report, ReportService } from '../types';
import { DonutChart } from './DonutChart';
import { IncomeExpenseBarChart } from './IncomeExpenseBarChart';

const PREV_KEY: Record<ReportPeriod, ViKey> = {
  week: 'report.prev.week',
  month: 'report.prev.month',
  year: 'report.prev.year',
};

export interface ReportUi {
  reports: ReportService;
  today: () => IsoDate;
}

/** SCR-50 Báo cáo theo kỳ: KPI dòng tiền, so sánh kỳ trước, Donut danh mục và biểu đồ cột Thu/Chi tương tác. */
export function ReportScreen(props: { ui: ReportUi }) {
  const { ui } = props;
  const router = useRouter();
  const [period, setPeriod] = useState<ReportPeriod>('month');
  const [anchor, setAnchor] = useState<IsoDate>(() => ui.today());
  const [pieKind, setPieKind] = useState<CategoryKind>('expense');
  const [selectedBar, setSelectedBar] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const { state, reload } = useLoad(async () => {
    try {
      const r = await ui.reports.getReport({ period, anchor });
      if (!r.ok) throw new Error(r.error.message);
      return r.value;
    } finally {
      setRefreshing(false);
    }
  }, [period, anchor]);

  const periodOptions: { value: ReportPeriod; label: string }[] = [
    { value: 'week', label: t('report.period.week') },
    { value: 'month', label: t('report.period.month') },
    { value: 'year', label: t('report.period.year') },
  ];

  const pieKindOptions: { value: CategoryKind; label: string }[] = [
    { value: 'expense', label: t('report.card.expense') },
    { value: 'income', label: t('report.card.income') },
  ];

  const changePeriod = (next: ReportPeriod) => {
    setPeriod(next);
    // Giữ nguyên anchor (F05 §5.2.a) và kẹp an toàn vào [2000-01-01, today].
    setAnchor((cur) => clampReportAnchor(cur, ui.today()));
    setSelectedBar(null);
  };

  const stepPeriod = (delta: -1 | 1) => {
    setAnchor((cur) => stepReportAnchor(ui.reports.shiftAnchor, period, cur, delta, ui.today()));
    setSelectedBar(null);
  };

  const onRefresh = () => {
    setRefreshing(true);
    reload();
  };

  const pushFilter = (filter: ReturnType<typeof buildDrilldownFilter>) => {
    router.push({ pathname: '/transactions', params: { filter: encodeURIComponent(JSON.stringify(filter)) } });
  };

  const openCategory = (r: Report, categoryId: string) => {
    pushFilter(buildDrilldownFilter(r.range, { kind: pieKind, categoryId }));
  };

  const openKind = (r: Report, kind: CategoryKind) => {
    pushFilter(buildDrilldownFilter(r.range, { kind }));
  };

  const openBar = (bar: Bar) => {
    pushFilter(buildDrilldownFilter({ from: bar.from, to: bar.to }));
  };

  return (
    <View style={styles.root} testID="report-root">
      <TabHeader title={t('nav.tab.reports')} />
      <View style={styles.periodWrap}>
        <Segmented options={periodOptions} value={period} onChange={changePeriod} testID="report-period" />
      </View>
      <Async state={state} onRetry={reload} errorMessage={t('report.loadError')} skeletonLines={8}>
        {(r) => {
          const slices = pieKind === 'expense' ? r.expenseSlices : r.incomeSlices;
          const sum = slices.reduce((acc, x) => acc + x.total, 0);
          const net = r.totals.net;
          const today = ui.today();

          return (
            <View style={styles.body}>
              <View style={styles.navBar}>
                <NavBtn icon="chevron-left" disabled={!r.canGoPrevious} onPress={() => stepPeriod(-1)} testID="report-prev" />
                <View style={styles.navCenter}>
                  <Text style={styles.navLabel} testID="report-range">
                    {formatPeriodRangeLabel(r.period, r.range)}
                  </Text>
                  {r.range.to >= today ? (
                    <Text style={styles.note} testID="report-ongoing-note">
                      {t('report.ongoingNote')}
                    </Text>
                  ) : null}
                </View>
                <NavBtn icon="chevron-right" disabled={!r.canGoNext} onPress={() => stepPeriod(1)} testID="report-next" />
              </View>

              <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                  <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} tintColor={colors.primary} />
                }
              >
                <View style={styles.cards}>
                  <Pressable
                    style={({ pressed }) => [styles.stat, pressed && styles.statPressed]}
                    onPress={() => openKind(r, 'expense')}
                    testID="report-expense"
                  >
                    <Text style={styles.statLabel}>{t('report.card.expense')}</Text>
                    <Text style={[styles.statValue, { color: colors.expense }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                      {formatVnd(r.totals.expense)}
                    </Text>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [styles.stat, pressed && styles.statPressed]}
                    onPress={() => openKind(r, 'income')}
                    testID="report-income"
                  >
                    <Text style={styles.statLabel}>{t('report.card.income')}</Text>
                    <Text style={[styles.statValue, { color: colors.income }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                      {formatVnd(r.totals.income)}
                    </Text>
                  </Pressable>
                  <View style={styles.stat} testID="report-net">
                    <Text style={styles.statLabel}>{t('report.card.net')}</Text>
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

                <View style={styles.compareGroup}>
                  <ComparisonBadge report={r} kind="expense" />
                  <ComparisonBadge report={r} kind="income" />
                </View>

                {r.isEmpty ? (
                  <Card>
                    <EmptyState
                      icon="bar-chart"
                      message={t('report.empty.message')}
                      actionLabel={t('report.empty.action')}
                      onAction={() => router.push('/transactions/new')}
                    />
                  </Card>
                ) : (
                  <>
                    <Card>
                      <View style={styles.cardHead}>
                        <Text style={styles.cardTitle}>{t('report.pie.title')}</Text>
                      </View>
                      <Segmented options={pieKindOptions} value={pieKind} onChange={setPieKind} testID="report-pie-kind" />
                      {slices.length === 0 ? (
                        <Text style={styles.pieEmpty} testID="report-pie-empty">
                          {pieKind === 'expense' ? t('report.pie.emptyExpense') : t('report.pie.emptyIncome')}
                        </Text>
                      ) : (
                        <DonutChart slices={slices} total={sum} onSelectCategory={(id) => openCategory(r, id)} />
                      )}
                    </Card>

                    <Card>
                      <Text style={styles.barTitle}>{t('report.bar.title')}</Text>
                      <IncomeExpenseBarChart
                        period={r.period}
                        bars={r.bars}
                        selectedIndex={selectedBar}
                        onSelectIndex={setSelectedBar}
                        onOpenBar={openBar}
                      />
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

function ComparisonBadge(props: { report: Report; kind: CategoryKind }) {
  const { report, kind } = props;
  const c = report.change[kind];
  const prefix = kind === 'expense' ? t('report.compare.expensePrefix') : t('report.compare.incomePrefix');
  const prev = t(PREV_KEY[report.period]);

  if (c.percent === null) {
    return <Text style={styles.cmpMuted}>{tf('report.compare.noPrevious', { prefix })}</Text>;
  }
  if (c.diff === 0) {
    return <Text style={styles.cmpMuted}>{tf('report.compare.unchanged', { prefix, prev })}</Text>;
  }
  const up = c.diff > 0;
  // Chi giảm hoặc Thu tăng là tín hiệu tích cực (BR-F05-14).
  const good = kind === 'expense' ? !up : up;
  const fg = good ? colors.primaryStrong : colors.onErrorContainer;
  const bg = good ? colors.secondaryContainer : colors.errorContainer;
  const text = tf(up ? 'report.compare.up' : 'report.compare.down', {
    prefix,
    percent: Math.abs(c.percent),
    amount: formatVnd(Math.abs(c.diff)),
    prev,
  });

  return (
    <View style={[styles.trendBadge, { backgroundColor: bg }]} testID={`report-compare-${kind}`}>
      <Icon name={up ? 'trending-up' : 'trending-down'} size={15} color={fg} />
      <Text style={[styles.cmp, { color: fg }]}>{text}</Text>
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
      style={[styles.navBtn, props.disabled && styles.navBtnDisabled]}
    >
      <Icon name={props.icon} size={22} color={colors.onSurface} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  periodWrap: { paddingHorizontal: 16 },
  body: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 },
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
  navCenter: { alignItems: 'center' },
  navBtn: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  navBtnDisabled: { opacity: 0.3 },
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
  statPressed: { opacity: 0.9 },
  statLabel: { fontSize: 12, fontWeight: '600', color: colors.muted },
  statValue: { fontSize: 15, fontWeight: '800', color: colors.onSurface, marginTop: 4, ...tabular },
  compareGroup: { gap: 6, marginBottom: 14 },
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
  barTitle: { fontSize: 16, fontWeight: '700', color: colors.onSurface, letterSpacing: -0.2, marginBottom: 8 },
  pieEmpty: { fontSize: 13, color: colors.muted, textAlign: 'center', paddingVertical: 20 },
});

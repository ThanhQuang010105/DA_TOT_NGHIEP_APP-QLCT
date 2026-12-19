import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { budgetLevel, budgetPace, summarizeBudgets } from '@/core/budget';
import { formatDayMonth } from '@/core/date';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { BudgetPeriod } from '@/core/types';
import { useLoad } from '@/shared/hooks';
import { Icon } from '@/shared/Icon';
import { categoryIcon } from '@/shared/icons';
import { colors, tabular, type Tone } from '@/shared/theme';
import { Async, Card, EmptyState, IconBadge, ProgressBar, SectionHeader, TabHeader } from '@/shared/ui';
import type { BudgetStatus } from '../types';
import type { BudgetUi } from './types';

const tone = (s: BudgetStatus): Tone => (s.level === 'over' ? 'danger' : s.level === 'warn' ? 'warning' : 'primary');

/** SCR-40: danh sách ngân sách, thẻ tóm tắt tổng quan, chỉ báo tốc độ chi và deep link highlight. */
export function BudgetListScreen(props: { ui: BudgetUi; highlightBudgetId?: string; highlightKey?: string }) {
  const router = useRouter();
  const { state, reload } = useLoad(() => props.ui.budgets.list());
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const cardYRef = useRef<Record<string, number>>({});
  const handledKeyRef = useRef<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [layoutTick, setLayoutTick] = useState(0);

  useEffect(() => {
    const targetId = props.highlightBudgetId;
    if (!targetId || state.status !== 'ready') return;
    const token = `${targetId}:${props.highlightKey ?? ''}`;
    if (handledKeyRef.current === token) return;
    if (!state.data.some((s) => s.budget.id === targetId)) {
      handledKeyRef.current = token;
      return; // 10 §4: đích không còn thì mở danh sách bình thường
    }
    const y = cardYRef.current[targetId];
    if (y === undefined) return;
    handledKeyRef.current = token;
    scrollRef.current?.scrollTo({ y: Math.max(0, y - 16), animated: true });
    setHighlightedId(targetId);
    const timer = setTimeout(() => setHighlightedId((cur) => (cur === targetId ? null : cur)), 3000);
    return () => clearTimeout(timer);
  }, [props.highlightBudgetId, props.highlightKey, state, layoutTick]);

  const today = props.ui.today();

  return (
    <View style={styles.root}>
      <TabHeader
        title={t('nav.tab.budgets')}
        right={
          <Pressable
            testID="budget-add"
            accessibilityRole="button"
            hitSlop={6}
            onPress={() => router.push('/budgets/edit')}
            style={({ pressed }) => [styles.addPill, pressed && styles.pressed]}
          >
            <Icon name="add" size={18} color={colors.onPrimary} />
            <Text style={styles.addPillText}>{t('budget.list.add')}</Text>
          </Pressable>
        }
      />
      <ScrollView ref={scrollRef} style={styles.scroll} contentContainerStyle={styles.listContent}>
        <Async state={state} onRetry={reload} errorMessage={t('budget.list.loadError')} skeletonLines={4}>
          {(list) => {
            if (list.length === 0) {
              return (
                <EmptyState
                  testID="budget-empty"
                  icon="account-balance-wallet"
                  message={t('budget.list.empty')}
                  actionLabel={t('budget.list.emptyAction')}
                  onAction={() => router.push('/budgets/edit')}
                />
              );
            }
            const group = (period: BudgetPeriod) => list.filter((s) => s.budget.period === period);
            const month = group('month');
            const week = group('week');
            const primaryPeriod: BudgetPeriod = month.length > 0 ? 'month' : 'week';
            const primaryItems = month.length > 0 ? month : week;
            const summary = summarizeBudgets(
              primaryItems.map((s) => ({ spent: s.spent, limitAmount: s.budget.limitAmount, level: s.level })),
            );
            const summaryLevel = summary.totalLimit > 0 ? budgetLevel(summary.totalSpent, summary.totalLimit) : null;
            const summaryTone: Tone =
              summaryLevel === 'over' ? 'danger' : summaryLevel === 'warn' ? 'warning' : 'primary';

            const renderCard = (s: BudgetStatus) => {
              const badge =
                s.level === 'over'
                  ? { text: t('budget.list.status.over'), bg: colors.errorContainer, fg: colors.onErrorContainer }
                  : s.level === 'warn'
                    ? { text: t('budget.list.status.warn'), bg: colors.warningContainer, fg: colors.onWarningContainer }
                    : { text: t('budget.list.status.safe'), bg: colors.secondaryContainer, fg: colors.onSecondaryContainer };
              const highlighted = highlightedId === s.budget.id;
              const pace = budgetPace(s.percent, s.periodStart, s.periodEnd, today);
              const showFastPace = pace.fast && s.level !== 'over';

              return (
                <View
                  key={s.budget.id}
                  onLayout={(e) => {
                    const y = e.nativeEvent.layout.y;
                    if (cardYRef.current[s.budget.id] !== y) {
                      cardYRef.current[s.budget.id] = y;
                      if (props.highlightBudgetId === s.budget.id) setLayoutTick((n) => n + 1);
                    }
                  }}
                >
                  <Card
                    testID={`budget-card-${s.budget.id}`}
                    style={highlighted ? styles.cardHighlighted : undefined}
                    onPress={() => router.push(`/budgets/edit?id=${s.budget.id}`)}
                  >
                    <View style={styles.head}>
                      <IconBadge icon={categoryIcon(s.category.icon)} color={s.category.color} />
                      <View style={styles.headText}>
                        <Text style={styles.name} numberOfLines={1}>
                          {s.category.name + (s.category.archived ? t('budget.list.archivedSuffix') : '')}
                        </Text>
                        <Text style={styles.subTop}>
                          {s.remaining >= 0
                            ? tf('budget.list.remaining', { amount: formatVnd(s.remaining), days: s.daysLeft })
                            : tf('budget.list.exceeded', { amount: formatVnd(-s.remaining) })}
                        </Text>
                      </View>
                      <View style={[styles.statusPill, { backgroundColor: badge.bg }]}>
                        <Text style={[styles.statusText, { color: badge.fg }]}>{badge.text}</Text>
                      </View>
                    </View>
                    <ProgressBar percent={s.percent} tone={tone(s)} />
                    <View style={styles.footerMeta}>
                      <Text
                        style={styles.spentText}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.85}
                      >
                        {tf('budget.list.spentOfLimit', {
                          spent: formatVnd(s.spent),
                          limit: formatVnd(s.budget.limitAmount),
                        })}
                      </Text>
                      <Text
                        style={[
                          styles.pctText,
                          s.level === 'over' && styles.pctOver,
                          s.level === 'warn' && styles.pctWarn,
                        ]}
                      >
                        {`${s.percent}%`}
                      </Text>
                    </View>
                    {showFastPace ? (
                      <View style={styles.paceRow}>
                        <Icon name="trending-up" size={14} color={colors.warning} />
                        <Text style={styles.paceText}>
                          {tf('budget.list.paceFast', { elapsed: pace.elapsedPercent })}
                        </Text>
                      </View>
                    ) : null}
                  </Card>
                </View>
              );
            };

            return (
              <View>
                <Card testID="budget-summary-card">
                  <View style={styles.summaryHead}>
                    <Text style={styles.summaryTitle}>
                      {t(primaryPeriod === 'month' ? 'budget.list.summaryTitle.month' : 'budget.list.summaryTitle.week')}
                    </Text>
                    <Text
                      style={[
                        styles.summaryPct,
                        summaryLevel === 'over' && styles.pctOver,
                        summaryLevel === 'warn' && styles.pctWarn,
                      ]}
                    >
                      {`${summary.overallPercent}%`}
                    </Text>
                  </View>
                  <Text style={styles.summaryAmount}>
                    {tf('budget.list.summarySpent', {
                      spent: formatVnd(summary.totalSpent),
                      limit: formatVnd(summary.totalLimit),
                    })}
                  </Text>
                  <ProgressBar percent={summary.overallPercent} tone={summaryTone} />
                  <View style={styles.summaryPills}>
                    <View style={[styles.summaryChip, styles.chipSafe]}>
                      <Text style={[styles.summaryChipText, styles.chipSafeText]}>
                        {tf('budget.list.summarySafe', { n: summary.safeCount })}
                      </Text>
                    </View>
                    {summary.warnCount > 0 ? (
                      <View style={[styles.summaryChip, styles.chipWarn]}>
                        <Text style={[styles.summaryChipText, styles.chipWarnText]}>
                          {tf('budget.list.summaryWarn', { n: summary.warnCount })}
                        </Text>
                      </View>
                    ) : null}
                    {summary.overCount > 0 ? (
                      <View style={[styles.summaryChip, styles.chipOver]}>
                        <Text style={[styles.summaryChipText, styles.chipOverText]}>
                          {tf('budget.list.summaryOver', { n: summary.overCount })}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </Card>

                {month.length > 0 ? (
                  <>
                    <SectionHeader
                      title={tf('budget.list.sectionMonth', {
                        month: Number(month[0].periodStart.slice(5, 7)),
                        year: month[0].periodStart.slice(0, 4),
                      })}
                    />
                    {month.map(renderCard)}
                  </>
                ) : null}
                {week.length > 0 ? (
                  <>
                    <SectionHeader
                      title={tf('budget.list.sectionWeek', {
                        from: formatDayMonth(week[0].periodStart),
                        to: formatDayMonth(week[0].periodEnd),
                      })}
                    />
                    {week.map(renderCard)}
                  </>
                ) : null}
              </View>
            );
          }}
        </Async>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  listContent: { padding: 16, paddingBottom: 28 },
  pressed: { opacity: 0.85 },
  cardHighlighted: { borderWidth: 2, borderColor: colors.primary },
  addPill: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addPillText: { fontSize: 13, fontWeight: '700', color: colors.onPrimary },
  summaryHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4 },
  summaryTitle: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.muted },
  summaryPct: { flexShrink: 0, fontSize: 15, fontWeight: '800', color: colors.primaryStrong, ...tabular },
  summaryAmount: { fontSize: 16, fontWeight: '700', color: colors.onSurface, marginBottom: 10, ...tabular },
  summaryPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  summaryChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  summaryChipText: { fontSize: 11, fontWeight: '700' },
  chipSafe: { backgroundColor: colors.secondaryContainer },
  chipSafeText: { color: colors.onSecondaryContainer },
  chipWarn: { backgroundColor: colors.warningContainer },
  chipWarnText: { color: colors.onWarningContainer },
  chipOver: { backgroundColor: colors.errorContainer },
  chipOverText: { color: colors.onErrorContainer },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  headText: { flex: 1, minWidth: 0 },
  name: { fontSize: 16, fontWeight: '700', color: colors.onSurface },
  subTop: { fontSize: 12, color: colors.muted, marginTop: 2, ...tabular },
  statusPill: { flexShrink: 0, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  statusText: { fontSize: 11, fontWeight: '700' },
  footerMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 8 },
  spentText: { flex: 1, fontSize: 12, fontWeight: '500', color: colors.muted, ...tabular },
  pctText: { flexShrink: 0, fontSize: 13, fontWeight: '800', color: colors.primaryStrong, ...tabular },
  pctOver: { color: colors.danger },
  pctWarn: { color: colors.warning },
  paceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.surfaceContainerHigh,
  },
  paceText: { flex: 1, fontSize: 12, fontWeight: '600', color: colors.warning },
});

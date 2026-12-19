import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDate } from '@/core/date';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import { notifyDataChanged } from '@/shared/dataEvents';
import { useLoad } from '@/shared/hooks';
import { colors, shadow, sizes, tabular } from '@/shared/theme';
import {
  Async,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  IconBadge,
  ListRow,
  ProgressBar,
  Screen,
  SectionHeader,
  useSnackbar,
} from '@/shared/ui';
import type { GoalProgress } from '../types';
import { ContributionSheet } from './ContributionSheet';
import { goalDaysText, goalPeriodWord, goalRequiredText, goalTone, type GoalUi } from './types';

/** SCR-72: Chi tiết mục tiêu (kèm SCR-73 nạp/rút là bảng trượt). */
export function GoalDetailScreen(props: { ui: GoalUi; id: string }) {
  const { ui } = props;
  const router = useRouter();
  const snackbar = useSnackbar();
  const [sheet, setSheet] = useState<'deposit' | 'withdraw' | null>(null);
  const [delId, setDelId] = useState<string | null>(null);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [acting, setActing] = useState(false);

  const { state, reload } = useLoad(async () => {
    const p = await ui.goals.get(props.id);
    if (!p.ok) return null;
    const c = await ui.goals.listContributions(props.id);
    return { p: p.value, contributions: c.ok ? c.value : [] };
  }, [props.id]);

  return (
    <Screen scroll>
      <Async state={state} onRetry={reload} errorMessage={t('goal.list.loadError')}>
        {(d) => {
          if (!d) {
            return (
              <EmptyState message={t('goal.form.notFound')} actionLabel={t('common.close')} onAction={() => router.back()} />
            );
          }
          const { p, contributions } = d;
          const archived = p.status === 'archived';
          const celebrate = (before: GoalProgress, after: GoalProgress) => {
            if (before.status !== 'achieved' && after.status === 'achieved') {
              snackbar.show({ message: tf('goal.detail.achievedCelebrate', { name: after.goal.name }) });
            }
          };

          return (
            <View>
              <View style={styles.heroCard}>
                <Text style={styles.heroTitle}>{p.goal.name}</Text>
                <Text style={styles.heroSaved} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                  {formatVnd(p.saved)}
                </Text>
                <Text style={styles.heroTarget}>
                  {tf('goal.detail.targetProgress', { target: formatVnd(p.goal.targetAmount), percent: p.percent })}
                </Text>
                <View style={styles.progressWrap}>
                  <ProgressBar percent={p.percent} tone={goalTone(p)} testID="goal-progress" />
                </View>
                {p.remaining > 0 || p.periodsLeft > 0 ? (
                  <View style={styles.statRow}>
                    {p.remaining > 0 ? (
                      <View style={styles.statChip} testID="goal-remaining">
                        <Text style={styles.statChipText}>
                          {tf('goal.detail.remaining', { amount: formatVnd(p.remaining) })}
                        </Text>
                      </View>
                    ) : null}
                    {p.periodsLeft > 0 ? (
                      <View style={styles.statChip} testID="goal-periods-left">
                        <Text style={styles.statChipText}>
                          {tf('goal.detail.periodsLeft', {
                            count: p.periodsLeft,
                            period: goalPeriodWord(p.goal.period),
                          })}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                ) : null}
                <Text style={styles.heroMeta}>
                  {tf('goal.detail.heroMeta', {
                    required: goalRequiredText(p),
                    days: goalDaysText(p),
                    deadline: formatDate(p.goal.deadlineOn),
                  })}
                </Text>
              </View>

              {archived ? (
                <View style={styles.actionsWrap}>
                  <Button
                    testID="goal-restore"
                    label={t('goal.detail.restore')}
                    disabled={acting}
                    onPress={async () => {
                      if (acting) return;
                      setActing(true);
                      try {
                        const r = await ui.goals.restore(p.goal.id);
                        if (!r.ok) return void snackbar.show({ message: r.error.message });
                        notifyDataChanged();
                        snackbar.show({ message: t('goal.detail.restoreSuccess') });
                        reload();
                      } catch {
                        snackbar.show({ message: t('common.unknownError') });
                      } finally {
                        setActing(false);
                      }
                    }}
                  />
                </View>
              ) : (
                <View style={styles.actionsWrap}>
                  <View style={styles.actionRow}>
                    <View style={styles.actionHalf}>
                      <Button
                        testID="goal-deposit"
                        label={t('goal.detail.deposit')}
                        disabled={acting}
                        onPress={() => setSheet('deposit')}
                      />
                    </View>
                    <View style={styles.actionHalf}>
                      <Button
                        testID="goal-withdraw"
                        variant="secondary"
                        label={t('goal.detail.withdraw')}
                        disabled={acting || p.saved <= 0}
                        onPress={() => setSheet('withdraw')}
                      />
                    </View>
                  </View>
                  <View style={styles.actionRow}>
                    <View style={styles.actionHalf}>
                      <Button
                        testID="goal-edit"
                        variant="secondary"
                        label={t('common.edit')}
                        disabled={acting}
                        onPress={() => router.push(`/goals/edit?id=${p.goal.id}`)}
                      />
                    </View>
                    <View style={styles.actionHalf}>
                      <Button
                        testID="goal-detail-archive"
                        variant="secondary"
                        label={t('goal.detail.archive')}
                        disabled={acting}
                        onPress={() => setConfirmArchive(true)}
                      />
                    </View>
                  </View>
                </View>
              )}

              <SectionHeader title={t('goal.detail.historyTitle')} />
              {contributions.length === 0 ? (
                <Card>
                  <Text style={styles.emptyHistory}>{t('goal.detail.historyEmpty')}</Text>
                </Card>
              ) : (
                <View style={styles.historyList}>
                  {contributions.map((c) => (
                    <ListRow
                      key={c.id}
                      testID={`goal-contribution-${c.id}`}
                      title={`${c.kind === 'deposit' ? '+' : '−'}${formatVnd(c.amount)}`}
                      subtitle={`${formatDate(c.contributedOn)}${c.note ? ` · ${c.note}` : ''}`}
                      left={
                        <IconBadge
                          icon={c.kind === 'deposit' ? 'south-west' : 'north-east'}
                          color={c.kind === 'deposit' ? colors.income : colors.expense}
                          size={38}
                        />
                      }
                      right={
                        !archived ? (
                          <Pressable
                            testID={`goal-contribution-delete-${c.id}`}
                            accessibilityRole="button"
                            hitSlop={8}
                            disabled={acting}
                            onPress={() => setDelId(c.id)}
                            style={styles.delBtn}
                          >
                            <Text style={styles.del}>{t('common.delete')}</Text>
                          </Pressable>
                        ) : undefined
                      }
                    />
                  ))}
                </View>
              )}

              <ContributionSheet
                ui={ui}
                goal={p}
                kind={sheet}
                onClose={() => setSheet(null)}
                onDone={(after, kind, amount) => {
                  setSheet(null);
                  notifyDataChanged();
                  celebrate(p, after);
                  if (!(p.status !== 'achieved' && after.status === 'achieved')) {
                    snackbar.show({
                      message: tf(kind === 'deposit' ? 'goal.detail.depositSuccess' : 'goal.detail.withdrawSuccess', {
                        amount: formatVnd(amount),
                      }),
                    });
                  }
                  reload();
                }}
              />
              <ConfirmDialog
                visible={confirmArchive}
                title={t('goal.form.archiveTitle')}
                body={t('goal.form.archiveBody')}
                confirmLabel={t('goal.form.archiveConfirm')}
                cancelLabel={t('common.cancel')}
                destructive
                onCancel={() => setConfirmArchive(false)}
                onConfirm={async () => {
                  setConfirmArchive(false);
                  if (acting) return;
                  setActing(true);
                  try {
                    const r = await ui.goals.archive(p.goal.id);
                    if (!r.ok) return void snackbar.show({ message: r.error.message });
                    notifyDataChanged();
                    snackbar.show({ message: t('goal.form.archiveSuccess') });
                    reload();
                  } catch {
                    snackbar.show({ message: t('common.unknownError') });
                  } finally {
                    setActing(false);
                  }
                }}
              />
              <ConfirmDialog
                visible={delId !== null}
                title={t('goal.detail.deleteContributionTitle')}
                body={t('goal.detail.deleteContributionBody')}
                confirmLabel={t('common.delete')}
                cancelLabel={t('common.cancel')}
                destructive
                onCancel={() => setDelId(null)}
                onConfirm={async () => {
                  const id = delId;
                  setDelId(null);
                  if (!id || acting) return;
                  setActing(true);
                  try {
                    const r = await ui.goals.removeContribution(p.goal.id, id);
                    if (!r.ok) return void snackbar.show({ message: r.error.message });
                    notifyDataChanged();
                    celebrate(p, r.value);
                    if (!(p.status !== 'achieved' && r.value.status === 'achieved')) {
                      snackbar.show({ message: t('goal.detail.deleteContributionSuccess') });
                    }
                    reload();
                  } catch {
                    snackbar.show({ message: t('common.unknownError') });
                  } finally {
                    setActing(false);
                  }
                }}
              />
            </View>
          );
        }}
      </Async>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  heroTitle: { fontSize: 18, fontWeight: '700', color: colors.onSurface },
  heroSaved: { fontSize: 32, fontWeight: '800', color: colors.primaryStrong, marginTop: 8, ...tabular },
  heroTarget: { fontSize: 13, fontWeight: '500', color: colors.muted, marginTop: 2, ...tabular },
  progressWrap: { marginVertical: 12 },
  statRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  statChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainerLow,
  },
  statChipText: { fontSize: 12, fontWeight: '600', color: colors.onSurface, ...tabular },
  heroMeta: { fontSize: 12, color: colors.muted, lineHeight: 18 },
  actionsWrap: { gap: 8, marginBottom: 14 },
  actionRow: { flexDirection: 'row', gap: 8 },
  actionHalf: { flex: 1 },
  emptyHistory: { fontSize: 12, color: colors.muted, textAlign: 'center', paddingVertical: 12 },
  historyList: {
    borderRadius: sizes.radiusCard,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  delBtn: { minHeight: 44, paddingHorizontal: 10, justifyContent: 'center' },
  del: { fontSize: 13, fontWeight: '700', color: colors.danger },
});

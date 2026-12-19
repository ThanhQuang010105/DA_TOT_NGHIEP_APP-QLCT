import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import { useLoad } from '@/shared/hooks';
import { colors, tabular } from '@/shared/theme';
import { Async, Button, Card, EmptyState, IconBadge, ProgressBar, Screen, SectionHeader } from '@/shared/ui';
import type { GoalProgress } from '../types';
import { goalDaysText, goalRequiredText, goalTone, type GoalUi } from './types';

/** SCR-70: danh sách mục tiêu tiết kiệm. */
export function GoalListScreen(props: { ui: GoalUi }) {
  const router = useRouter();
  const [showArchived, setShowArchived] = useState(false);
  const { state, reload } = useLoad(() => props.ui.goals.list());

  const isEmpty = state.status === 'ready' && state.data.length === 0;

  return (
    <Screen
      footer={
        !isEmpty ? <Button testID="goal-add" label={t('goal.list.add')} onPress={() => router.push('/goals/edit')} /> : undefined
      }
    >
      <Async state={state} onRetry={reload} errorMessage={t('goal.list.loadError')} skeletonLines={4}>
        {(list) => {
          if (list.length === 0) {
            return (
              <EmptyState
                icon="flag"
                message={t('goal.list.empty')}
                actionLabel={t('goal.list.emptyAction')}
                onAction={() => router.push('/goals/edit')}
              />
            );
          }
          const renderCard = (p: GoalProgress) => (
            <Card key={p.goal.id} testID={`goal-card-${p.goal.id}`} onPress={() => router.push(`/goals/${p.goal.id}`)}>
              <View style={styles.rowTop}>
                <IconBadge
                  icon={p.status === 'achieved' ? 'emoji-events' : 'savings'}
                  color={p.status === 'overdue' ? colors.danger : p.status === 'achieved' ? colors.success : colors.primary}
                />
                <View style={styles.rowText}>
                  <Text style={styles.name} numberOfLines={1}>
                    {p.goal.name}
                  </Text>
                  <Text style={styles.sub}>{goalRequiredText(p)}</Text>
                </View>
                {p.status === 'overdue' ? (
                  <View style={[styles.pill, styles.pillOverdue]}>
                    <Text style={[styles.pillText, styles.pillOverdueText]}>{t('goal.list.status.overdue')}</Text>
                  </View>
                ) : p.status === 'achieved' ? (
                  <View style={[styles.pill, styles.pillAchieved]}>
                    <Text style={[styles.pillText, styles.pillAchievedText]}>{t('goal.list.status.achieved')}</Text>
                  </View>
                ) : (
                  <Text style={styles.pctBadge}>{`${p.percent}%`}</Text>
                )}
              </View>
              <ProgressBar percent={p.percent} tone={goalTone(p)} />
              <View style={styles.metaBottom}>
                <Text style={styles.sub} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
                  {`${formatVnd(p.saved)} / ${formatVnd(p.goal.targetAmount)}${p.status === 'overdue' ? ` · ${p.percent}%` : ''}`}
                </Text>
                {p.status !== 'achieved' ? <Text style={styles.sub}>{goalDaysText(p)}</Text> : null}
              </View>
            </Card>
          );

          const saving = list.filter((p) => p.status === 'active' || p.status === 'overdue');
          const achieved = list.filter((p) => p.status === 'achieved');
          const archived = list.filter((p) => p.status === 'archived');

          return (
            <View>
              {saving.length > 0 ? (
                <>
                  <SectionHeader title={t('goal.list.section.saving')} />
                  {saving.map(renderCard)}
                </>
              ) : null}
              {achieved.length > 0 ? (
                <>
                  <SectionHeader title={t('goal.list.section.achieved')} />
                  {achieved.map(renderCard)}
                </>
              ) : null}
              {archived.length > 0 ? (
                <>
                  <SectionHeader
                    title={tf('goal.list.section.archived', { count: archived.length })}
                    actionLabel={t(showArchived ? 'goal.list.collapse' : 'goal.list.expand')}
                    onAction={() => setShowArchived((v) => !v)}
                  />
                  {showArchived ? archived.map(renderCard) : null}
                </>
              ) : null}
            </View>
          );
        }}
      </Async>
    </Screen>
  );
}

const styles = StyleSheet.create({
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  rowText: { flex: 1, minWidth: 0 },
  name: { fontSize: 16, fontWeight: '700', color: colors.onSurface },
  sub: { fontSize: 12, color: colors.muted, marginTop: 2, ...tabular },
  pill: { flexShrink: 0, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  pillText: { fontSize: 11, fontWeight: '700' },
  pillOverdue: { backgroundColor: colors.errorContainer },
  pillOverdueText: { color: colors.onErrorContainer },
  pillAchieved: { backgroundColor: colors.secondaryContainer },
  pillAchievedText: { color: colors.primaryStrong },
  pctBadge: { flexShrink: 0, fontSize: 14, fontWeight: '800', color: colors.primaryStrong, ...tabular },
  metaBottom: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginTop: 6 },
});

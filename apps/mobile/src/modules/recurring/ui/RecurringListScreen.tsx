import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatDate } from '@/core/date';
import { t, tf } from '@/core/i18n/vi';
import { formatSignedVnd } from '@/core/money';
import { frequencyLabel } from '@/core/recurrence';
import { notifyDataChanged } from '@/shared/dataEvents';
import { useLoad } from '@/shared/hooks';
import { categoryIcon } from '@/shared/icons';
import { colors, tabular } from '@/shared/theme';
import { Async, Banner, Button, Card, EmptyState, IconBadge, Screen, SectionHeader, useSnackbar } from '@/shared/ui';
import type { DueItem, RecurringRuleView } from '../types';
import { DueOccurrenceSheet } from './DueOccurrenceSheet';
import type { RecurringUi } from './types';

function dueText(d: DueItem): string {
  if (d.daysUntil > 0) return tf('recurring.list.dueInDays', { days: d.daysUntil });
  if (d.daysUntil === 0) return t('recurring.list.dueToday');
  return tf('recurring.list.overdueDays', { days: -d.daysUntil });
}

interface CardActionError {
  message: string;
  fixRuleId?: string;
}

/** SCR-60: danh sách quy tắc định kỳ và các kỳ đến hạn cần xử lý (kèm SCR-62). */
export function RecurringListScreen(props: { ui: RecurringUi; focusRuleId?: string }) {
  const { ui, focusRuleId } = props;
  const router = useRouter();
  const snackbar = useSnackbar();
  const [open, setOpen] = useState<DueItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [cardError, setCardError] = useState<CardActionError | null>(null);
  const [showPaused, setShowPaused] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const handledFocusRef = useRef<string | null>(null);

  const { state, reload } = useLoad(async () => ({
    due: await ui.recurring.listDue(),
    views: await ui.recurring.list(),
  }));

  useEffect(() => {
    if (!focusRuleId || state.status !== 'ready') return;
    if (handledFocusRef.current === focusRuleId) return;
    handledFocusRef.current = focusRuleId;
    const target = state.data.due.find((d) => d.ruleId === focusRuleId);
    if (target) {
      setCardError(null);
      setSheetError(null);
      setOpen(target);
    }
  }, [focusRuleId, state]);

  const act = async (kind: 'paid' | 'skip', item: DueItem, source: 'card' | 'sheet') => {
    if (busy) return;
    setBusy(true);
    setCardError(null);
    setSheetError(null);
    try {
      const r =
        kind === 'paid'
          ? await ui.recurring.confirmPaid(item.ruleId)
          : await ui.recurring.skipOccurrence(item.ruleId);
      if (!r.ok) {
        const msg = r.error.message || t('recurring.list.actionError');
        if (source === 'sheet') {
          setSheetError(msg);
          if (r.error.code === 'RECURRING_NOT_FOUND') {
            setOpen(null);
            setCardError({ message: msg });
          }
        } else {
          setCardError({
            message: msg,
            fixRuleId: r.error.code === 'RECURRING_NEEDS_FIX' ? item.ruleId : undefined,
          });
        }
        return;
      }
      setOpen(null);
      notifyDataChanged();
      snackbar.show({
        message: kind === 'paid' ? t('recurring.list.paidSuccess') : t('recurring.list.skipSuccess'),
      });
    } catch {
      const fallbackMsg = t('recurring.list.actionError');
      if (source === 'sheet') setSheetError(fallbackMsg);
      else setCardError({ message: fallbackMsg });
    } finally {
      setBusy(false);
    }
  };

  const viewById =
    state.status === 'ready' ? new Map(state.data.views.map((v) => [v.rule.id, v])) : new Map<string, RecurringRuleView>();
  const openView = open ? viewById.get(open.ruleId) : undefined;

  return (
    <Screen
      footer={
        <Button
          testID="recurring-add"
          label={t('recurring.list.addButton')}
          onPress={() => router.push('/recurring/edit')}
        />
      }
    >
      <Async
        state={state}
        onRetry={() => {
          setCardError(null);
          reload();
        }}
        errorMessage={t('recurring.list.loadError')}
        skeletonLines={4}
      >
        {({ due, views }) => {
          if (views.length === 0) {
            return (
              <EmptyState
                icon="event-repeat"
                message={t('recurring.list.empty')}
                actionLabel={t('recurring.list.emptyAction')}
                onAction={() => router.push('/recurring/edit')}
              />
            );
          }

          const group = (status: RecurringRuleView['status']) => views.filter((v) => v.status === status);
          const active = group('active');
          const paused = group('paused');
          const finished = group('finished');

          const renderRuleCard = (v: RecurringRuleView) => (
            <Card
              key={v.rule.id}
              testID={`recurring-card-${v.rule.id}`}
              onPress={() => router.push(`/recurring/edit?id=${v.rule.id}`)}
            >
              <View style={styles.rowTop}>
                <IconBadge icon={categoryIcon(v.categoryIcon)} color={v.categoryColor} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name} numberOfLines={1}>
                    {v.rule.name}
                  </Text>
                  <Text style={styles.meta} numberOfLines={1}>
                    {`${v.categoryName} · ${v.walletName}`}
                  </Text>
                  <Text style={styles.sub} numberOfLines={1}>
                    {`${frequencyLabel(v.rule.frequency, v.rule.startOn)}${
                      v.status !== 'finished'
                        ? ` · ${tf('recurring.list.nextDue', { date: formatDate(v.rule.nextDueOn) })}`
                        : ''
                    }`}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.amount,
                    { color: v.rule.kind === 'expense' ? colors.expense : colors.income },
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.85}
                >
                  {formatSignedVnd(v.rule.kind, v.rule.amount)}
                </Text>
              </View>
              <View style={styles.tags}>
                <View
                  style={[
                    styles.modePill,
                    {
                      backgroundColor:
                        v.rule.mode === 'auto' ? colors.secondaryContainer : colors.tertiaryFixed,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.modePillText,
                      {
                        color: v.rule.mode === 'auto' ? colors.primaryStrong : colors.onTertiaryFixed,
                      },
                    ]}
                  >
                    {v.rule.mode === 'auto' ? t('recurring.list.modeAuto') : t('recurring.list.modeRemind')}
                  </Text>
                </View>
                {v.needsFix ? (
                  <View style={[styles.modePill, { backgroundColor: colors.warningContainer }]}>
                    <Text style={[styles.modePillText, { color: colors.onWarningContainer }]}>
                      {t('recurring.list.needsFix')}
                    </Text>
                  </View>
                ) : null}
              </View>
            </Card>
          );

          return (
            <View>
              {cardError ? (
                <View style={styles.errorBlock}>
                  <Banner tone="danger" text={cardError.message} testID="recurring-card-error" />
                  {cardError.fixRuleId ? (
                    <Button
                      testID="recurring-card-fix"
                      variant="secondary"
                      label={t('recurring.list.fixNow')}
                      onPress={() => router.push(`/recurring/edit?id=${cardError.fixRuleId}`)}
                    />
                  ) : null}
                </View>
              ) : null}

              {due.length > 0 ? (
                <>
                  <SectionHeader title={tf('recurring.list.dueHeader', { count: due.length })} />
                  {due.map((d) => {
                    const ruleView = viewById.get(d.ruleId);
                    const subMeta = ruleView ? `${ruleView.categoryName} · ${ruleView.walletName}` : null;
                    return (
                      <Card
                        key={d.ruleId}
                        testID={`recurring-due-${d.ruleId}`}
                        onPress={() => {
                          setCardError(null);
                          setSheetError(null);
                          setOpen(d);
                        }}
                      >
                        <View style={styles.rowTop}>
                          <IconBadge
                            icon={ruleView ? categoryIcon(ruleView.categoryIcon) : 'receipt-long'}
                            color={d.daysUntil < 0 ? colors.danger : colors.warning}
                          />
                          <View style={{ flex: 1 }}>
                            <Text style={styles.name} numberOfLines={1}>
                              {d.name}
                            </Text>
                            {subMeta ? (
                              <Text style={styles.meta} numberOfLines={1}>
                                {subMeta}
                              </Text>
                            ) : null}
                            <Text style={[styles.sub, d.daysUntil < 0 && { color: colors.danger, fontWeight: '600' }]}>
                              {`${dueText(d)}${
                                d.extraPending > 0
                                  ? ` · ${tf('recurring.list.extraPending', { count: d.extraPending })}`
                                  : ''
                              }`}
                            </Text>
                          </View>
                          <Text
                            style={[
                              styles.amount,
                              { color: d.kind === 'expense' ? colors.expense : colors.income },
                            ]}
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            minimumFontScale={0.85}
                          >
                            {formatSignedVnd(d.kind, d.amount)}
                          </Text>
                        </View>
                        <View style={styles.btnRow}>
                          <View style={{ flex: 1 }}>
                            <Button
                              testID={`recurring-paid-${d.ruleId}`}
                              label={d.kind === 'income' ? t('recurring.list.received') : t('recurring.list.paid')}
                              onPress={() => void act('paid', d, 'card')}
                              disabled={busy}
                            />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Button
                              testID={`recurring-skip-${d.ruleId}`}
                              variant="secondary"
                              label={t('recurring.list.skip')}
                              onPress={() => void act('skip', d, 'card')}
                              disabled={busy}
                            />
                          </View>
                        </View>
                      </Card>
                    );
                  })}
                </>
              ) : null}

              {active.length > 0 ? (
                <>
                  <SectionHeader title={t('recurring.list.activeHeader')} />
                  {active.map(renderRuleCard)}
                </>
              ) : null}

              {paused.length > 0 ? (
                <>
                  <SectionHeader
                    title={tf('recurring.list.pausedHeader', { count: paused.length })}
                    actionLabel={showPaused ? t('recurring.list.collapse') : t('recurring.list.expand')}
                    onAction={() => setShowPaused((x) => !x)}
                  />
                  {showPaused ? paused.map(renderRuleCard) : null}
                </>
              ) : null}

              {finished.length > 0 ? (
                <>
                  <SectionHeader
                    title={tf('recurring.list.finishedHeader', { count: finished.length })}
                    actionLabel={showDone ? t('recurring.list.collapse') : t('recurring.list.expand')}
                    onAction={() => setShowDone((x) => !x)}
                  />
                  {showDone ? finished.map(renderRuleCard) : null}
                </>
              ) : null}
            </View>
          );
        }}
      </Async>

      <DueOccurrenceSheet
        detail={
          open
            ? {
                item: open,
                walletName: openView?.walletName ?? '',
                categoryName: openView?.categoryName ?? '',
              }
            : null
        }
        busy={busy}
        error={sheetError}
        onPaid={(item) => void act('paid', item, 'sheet')}
        onSkip={(item) => void act('skip', item, 'sheet')}
        onClose={() => setOpen(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { fontSize: 15, fontWeight: '700', color: colors.onSurface },
  meta: { fontSize: 12, color: colors.secondary, marginTop: 2, fontWeight: '500' },
  amount: { fontSize: 15, fontWeight: '700', ...tabular },
  sub: { fontSize: 12, color: colors.muted, marginTop: 2, ...tabular },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  modePill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  modePillText: { fontSize: 11, fontWeight: '700' },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  errorBlock: { marginBottom: 12, gap: 8 },
});

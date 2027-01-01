import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatDate } from '@/core/date';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import { notifyDataChanged } from '@/shared/dataEvents';
import { useLoad } from '@/shared/hooks';
import { colors } from '@/shared/theme';
import { Async, Button, Card, EmptyState, ListRow, Screen, useSnackbar } from '@/shared/ui';
import type { Draft, DraftsUi } from '../types';

/** Hộp giao dịch nháp: khoản chờ xác nhận, mục "Đã bỏ" ở cuối. */
export function DraftListScreen(props: { ui: DraftsUi; onOpen: (id: string) => void }) {
  const { ui } = props;
  const snackbar = useSnackbar();
  const maintained = useRef(false);
  const [busy, setBusy] = useState(false);
  const { state, reload } = useLoad(async () => {
    if (!maintained.current) {
      await ui.drafts.maintain();
      maintained.current = true;
    }
    const [pending, rejected, expense, income] = await Promise.all([
      ui.drafts.list(),
      ui.drafts.list(['rejected']),
      ui.categoriesOf('expense'),
      ui.categoriesOf('income'),
    ]);
    const warnings = await Promise.all(pending.map(async (d) => [d.id, await ui.drafts.warningsOf(d.id)] as const));
    return {
      pending,
      rejected,
      warnings: new Map(warnings),
      categories: new Map([...expense, ...income].map((c) => [c.id, c.name])),
    };
  });

  const restore = async (id: string) => {
    const r = await ui.drafts.restore(id);
    if (!r.ok) return snackbar.show({ message: r.error.message });
    notifyDataChanged();
  };

  const confirmClean = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { saved, skipped } = await ui.drafts.confirmClean();
      notifyDataChanged();
      snackbar.show({
        message:
          skipped > 0
            ? tf('capture.text.batchSavedPartial', { saved, skipped })
            : tf('capture.text.batchSavedAll', { count: saved }),
      });
    } catch {
      snackbar.show({ message: t('capture.text.saveError') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen testID="screen-drafts">
      <Async state={state} onRetry={reload} errorMessage={t('common.loadError')} skeletonLines={4}>
        {(d) => {
          const row = (draft: Draft, right: React.ReactNode, onPress?: () => void) => {
            const category = (draft.categoryId && d.categories.get(draft.categoryId)) || t('draft.noCategory');
            const sign = draft.kind === 'income' ? '+' : '−';
            return (
              <ListRow
                key={draft.id}
                testID={`draft-row-${draft.id}`}
                title={`${sign}${formatVnd(draft.amount)}`}
                subtitle={[draft.note, category, formatDate(draft.occurredOn), t(`draft.origin.${draft.origin}`)]
                  .filter(Boolean)
                  .join(' · ')}
                right={right}
                onPress={onPress}
              />
            );
          };
          const labels = (draft: Draft) => {
            const w = d.warnings.get(draft.id);
            return [
              w?.duplicate ? t('draft.label.suspect') : null,
              w?.unusual ? t('draft.label.large') : null,
              draft.transfer ? t('draft.label.transfer') : null,
              draft.lowConfidence ? t('draft.label.check') : null,
            ].filter((x): x is Exclude<typeof x, null> => x !== null);
          };
          const clean = d.pending.filter((draft) => {
            const w = d.warnings.get(draft.id);
            return !draft.transfer && !w?.duplicate && !w?.unusual;
          });
          return (
            <View style={{ gap: 14 }}>
              {d.pending.length === 0 ? (
                <EmptyState message={t('draft.list.empty')} />
              ) : (
                <Card style={styles.list}>
                  {d.pending.map((draft) =>
                    row(
                      draft,
                      <View style={{ alignItems: 'flex-end' }}>
                        {labels(draft).map((label) => (
                          <Text key={label} style={styles.label}>
                            {label}
                          </Text>
                        ))}
                      </View>,
                      () => props.onOpen(draft.id),
                    ),
                  )}
                </Card>
              )}
              {clean.length >= 2 ? (
                <Button
                  testID="draft-confirm-all"
                  label={tf('capture.text.confirmAll', { count: clean.length })}
                  disabled={busy}
                  onPress={() => void confirmClean()}
                />
              ) : null}
              {d.rejected.length > 0 ? (
                <View style={{ gap: 8 }}>
                  <Text style={styles.section}>{t('draft.list.rejected')}</Text>
                  <Card style={styles.list}>
                    {d.rejected.map((draft) =>
                      row(
                        draft,
                        <Button
                          variant="secondary"
                          label={t('draft.restore')}
                          onPress={() => void restore(draft.id)}
                          testID={`draft-restore-${draft.id}`}
                        />,
                      ),
                    )}
                  </Card>
                </View>
              ) : null}
            </View>
          );
        }}
      </Async>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: 0, overflow: 'hidden' },
  label: { fontSize: 11, fontWeight: '700', color: colors.warning },
  section: { fontSize: 13, fontWeight: '700', color: colors.muted },
});

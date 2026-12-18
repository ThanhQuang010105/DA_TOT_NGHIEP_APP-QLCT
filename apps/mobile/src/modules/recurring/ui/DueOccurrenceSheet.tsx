import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatDate } from '@/core/date';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import { colors, sizes, tabular } from '@/shared/theme';
import { Banner, BottomSheet, Button } from '@/shared/ui';
import type { DueItem } from '../types';

export interface DueOccurrenceDetail {
  item: DueItem;
  walletName: string;
  categoryName: string;
}

/** SCR-62: Bảng trượt xử lý kỳ đến hạn của quy tắc nhắc thanh toán. */
export function DueOccurrenceSheet(props: {
  detail: DueOccurrenceDetail | null;
  busy: boolean;
  error: string | null;
  onPaid: (item: DueItem) => void;
  onSkip: (item: DueItem) => void;
  onClose: () => void;
}) {
  const { detail, busy, error, onPaid, onSkip, onClose } = props;
  const item = detail?.item ?? null;

  return (
    <BottomSheet visible={detail !== null} onClose={onClose} locked={busy}>
      {detail && item ? (
        <View testID="recurring-sheet">
          <Text style={styles.sheetTitle}>{item.name}</Text>
          <Text style={styles.sheetSub} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
            {`${item.kind === 'expense' ? t('recurring.sheet.expense') : t('recurring.sheet.income')} · ${formatVnd(item.amount)}`}
          </Text>
          <Text style={styles.sheetSub}>
            {`${tf('recurring.sheet.dueOn', { date: formatDate(item.dueOn) })}${
              item.extraPending > 0 ? ` · ${tf('recurring.list.extraPending', { count: item.extraPending })}` : ''
            }`}
          </Text>

          <View style={styles.metaCard}>
            <View style={[styles.metaRow, styles.metaDivider]}>
              <Text style={styles.metaLabel}>{t('recurring.sheet.walletLabel')}</Text>
              <Text style={styles.metaValue} numberOfLines={1} testID="recurring-sheet-wallet">
                {detail.walletName || '—'}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>{t('recurring.sheet.categoryLabel')}</Text>
              <Text style={styles.metaValue} numberOfLines={1} testID="recurring-sheet-category">
                {detail.categoryName || '—'}
              </Text>
            </View>
          </View>

          {error ? (
            <View style={{ marginTop: 12 }}>
              <Banner tone="danger" text={error} testID="recurring-sheet-error" />
            </View>
          ) : null}

          <View style={styles.actions}>
            <Button
              testID="recurring-sheet-paid"
              label={item.kind === 'income' ? t('recurring.sheet.confirmReceived') : t('recurring.sheet.confirmPaid')}
              onPress={() => onPaid(item)}
              disabled={busy}
            />
            <Button
              testID="recurring-sheet-skip"
              variant="secondary"
              label={t('recurring.sheet.skip')}
              onPress={() => onSkip(item)}
              disabled={busy}
            />
            <Button variant="secondary" label={t('common.close')} onPress={onClose} disabled={busy} />
          </View>
        </View>
      ) : null}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetTitle: { fontSize: 18, fontWeight: '700', color: colors.onSurface, marginBottom: 4 },
  sheetSub: { fontSize: 13, color: colors.muted, marginTop: 2, ...tabular },
  metaCard: {
    marginTop: 12,
    borderRadius: sizes.radius,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    overflow: 'hidden',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  metaDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.surfaceContainerHighest,
  },
  metaLabel: { fontSize: 13, color: colors.muted, fontWeight: '600' },
  metaValue: { fontSize: 14, color: colors.onSurface, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  actions: { gap: 10, marginTop: 14 },
});

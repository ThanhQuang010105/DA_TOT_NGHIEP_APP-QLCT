import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDate } from '@/core/date';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { Id } from '@/core/types';
import type { Category } from '@/modules/transactions';
import type { Wallet } from '@/modules/wallets';
import { Icon } from '@/shared/Icon';
import { categoryIcon } from '@/shared/icons';
import { colors, shadow, sizes, tabular } from '@/shared/theme';
import { AmountText, Banner, IconBadge } from '@/shared/ui';
import type { TextDraftItem } from '../types';

/**
 * Thẻ tóm tắt một khoản vừa đưa vào Hộp giao dịch nháp. Thẻ KHÔNG lưu giao dịch:
 * việc kiểm tra và xác nhận làm ở hộp nháp (`onOpen`).
 */
export function DraftTransactionCard(props: {
  draft: TextDraftItem;
  wallets: Wallet[];
  categories: Category[];
  onOpen: (draftId: Id) => void;
  onDiscard: (draftId: Id) => void;
}) {
  const { draft, wallets, categories } = props;
  const isPending = draft.status === 'pending';
  const isSaved = draft.status === 'saved';
  const category = categories.find((c) => c.id === draft.categoryId) ?? null;
  const wallet = wallets.find((w) => w.id === draft.walletId) ?? null;

  const statusCfg = isSaved
    ? { bg: colors.secondaryContainer, fg: colors.primaryStrong, label: t('capture.text.statusSaved'), icon: 'check-circle' as const }
    : draft.status === 'discarded'
      ? { bg: colors.surfaceContainer, fg: colors.muted, label: t('capture.text.statusDiscarded'), icon: 'cancel' as const }
      : { bg: colors.tertiaryFixed, fg: colors.onTertiaryFixed, label: t('capture.text.statusPending'), icon: 'schedule' as const };

  return (
    <View
      testID={`draft-card-${draft.draftId}`}
      style={[styles.card, draft.status === 'discarded' && styles.cardDiscarded, isSaved && styles.cardSaved]}
    >
      <Pressable
        accessibilityRole="button"
        disabled={!isPending}
        onPress={() => props.onOpen(draft.draftId)}
        style={({ pressed }) => [styles.headerRow, pressed && isPending && styles.pressed]}
      >
        <IconBadge icon={categoryIcon(category?.icon ?? 'ellipsis')} color={category?.color ?? colors.muted} size={40} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={2}>
            {draft.note || category?.name || t('category.picker.other')}
          </Text>
          <View style={styles.metaRow}>
            <View style={[styles.statusPill, { backgroundColor: statusCfg.bg }]}>
              <Icon name={statusCfg.icon} size={12} color={statusCfg.fg} />
              <Text style={[styles.statusText, { color: statusCfg.fg }]}>{statusCfg.label}</Text>
            </View>
            <Text style={styles.metaText} numberOfLines={1}>
              {formatDate(draft.occurredOn)}
            </Text>
          </View>
        </View>
        <View style={styles.amountCol}>
          <AmountText kind={draft.kind} value={draft.amount} />
          {isPending ? <Icon name="chevron-right" size={18} color={colors.outline} /> : null}
        </View>
      </Pressable>

      <View style={styles.tagsRow}>
        <View style={styles.infoChip}>
          <Icon name="label-outline" size={13} color={colors.muted} />
          <Text style={styles.infoChipText}>{category?.name ?? t('category.picker.other')}</Text>
        </View>
        <View style={styles.infoChip}>
          <Icon name="account-balance-wallet" size={13} color={colors.muted} />
          <Text style={styles.infoChipText}>{wallet?.name ?? ''}</Text>
        </View>
      </View>

      {isPending && (draft.lowConfidence || draft.usedFallback) ? (
        <Banner tone="warning" icon="help-outline" text={t('capture.text.lowConfidenceBadge')} />
      ) : null}

      {isPending && draft.dateClampedFromFuture ? (
        <Banner
          tone="warning"
          icon="event-busy"
          text={tf('capture.text.dateClampedHint', { date: formatDate(draft.occurredOn) })}
        />
      ) : null}

      {isPending && draft.dateDefaultedToToday && !draft.dateClampedFromFuture ? (
        <Text style={styles.subtleHint}>{t('capture.text.dateDefaultedHint')}</Text>
      ) : null}

      {isPending && draft.duplicateWarning ? (
        <Banner
          tone="warning"
          icon="warning-amber"
          testID={`draft-dup-${draft.draftId}`}
          text={
            draft.duplicateWarning.isSessionDraft
              ? `${t('capture.text.duplicateBadge')}: ${tf('capture.text.duplicateSessionDetail', {
                  amount: formatVnd(draft.duplicateWarning.amount),
                  date: formatDate(draft.duplicateWarning.occurredOn),
                })}`
              : `${t('capture.text.duplicateBadge')}: ${tf('capture.text.duplicateDetail', {
                  amount: formatVnd(draft.duplicateWarning.amount),
                  date: formatDate(draft.duplicateWarning.occurredOn),
                  note: draft.duplicateWarning.note ? ` (${draft.duplicateWarning.note})` : '',
                })}`
          }
        />
      ) : null}

      {isPending && draft.unusualAmount ? (
        <Banner
          tone="danger"
          icon="priority-high"
          testID={`draft-unusual-${draft.draftId}`}
          text={`${t('capture.text.unusualBadge')}: ${tf('capture.text.unusualHint', {
            ratio: draft.unusualAmount.ratio,
            avg: formatVnd(draft.unusualAmount.avgAmount),
            count: draft.unusualAmount.count,
          })}`}
        />
      ) : null}

      {isPending && draft.transferSuggestion ? (
        <Banner tone="info" text={t('capture.text.transferPrompt')} />
      ) : null}

      {isPending ? (
        <View style={styles.actionsRow}>
          <Pressable
            accessibilityRole="button"
            testID={`draft-discard-${draft.draftId}`}
            onPress={() => props.onDiscard(draft.draftId)}
            style={({ pressed }) => [styles.actionBtn, styles.discardBtn, pressed && styles.pressed]}
          >
            <Text style={styles.discardText}>{t('capture.text.discard')}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            testID={`draft-open-${draft.draftId}`}
            onPress={() => props.onOpen(draft.draftId)}
            style={({ pressed }) => [styles.actionBtn, styles.confirmBtn, pressed && styles.pressed]}
          >
            <Text style={styles.confirmText}>{t('draft.open')}</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: sizes.radiusCard,
    padding: 14,
    gap: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  cardSaved: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceContainerLow,
  },
  cardDiscarded: {
    opacity: 0.65,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.onSurface,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  metaText: {
    fontSize: 12,
    color: colors.muted,
    ...tabular,
  },
  amountCol: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainer,
  },
  infoChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.secondary,
  },
  subtleHint: {
    fontSize: 12,
    color: colors.muted,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  actionBtn: {
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  discardBtn: {
    backgroundColor: colors.surfaceContainer,
    paddingHorizontal: 12,
  },
  confirmBtn: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  discardText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.secondary,
  },
  confirmText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.onPrimary,
  },
  pressed: { opacity: 0.85 },
});

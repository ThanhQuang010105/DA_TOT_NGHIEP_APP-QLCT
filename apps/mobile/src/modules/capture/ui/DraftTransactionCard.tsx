import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDate } from '@/core/date';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { Id } from '@/core/types';
import type { Category } from '@/modules/transactions';
import type { Wallet } from '@/modules/wallets';
import { WalletPicker } from '@/modules/wallets/ui';
import { Icon } from '@/shared/Icon';
import { categoryIcon } from '@/shared/icons';
import { colors, shadow, sizes, tabular } from '@/shared/theme';
import { AmountText, Banner, ConfirmDialog, IconBadge, Segmented } from '@/shared/ui';
import type { TextDraftItem } from '../types';

export type DraftModeChoice = 'expense' | 'income' | 'transfer';

export interface DraftConfirmPayload {
  draft: TextDraftItem;
  mode: DraftModeChoice;
  fromWalletId: Id;
  toWalletId: Id | null;
}

export function DraftTransactionCard(props: {
  draft: TextDraftItem;
  wallets: Wallet[];
  categories: Category[];
  balances: Record<string, number>;
  busy?: boolean;
  onConfirm: (payload: DraftConfirmPayload) => void;
  onEdit: (draft: TextDraftItem) => void;
  onDiscard: (draftId: Id) => void;
}) {
  const { draft, wallets, categories, balances, busy = false } = props;
  const isPending = draft.status === 'pending';
  const isSaved = draft.status === 'saved';
  const isTransferCandidate = Boolean(draft.transferSuggestion);
  const canTransfer = wallets.length >= 2;

  const [mode, setMode] = useState<DraftModeChoice>(draft.kind);
  const [fromWalletId, setFromWalletId] = useState<Id>(
    draft.transferSuggestion?.suggestedFromWalletId ?? draft.walletId,
  );
  const [toWalletId, setToWalletId] = useState<Id | null>(
    draft.transferSuggestion?.suggestedToWalletId ??
      wallets.find((w) => w.id !== draft.walletId)?.id ??
      null,
  );
  const [confirmUnusualOpen, setConfirmUnusualOpen] = useState(false);

  const category = useMemo(
    () => categories.find((c) => c.id === draft.categoryId) ?? null,
    [categories, draft.categoryId],
  );
  const wallet = useMemo(
    () => wallets.find((w) => w.id === draft.walletId) ?? null,
    [wallets, draft.walletId],
  );

  const title =
    mode === 'transfer'
      ? t('capture.text.kindTransfer')
      : draft.note || category?.name || t('category.picker.other');

  const sameWalletError = mode === 'transfer' && (!toWalletId || toWalletId === fromWalletId);
  const confirmLabel = draft.duplicateWarning
    ? t('capture.text.confirmAnyway')
    : t('capture.text.confirm');

  const handleConfirmPress = () => {
    if (!isPending || busy || sameWalletError) return;
    if (draft.unusualAmount && mode !== 'transfer') {
      setConfirmUnusualOpen(true);
      return;
    }
    props.onConfirm({ draft, mode, fromWalletId, toWalletId });
  };

  const statusCfg = isSaved
    ? { bg: colors.secondaryContainer, fg: colors.primaryStrong, label: t('capture.text.statusSaved'), icon: 'check-circle' as const }
    : draft.status === 'discarded'
      ? { bg: colors.surfaceContainer, fg: colors.muted, label: t('capture.text.statusDiscarded'), icon: 'cancel' as const }
      : { bg: colors.tertiaryFixed, fg: colors.onTertiaryFixed, label: t('capture.text.statusPending'), icon: 'schedule' as const };

  return (
    <View
      testID={`draft-card-${draft.draftId}`}
      style={[
        styles.card,
        draft.status === 'discarded' && styles.cardDiscarded,
        isSaved && styles.cardSaved,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        disabled={!isPending || busy}
        onPress={() => props.onEdit(draft)}
        style={({ pressed }) => [styles.headerRow, pressed && isPending && styles.pressed]}
      >
        <IconBadge
          icon={mode === 'transfer' ? 'swap-horiz' : categoryIcon(category?.icon ?? 'ellipsis')}
          color={mode === 'transfer' ? colors.transfer : mode === 'income' ? colors.income : category?.color ?? colors.muted}
          size={40}
        />
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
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
          {mode === 'transfer' ? (
            <Text style={[styles.transferAmount, tabular]} numberOfLines={1}>
              {formatVnd(draft.amount)}
            </Text>
          ) : (
            <AmountText kind={mode} value={draft.amount} />
          )}
          {isPending ? <Icon name="chevron-right" size={18} color={colors.outline} /> : null}
        </View>
      </Pressable>

      <View style={styles.tagsRow}>
        {mode !== 'transfer' ? (
          <View style={styles.infoChip}>
            <Icon name="label-outline" size={13} color={colors.muted} />
            <Text style={styles.infoChipText}>{category?.name ?? t('category.picker.other')}</Text>
          </View>
        ) : null}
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

      {isPending && draft.unusualAmount && mode !== 'transfer' ? (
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

      {isPending && isTransferCandidate ? (
        <View style={styles.transferBox} testID={`draft-transfer-${draft.draftId}`}>
          <Text style={styles.transferPrompt}>{t('capture.text.transferPrompt')}</Text>
          <Segmented<DraftModeChoice>
            testID={`draft-mode-${draft.draftId}`}
            value={mode}
            onChange={(next) => {
              if (next === 'transfer' && !canTransfer) return;
              setMode(next);
            }}
            options={[
              { value: 'expense', label: t('capture.text.kindExpense') },
              { value: 'income', label: t('capture.text.kindIncome') },
              { value: 'transfer', label: t('capture.text.kindTransfer') },
            ]}
          />
          {!canTransfer ? (
            <Text style={styles.subtleHint}>{t('capture.text.transferNeedTwoWallets')}</Text>
          ) : null}
          {mode === 'transfer' && canTransfer ? (
            <View style={{ gap: 8, marginTop: 4 }}>
              <Text style={styles.walletLabel}>{t('capture.text.transferFrom')}</Text>
              <WalletPicker
                wallets={wallets}
                value={fromWalletId}
                onChange={(id) => {
                  setFromWalletId(id);
                  if (toWalletId === id) {
                    setToWalletId(wallets.find((w) => w.id !== id)?.id ?? null);
                  }
                }}
                balances={balances}
              />
              <Text style={styles.walletLabel}>{t('capture.text.transferTo')}</Text>
              <WalletPicker
                wallets={wallets}
                value={toWalletId}
                exclude={[fromWalletId]}
                onChange={setToWalletId}
                balances={balances}
              />
              {sameWalletError ? (
                <Text style={styles.errorInline}>{t('capture.text.transferSameWalletError')}</Text>
              ) : null}
            </View>
          ) : null}
        </View>
      ) : null}

      {isPending ? (
        <View style={styles.actionsRow}>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            testID={`draft-discard-${draft.draftId}`}
            onPress={() => props.onDiscard(draft.draftId)}
            style={({ pressed }) => [styles.actionBtn, styles.discardBtn, pressed && styles.pressed, busy && styles.disabled]}
          >
            <Text style={styles.discardText}>{t('capture.text.discard')}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            testID={`draft-edit-${draft.draftId}`}
            onPress={() => props.onEdit(draft)}
            style={({ pressed }) => [styles.actionBtn, styles.editBtn, pressed && styles.pressed, busy && styles.disabled]}
          >
            <Text style={styles.editText}>{t('capture.text.edit')}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={busy || sameWalletError}
            testID={`draft-confirm-${draft.draftId}`}
            onPress={handleConfirmPress}
            style={({ pressed }) => [
              styles.actionBtn,
              styles.confirmBtn,
              pressed && styles.pressed,
              (busy || sameWalletError) && styles.disabled,
            ]}
          >
            <Text style={styles.confirmText}>{confirmLabel}</Text>
          </Pressable>
        </View>
      ) : null}

      <ConfirmDialog
        visible={confirmUnusualOpen}
        title={t('capture.text.unusualConfirmTitle')}
        body={tf('capture.text.unusualConfirmBody', {
          amount: formatVnd(draft.amount),
          ratio: draft.unusualAmount?.ratio ?? 0,
          avg: formatVnd(draft.unusualAmount?.avgAmount ?? 0),
          category: category?.name ?? t('category.picker.other'),
        })}
        confirmLabel={t('capture.text.unusualConfirmAction')}
        cancelLabel={t('common.cancel')}
        destructive
        onCancel={() => setConfirmUnusualOpen(false)}
        onConfirm={() => {
          setConfirmUnusualOpen(false);
          props.onConfirm({ draft, mode, fromWalletId, toWalletId });
        }}
      />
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
  transferAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.transfer,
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
  transferBox: {
    gap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
  },
  transferPrompt: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.onSurface,
  },
  walletLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
  },
  errorInline: {
    fontSize: 12,
    color: colors.danger,
    fontWeight: '600',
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
  editBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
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
  editText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.onSurface,
  },
  confirmText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.onPrimary,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.45 },
});

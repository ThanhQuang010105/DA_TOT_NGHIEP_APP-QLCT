import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { t } from '@/core/i18n/vi';
import { vnd, type AppError, type Id, type IsoDate, type Result } from '@/core/types';
import type { Category } from '@/modules/transactions';
import { CategoryPicker } from '@/modules/transactions/ui';
import type { Wallet } from '@/modules/wallets';
import { WalletPicker } from '@/modules/wallets/ui';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { colors, space } from '@/shared/theme';
import { Banner, BottomSheet, Button, DateField, MoneyInput, Segmented, TextField, useSnackbar } from '@/shared/ui';
import type { TextDraftItem } from '../types';
import type { DraftModeChoice } from './DraftTransactionCard';

export interface DraftEditSaveActions {
  saveTransaction(input: {
    id: Id;
    kind: 'expense' | 'income';
    amount: number | null;
    categoryId: Id | null;
    walletId: Id | null;
    occurredOn: string;
    note: string | null;
  }): Promise<Result<unknown>>;
  saveTransfer(input: {
    id: Id;
    fromWalletId: Id | null;
    toWalletId: Id | null;
    amount: number | null;
    occurredOn: string;
    note: string | null;
  }): Promise<Result<unknown>>;
}

export function DraftEditSheet(props: {
  draft: TextDraftItem | null;
  wallets: Wallet[];
  categories: Category[];
  balances: Record<string, number>;
  today: IsoDate;
  actions: DraftEditSaveActions;
  onClose: () => void;
  onSaved: (updated: TextDraftItem) => void;
}) {
  const { draft, wallets, categories, balances, today } = props;
  const snackbar = useSnackbar();
  const canTransfer = wallets.length >= 2;

  const [mode, setMode] = useState<DraftModeChoice>('expense');
  const [amount, setAmount] = useState<number | null>(null);
  const [categoryId, setCategoryId] = useState<Id | null>(null);
  const [walletId, setWalletId] = useState<Id | null>(null);
  const [toWalletId, setToWalletId] = useState<Id | null>(null);
  const [occurredOn, setOccurredOn] = useState<string>(today);
  const [note, setNote] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AppError | null>(null);

  useEffect(() => {
    if (!draft) return;
    setMode(draft.kind);
    setAmount(draft.amount);
    setCategoryId(draft.categoryId);
    setWalletId(draft.walletId);
    setToWalletId(
      draft.transferSuggestion?.suggestedToWalletId ??
        wallets.find((w) => w.id !== draft.walletId)?.id ??
        null,
    );
    setOccurredOn(draft.occurredOn);
    setNote(draft.note ?? '');
    setError(null);
    setBusy(false);
  }, [draft, wallets]);

  const filteredCategories = useMemo(
    () => (mode === 'transfer' ? [] : categories.filter((c) => c.kind === mode)),
    [categories, mode],
  );

  const handleModeChange = (next: DraftModeChoice) => {
    if (next === 'transfer' && !canTransfer) return;
    setMode(next);
    setError(null);
    if (next !== 'transfer') {
      const nextCats = categories.filter((c) => c.kind === next);
      if (!nextCats.some((c) => c.id === categoryId)) {
        setCategoryId(nextCats[0]?.id ?? null);
      }
    } else if (!toWalletId || toWalletId === walletId) {
      setToWalletId(wallets.find((w) => w.id !== walletId)?.id ?? null);
    }
  };

  const handleSave = async () => {
    if (!draft || busy) return;
    setBusy(true);
    setError(null);
    try {
      if (mode === 'transfer') {
        const res = await props.actions.saveTransfer({
          id: draft.transactionId,
          fromWalletId: walletId,
          toWalletId,
          amount,
          occurredOn,
          note: note.trim() || null,
        });
        if (!res.ok) {
          setError(res.error);
          return;
        }
        notifyDataChanged();
        snackbar.show({ message: t('capture.text.transferSavedSuccess') });
        props.onSaved({
          ...draft,
          amount: vnd(amount ?? draft.amount),
          walletId: walletId ?? draft.walletId,
          occurredOn: occurredOn as IsoDate,
          note: note.trim() || null,
          status: 'saved',
        });
        props.onClose();
        return;
      }

      const res = await props.actions.saveTransaction({
        id: draft.transactionId,
        kind: mode,
        amount,
        categoryId,
        walletId,
        occurredOn,
        note: note.trim() || null,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      notifyDataChanged();
      snackbar.show({ message: t('capture.text.savedSuccess') });
      props.onSaved({
        ...draft,
        kind: mode,
        amount: vnd(amount ?? draft.amount),
        categoryId: categoryId ?? draft.categoryId,
        walletId: walletId ?? draft.walletId,
        occurredOn: occurredOn as IsoDate,
        note: note.trim() || null,
        status: 'saved',
      });
      props.onClose();
    } catch {
      setError({ code: 'INTERNAL_ERROR', message: t('capture.text.saveError') });
    } finally {
      setBusy(false);
    }
  };

  const modeOptions: Array<{ value: DraftModeChoice; label: string }> = canTransfer
    ? [
        { value: 'expense', label: t('capture.text.kindExpense') },
        { value: 'income', label: t('capture.text.kindIncome') },
        { value: 'transfer', label: t('capture.text.kindTransfer') },
      ]
    : [
        { value: 'expense', label: t('capture.text.kindExpense') },
        { value: 'income', label: t('capture.text.kindIncome') },
      ];

  return (
    <BottomSheet visible={draft !== null} onClose={props.onClose} locked={busy}>
      <ScrollView
        style={{ maxHeight: 540 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ gap: 12, paddingBottom: 8 }}
      >
        <Text style={styles.sheetTitle}>{t('capture.text.editTitle')}</Text>

        {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} /> : null}

        <Segmented<DraftModeChoice>
          testID="draft-edit-kind"
          value={mode}
          onChange={handleModeChange}
          options={modeOptions}
          disabled={busy}
        />

        <MoneyInput
          testID="draft-edit-amount"
          label={t('tx.field.amountRequired')}
          value={amount}
          onChange={setAmount}
          error={fieldMsg(error, 'amount')}
        />

        {mode !== 'transfer' ? (
          <View style={{ gap: 6 }}>
            <Text style={styles.label}>{t('tx.field.categoryRequired')}</Text>
            <CategoryPicker
              categories={filteredCategories}
              value={categoryId}
              onChange={setCategoryId}
              testID="draft-edit-category"
            />
            {fieldMsg(error, 'categoryId') ? (
              <Text style={styles.error}>{fieldMsg(error, 'categoryId')}</Text>
            ) : null}
          </View>
        ) : null}

        <View style={{ gap: 6 }}>
          <Text style={styles.label}>
            {mode === 'transfer' ? t('capture.text.transferFrom') : t('tx.field.walletRequired')}
          </Text>
          <WalletPicker
            wallets={wallets}
            value={walletId}
            onChange={(id) => {
              setWalletId(id);
              if (mode === 'transfer' && toWalletId === id) {
                setToWalletId(wallets.find((w) => w.id !== id)?.id ?? null);
              }
            }}
            balances={balances}
          />
          {fieldMsg(error, mode === 'transfer' ? 'fromWalletId' : 'walletId') ? (
            <Text style={styles.error}>{fieldMsg(error, mode === 'transfer' ? 'fromWalletId' : 'walletId')}</Text>
          ) : null}
        </View>

        {mode === 'transfer' ? (
          <View style={{ gap: 6 }}>
            <Text style={styles.label}>{t('capture.text.transferTo')}</Text>
            <WalletPicker
              wallets={wallets}
              value={toWalletId}
              exclude={walletId ? [walletId] : []}
              onChange={setToWalletId}
              balances={balances}
            />
            {fieldMsg(error, 'toWalletId') ? (
              <Text style={styles.error}>{fieldMsg(error, 'toWalletId')}</Text>
            ) : null}
          </View>
        ) : null}

        <DateField
          label={t('tx.field.dateRequired')}
          value={occurredOn}
          today={today}
          onChange={setOccurredOn}
          quick={['today', 'yesterday']}
          error={fieldMsg(error, 'occurredOn')}
        />

        <TextField
          label={t('tx.field.noteOptional')}
          value={note}
          onChangeText={setNote}
          maxLength={200}
          counterFrom={160}
          placeholder={t('tx.field.notePlaceholder')}
          error={fieldMsg(error, 'note')}
        />

        <View style={styles.footerRow}>
          <View style={{ flex: 1 }}>
            <Button label={t('common.cancel')} variant="secondary" disabled={busy} onPress={props.onClose} />
          </View>
          <View style={{ flex: 1.4 }}>
            <Button
              testID="draft-edit-save"
              label={t('capture.text.editSave')}
              disabled={busy}
              onPress={() => void handleSave()}
            />
          </View>
        </View>
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.onSurface,
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
  },
  error: {
    fontSize: 12,
    color: colors.danger,
  },
  footerRow: {
    flexDirection: 'row',
    gap: space.sm,
    marginTop: 6,
  },
});

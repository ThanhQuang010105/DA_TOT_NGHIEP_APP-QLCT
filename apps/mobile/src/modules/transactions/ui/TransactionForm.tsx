import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { t } from '@/core/i18n/vi';
import type { AppError, IsoDate } from '@/core/types';
import { WalletPicker } from '@/modules/wallets/ui';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { colors } from '@/shared/theme';
import { Async, Banner, Button, Card, ConfirmDialog, DateField, EmptyState, MoneyInput, Screen, Segmented, TextField, useDiscardGuard, useSnackbar } from '@/shared/ui';
import type { Category, TransactionUi } from '../types';
import { canSubmitTransactionDraft, liveDateMessage } from '../logic/validateDraft';
import { CategoryPicker } from './CategoryPicker';
import { loadRefData } from './refData';
import { TagInput } from './TagInput';

type Kind = 'expense' | 'income';
type EntryMode = 'manual' | 'image';

interface Initial {
  kind: Kind;
  amount: number | null;
  categoryId: string | null;
  walletId: string | null;
  occurredOn: string;
  note: string;
  tagNames: string[];
}

/** SCR-10 (thêm, `id` rỗng) và SCR-11 (sửa, có `id`). Loại giao dịch bị khóa khi sửa (DEC-32). */
export function TransactionForm(props: { ui: TransactionUi; id?: string; defaultKind?: Kind }) {
  const { ui } = props;
  const router = useRouter();
  const { state, reload } = useLoad(async () => {
    const ref = await loadRefData(ui);
    if (props.id) {
      const r = await ui.transactions.get(props.id);
      if (!r.ok) return { ref, initial: null as Initial | null };
      const tx = r.value.transaction;
      return {
        ref,
        initial: {
          kind: tx.kind as Kind,
          amount: tx.amount,
          categoryId: tx.categoryId,
          walletId: tx.walletId,
          occurredOn: tx.occurredOn,
          note: tx.note ?? '',
          tagNames: r.value.tagNames,
        } as Initial | null,
      };
    }
    const kind = props.defaultKind ?? 'expense';
    const d = await ui.transactions.getFormDefaults(kind);
    return { ref, initial: { kind, amount: null, categoryId: d.categoryId, walletId: d.walletId, occurredOn: d.occurredOn, note: '', tagNames: [] } as Initial | null };
  }, [props.id]);

  return (
    <Async state={state} onRetry={reload} errorMessage={t('common.loadError')} skeletonLines={8}>
      {({ ref, initial }) =>
        initial === null ? (
          <EmptyState message="Giao dịch này đã bị xóa." actionLabel={t('common.close')} onAction={() => router.back()} />
        ) : (
          <Form ui={ui} id={props.id} initial={initial} ref_={ref} />
        )
      }
    </Async>
  );
}

function Form(props: { ui: TransactionUi; id?: string; initial: Initial; ref_: Awaited<ReturnType<typeof loadRefData>> }) {
  const { ui, ref_ } = props;
  const router = useRouter();
  const snackbar = useSnackbar();
  const editing = props.id !== undefined;
  const newId = useRef(props.id ?? ui.newId()).current;
  const [entryMode, setEntryMode] = useState<EntryMode>('manual');
  const [kind, setKind] = useState<Kind>(props.initial.kind);
  const [amount, setAmount] = useState<number | null>(props.initial.amount);
  const [categoryId, setCategoryId] = useState<string | null>(props.initial.categoryId);
  const [walletId, setWalletId] = useState<string | null>(props.initial.walletId);
  const [occurredOn, setOccurredOn] = useState(props.initial.occurredOn);
  const [note, setNote] = useState(props.initial.note);
  const [tagNames, setTagNames] = useState<string[]>(props.initial.tagNames);
  const [error, setError] = useState<AppError | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const guard = useDiscardGuard(dirty && !busy);
  const touch = <T,>(set: (v: T) => void) => (v: T) => {
    setDirty(true);
    set(v);
  };

  const today = ui.today() as IsoDate;
  const canSubmit = canSubmitTransactionDraft({ amount, categoryId, walletId, occurredOn }, today);
  const showManual = editing || entryMode === 'manual';
  const submitLabel = editing ? t('tx.submit.edit') : kind === 'expense' ? t('tx.submit.expense') : t('tx.submit.income');

  const activeWallets = ref_.wallets.filter((w) => !w.archivedAt || w.id === props.initial.walletId);
  const categoriesOfKind: Category[] = ref_.categories
    .filter((c) => c.kind === kind && (!c.archivedAt || c.id === props.initial.categoryId))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const switchKind = async (k: Kind) => {
    if (k === kind) return;
    setKind(k);
    setDirty(true);
    if (editing && k === props.initial.kind) {
      setCategoryId(props.initial.categoryId);
      return;
    }
    const d = await ui.transactions.getFormDefaults(k);
    setCategoryId(d.categoryId);
  };

  const save = async () => {
    if (busy || !canSubmit) return;
    setBusy(true);
    setError(null);
    try {
      const r = editing
        ? await ui.transactions.update(newId, { kind, amount, categoryId, walletId, occurredOn, note: note === '' ? null : note, tagNames })
        : await ui.transactions.create({ id: newId, kind, amount, categoryId, walletId, occurredOn, note: note === '' ? null : note, tagNames });
      if (!r.ok) {
        if (r.error.code === 'TRANSACTION_NOT_FOUND') {
          snackbar.show({ message: 'Giao dịch này đã bị xóa.' });
          setDirty(false);
          return void router.back();
        }
        return void setError(r.error);
      }
      setDirty(false);
      notifyDataChanged();
      snackbar.show({ message: editing ? t('tx.saveSuccess.edit') : t('tx.saveSuccess.create') });
      router.back();
    } catch {
      setError({ code: 'SAVE_ERROR', message: t('tx.saveError.unexpected') });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (busy) return;
    setConfirmDelete(false);
    setBusy(true);
    try {
      const r = await ui.transactions.remove(newId);
      if (!r.ok) return void snackbar.show({ message: r.error.message });
      setDirty(false);
      notifyDataChanged();
      const ids = r.value.removedIds;
      router.back();
      snackbar.show({
        message: t('tx.deleteSuccess'),
        actionLabel: t('common.undo'),
        durationMs: 5000,
        onAction: () => {
          void ui.transactions.restore(ids).then(() => notifyDataChanged());
        },
      });
    } finally {
      setBusy(false);
    }
  };

  if (!editing && activeWallets.length === 0) {
    return <EmptyState message="Chưa có ví. Hãy tạo ví trước." actionLabel="Tạo ví" onAction={() => router.push('/wallets/edit/new')} />;
  }

  return (
    <Screen footer={showManual ? <Button testID="transaction-save" label={submitLabel} onPress={save} disabled={busy || !canSubmit} /> : undefined}>
      {guard}
      {!editing ? (
        <Segmented
          testID="transaction-entry-mode"
          options={[
            { value: 'manual', label: t('tx.entryMode.manual') },
            { value: 'image', label: t('tx.entryMode.image') },
          ]}
          value={entryMode}
          onChange={setEntryMode}
        />
      ) : null}

      {!showManual ? (
        <EmptyState
          testID="transaction-image-unsupported"
          message={`${t('tx.imageUnsupported.title')}\n${t('tx.imageUnsupported.body')}`}
          actionLabel={t('tx.entryMode.manual')}
          onAction={() => setEntryMode('manual')}
        />
      ) : (
        <>
          {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} testID="transaction-form-error" /> : null}
          <Segmented
            testID="transaction-kind"
            options={[
              { value: 'expense', label: t('tx.kind.expense') },
              { value: 'income', label: t('tx.kind.income') },
            ]}
            value={kind}
            onChange={(k) => void switchKind(k)}
          />
          <MoneyInput
            testID="transaction-amount"
            label={t('tx.field.amountRequired')}
            value={amount}
            onChange={touch(setAmount)}
            error={fieldMsg(error, 'amount')}
            hero={{ color: kind === 'expense' ? colors.expense : colors.income, sign: kind === 'expense' ? '−' : '+' }}
          />

          <Card>
            <Text style={styles.label}>{t('tx.field.categoryRequired')}</Text>
            <CategoryPicker categories={categoriesOfKind} value={categoryId} onChange={touch(setCategoryId)} />
            {fieldMsg(error, 'categoryId') ? <Text style={styles.err}>{fieldMsg(error, 'categoryId')}</Text> : null}

            <View style={styles.divider} />

            <Text style={styles.label}>{t('tx.field.walletRequired')}</Text>
            <WalletPicker wallets={activeWallets} value={walletId} onChange={touch(setWalletId)} balances={ref_.balances} />
            {fieldMsg(error, 'walletId') ? <Text style={styles.err}>{fieldMsg(error, 'walletId')}</Text> : null}
          </Card>

          <Card>
            <DateField testID="transaction-date" label={t('tx.field.dateRequired')} value={occurredOn} today={today} onChange={touch(setOccurredOn)} maxDate={today} error={fieldMsg(error, 'occurredOn') ?? liveDateMessage(occurredOn, today)} />
            <TextField testID="transaction-note" label={t('tx.field.noteOptional')} placeholder={t('tx.field.notePlaceholder')} value={note} onChangeText={touch(setNote)} maxLength={200} counterFrom={150} error={fieldMsg(error, 'note')} />
            <TagInput tags={ui.tags} value={tagNames} onChange={touch(setTagNames)} error={fieldMsg(error, 'tagNames')} />
          </Card>

          {editing ? (
            <View style={{ marginTop: 4 }}>
              <Button testID="transaction-delete" variant="danger" label={t('common.delete')} onPress={() => setConfirmDelete(true)} disabled={busy} />
              <ConfirmDialog
                visible={confirmDelete}
                title={t('tx.deleteConfirm.title')}
                body={t('tx.deleteConfirm.body')}
                confirmLabel={t('common.agree')}
                cancelLabel={t('common.cancel')}
                destructive
                onCancel={() => setConfirmDelete(false)}
                onConfirm={() => void remove()}
              />
            </View>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 8 },
  err: { color: colors.danger, fontSize: 12, fontWeight: '500', marginTop: 4 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.surfaceContainerHighest, marginVertical: 14 },
});

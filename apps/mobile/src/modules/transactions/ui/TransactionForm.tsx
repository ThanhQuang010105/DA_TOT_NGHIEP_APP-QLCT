import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDate } from '@/core/date';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import { vnd, type AppError, type IsoDate } from '@/core/types';
import { WalletPicker } from '@/modules/wallets/ui';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { colors, sizes } from '@/shared/theme';
import { Async, Banner, Button, Card, ConfirmDialog, DateField, EmptyState, MoneyInput, Screen, Segmented, TextField, useDiscardGuard, useSnackbar } from '@/shared/ui';
import type { Category, DuplicateTransactionMatch, TransactionImageDraft, TransactionUi } from '../types';
import { canSubmitTransactionDraft, checkExpenseBalanceForForm, liveDateMessage } from '../logic/validateDraft';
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
  receiptImageUri: string | null;
}

export interface ImageEntryRenderProps {
  categories: Category[];
  onApplyDraft: (draft: TransactionImageDraft) => void;
  onSwitchManual: () => void;
}

/** SCR-10 (thêm, `id` rỗng) và SCR-11 (sửa, có `id`). Loại giao dịch bị khóa khi sửa (DEC-32). */
export function TransactionForm(props: {
  ui: TransactionUi;
  id?: string;
  defaultKind?: Kind;
  renderImageEntry?: (p: ImageEntryRenderProps) => React.ReactNode;
}) {
  const { ui } = props;
  const router = useRouter();
  const { state, reload } = useLoad(async () => {
    const ref = await loadRefData(ui);
    if (props.id) {
      const r = await ui.transactions.get(props.id);
      if (!r.ok) return { ref, initial: null as Initial | null };
      const tx = r.value.transaction;
      const receiptImageUri = ui.receipts
        ? await ui.receipts.getReceiptImageUri(tx.id, tx.source).catch(() => null)
        : null;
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
          receiptImageUri,
        } as Initial | null,
      };
    }
    const kind = props.defaultKind ?? 'expense';
    const d = await ui.transactions.getFormDefaults(kind);
    return {
      ref,
      initial: {
        kind,
        amount: null,
        categoryId: d.categoryId,
        walletId: d.walletId,
        occurredOn: d.occurredOn,
        note: '',
        tagNames: [],
        receiptImageUri: null,
      } as Initial | null,
    };
  }, [props.id]);

  return (
    <Async state={state} onRetry={reload} errorMessage={t('common.loadError')} skeletonLines={8}>
      {({ ref, initial }) =>
        initial === null ? (
          <EmptyState message="Giao dịch này đã bị xóa." actionLabel={t('common.close')} onAction={() => router.back()} />
        ) : (
          <Form ui={ui} id={props.id} initial={initial} ref_={ref} renderImageEntry={props.renderImageEntry} />
        )
      }
    </Async>
  );
}

function Form(props: {
  ui: TransactionUi;
  id?: string;
  initial: Initial;
  ref_: Awaited<ReturnType<typeof loadRefData>>;
  renderImageEntry?: (p: ImageEntryRenderProps) => React.ReactNode;
}) {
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
  const [occurredOn, setOccurredOn] = useState<string>(props.initial.occurredOn);
  const [note, setNote] = useState<string>(props.initial.note);
  const [tagNames, setTagNames] = useState<string[]>(props.initial.tagNames);
  const [txSource, setTxSource] = useState<'manual' | 'ocr'>('manual');
  const [ocrBanner, setOcrBanner] = useState<{ tone: 'info' | 'warning'; text: string } | null>(null);
  const [ocrImageUri, setOcrImageUri] = useState<string | null>(props.initial.receiptImageUri);
  const [bankRefCode, setBankRefCode] = useState<string | null>(null);
  const [duplicateMatch, setDuplicateMatch] = useState<DuplicateTransactionMatch | null>(null);
  const [zoomReceipt, setZoomReceipt] = useState(false);
  // Bản nháp đang giữ kết quả quét; là promise vì người dùng có thể bấm Lưu trước khi ghi xong.
  const heldDraft = useRef<Promise<string | null>>(Promise.resolve(null));
  const [held, setHeld] = useState(false);
  const [lowConf, setLowConf] = useState<Set<'amount' | 'categoryId' | 'occurredOn' | 'note'>>(() => new Set());
  const [error, setError] = useState<AppError | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const guard = useDiscardGuard(dirty && !busy);
  const clearLowConf = (field: 'amount' | 'categoryId' | 'occurredOn' | 'note') => {
    setLowConf((prev) => {
      if (!prev.has(field)) return prev;
      const next = new Set(prev);
      next.delete(field);
      return next;
    });
  };
  const touch = <T,>(set: (v: T) => void, field?: 'amount' | 'categoryId' | 'occurredOn' | 'note') => (v: T) => {
    setDirty(true);
    if (field) clearLowConf(field);
    set(v);
  };

  const today = ui.today() as IsoDate;
  const selectedWallet = walletId ? ref_.wallets.find((w) => w.id === walletId) : undefined;
  const balanceCheck = checkExpenseBalanceForForm({
    kind,
    amount,
    walletId,
    walletBalance: walletId ? (ref_.balances[walletId] ?? 0) : null,
    editing,
    initialKind: props.initial.kind,
    initialWalletId: props.initial.walletId,
    initialAmount: props.initial.amount,
  });
  const canSubmit = canSubmitTransactionDraft({ amount, categoryId, walletId, occurredOn }, today) && !balanceCheck.insufficient;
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

  const activeCategories = ref_.categories.filter((c) => !c.archivedAt);
  const applyImageDraft = (draft: TransactionImageDraft) => {
    setKind(draft.kind);
    setAmount(draft.amount);
    if (draft.categoryId) setCategoryId(draft.categoryId);
    if (draft.occurredOn) setOccurredOn(draft.occurredOn);
    if (draft.note !== null) setNote(draft.note);
    setTxSource(draft.source);
    setOcrImageUri(draft.imageUri ?? null);
    setBankRefCode(draft.bankRefCode ?? null);
    setLowConf(new Set(draft.lowConfidenceFields ?? []));
    setOcrBanner(
      draft.warningBanner
        ? { tone: 'warning', text: draft.warningBanner }
        : { tone: 'info', text: tf('capture.ocr.appliedBanner', { engine: draft.engineLabel }) },
    );
    setError(null);
    setDirty(true);
    setEntryMode('manual');
    holdImageDraft(draft);
  };

  const holdImageDraft = (draft: TransactionImageDraft) => {
    const inbox = ui.inbox;
    const value = draft.amount;
    if (editing || !inbox || value === null) return;
    const previous = heldDraft.current;
    heldDraft.current = (async () => {
      const oldId = await previous;
      if (oldId) await inbox.discard(oldId);
      const id = await inbox.hold({
        transactionId: newId,
        kind: draft.kind,
        amount: value,
        occurredOn: draft.occurredOn ?? today,
        walletId,
        categoryId: draft.categoryId,
        note: draft.note,
        lowConfidence: (draft.lowConfidenceFields ?? []).length > 0,
        imageUri: draft.imageUri ?? null,
      });
      setHeld(id !== null);
      if (id) notifyDataChanged();
      return id;
    })().catch(() => null); // Không giữ được thì người dùng vẫn lưu thẳng từ biểu mẫu.
  };

  const settleHeldDraft = async () => {
    const id = await heldDraft.current;
    if (id) await ui.inbox?.settle(id).catch(() => {});
  };

  const persistTransaction = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = editing
        ? await ui.transactions.update(newId, { kind, amount, categoryId, walletId, occurredOn, note: note === '' ? null : note, tagNames })
        : await ui.transactions.create({
            id: newId,
            kind,
            amount,
            categoryId,
            walletId,
            occurredOn,
            note: note === '' ? null : note,
            tagNames,
            source: txSource,
          });
      if (!r.ok) {
        if (r.error.code === 'TRANSACTION_NOT_FOUND') {
          snackbar.show({ message: 'Giao dịch này đã bị xóa.' });
          setDirty(false);
          return void router.back();
        }
        return void setError(r.error);
      }
      if (!editing && ocrImageUri && ui.receipts) {
        await ui.receipts.attachReceipt(newId, ocrImageUri).catch(() => {});
      }
      await settleHeldDraft();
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

  const mergeIntoDuplicate = async () => {
    const dup = duplicateMatch;
    if (!dup || busy) return;
    setDuplicateMatch(null);
    setBusy(true);
    setError(null);
    try {
      const detail = await ui.transactions.get(dup.existingId);
      const existingTags = detail.ok ? detail.value.tagNames : [];
      const mergedTags = Array.from(new Set([...existingTags, ...tagNames]));
      const r = await ui.transactions.update(dup.existingId, {
        kind,
        amount: dup.existingAmount,
        categoryId: dup.mergedCategoryId ?? categoryId,
        walletId: dup.existingWalletId,
        occurredOn: dup.mergedOccurredOn,
        note: dup.mergedNote,
        tagNames: mergedTags,
      });
      if (!r.ok) {
        setError(r.error);
        return;
      }
      if (ocrImageUri && ui.receipts) {
        await ui.receipts.attachReceipt(dup.existingId, ocrImageUri).catch(() => {});
      }
      await settleHeldDraft();
      setDirty(false);
      notifyDataChanged();
      snackbar.show({ message: t('capture.dedup.mergedSuccess') });
      router.back();
    } catch {
      setError({ code: 'SAVE_ERROR', message: t('tx.saveError.unexpected') });
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (busy || !canSubmit || balanceCheck.insufficient) return;
    if (!editing && txSource === 'ocr' && ui.dedup && amount !== null) {
      setBusy(true);
      try {
        const dup = await ui.dedup.findDuplicate({
          kind,
          amount: vnd(amount),
          occurredOn: occurredOn as IsoDate,
          note: note === '' ? null : note,
          categoryId,
          source: 'ocr',
          bankRefCode,
        });
        if (dup) {
          setBusy(false);
          setDuplicateMatch(dup);
          return;
        }
      } catch {
        // Không để lỗi kiểm tra trùng chặn việc lưu giao dịch
      }
    }
    await persistTransaction();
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
        props.renderImageEntry ? (
          props.renderImageEntry({
            categories: activeCategories,
            onApplyDraft: applyImageDraft,
            onSwitchManual: () => setEntryMode('manual'),
          })
        ) : (
          <EmptyState
            testID="transaction-image-unsupported"
            message={`${t('tx.imageUnsupported.title')}\n${t('tx.imageUnsupported.body')}`}
            actionLabel={t('tx.entryMode.manual')}
            onAction={() => setEntryMode('manual')}
          />
        )
      ) : (
        <>
          {ocrBanner ? <Banner tone={ocrBanner.tone} text={ocrBanner.text} testID="transaction-ocr-banner" /> : null}
          {held ? <Banner tone="info" text={t('draft.held')} testID="transaction-draft-held" /> : null}
          {ocrImageUri ? (
            <Card testID="transaction-ocr-thumb">
              <View style={styles.receiptHead}>
                <Text style={styles.label}>{t('capture.receipt.title')}</Text>
                <Text style={styles.receiptHint}>{t('capture.receipt.tapToZoom')}</Text>
              </View>
              <Pressable accessibilityRole="button" onPress={() => setZoomReceipt(true)} testID="transaction-receipt-zoom">
                <Image source={{ uri: ocrImageUri }} style={styles.ocrThumb} resizeMode="cover" />
              </Pressable>
            </Card>
          ) : null}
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
          <View style={lowConf.has('amount') ? styles.warnBox : undefined}>
            <MoneyInput
              testID="transaction-amount"
              label={t('tx.field.amountRequired')}
              value={amount}
              onChange={touch(setAmount, 'amount')}
              error={fieldMsg(error, 'amount') ?? (balanceCheck.insufficient ? t('tx.error.insufficientBalanceShort') : undefined)}
              hero={{ color: kind === 'expense' ? colors.expense : colors.income, sign: kind === 'expense' ? '−' : '+' }}
            />
            {lowConf.has('amount') ? <Text style={styles.warnHint}>{t('capture.ocr.fieldHint')}</Text> : null}
          </View>
          {balanceCheck.insufficient ? (
            <Banner
              tone="danger"
              testID="transaction-insufficient-balance"
              text={tf('tx.error.insufficientBalance', {
                name: selectedWallet?.name ?? '',
                available: formatVnd(balanceCheck.available),
                shortfall: formatVnd(balanceCheck.shortfall),
              })}
            />
          ) : null}

          <Card>
            <View style={lowConf.has('categoryId') ? styles.warnInner : undefined}>
              <Text style={styles.label}>{t('tx.field.categoryRequired')}</Text>
              <CategoryPicker categories={categoriesOfKind} value={categoryId} onChange={touch(setCategoryId, 'categoryId')} />
              {lowConf.has('categoryId') ? <Text style={styles.warnHint}>{t('capture.ocr.fieldHint')}</Text> : null}
              {fieldMsg(error, 'categoryId') ? <Text style={styles.err}>{fieldMsg(error, 'categoryId')}</Text> : null}
            </View>

            <View style={styles.divider} />

            <Text style={styles.label}>{t('tx.field.walletRequired')}</Text>
            <WalletPicker wallets={activeWallets} value={walletId} onChange={touch(setWalletId)} balances={ref_.balances} />
            {fieldMsg(error, 'walletId') ? <Text style={styles.err}>{fieldMsg(error, 'walletId')}</Text> : null}
          </Card>

          <Card>
            <View style={lowConf.has('occurredOn') ? styles.warnInner : undefined}>
              <DateField testID="transaction-date" label={t('tx.field.dateRequired')} value={occurredOn} today={today} onChange={touch(setOccurredOn, 'occurredOn')} maxDate={today} error={fieldMsg(error, 'occurredOn') ?? liveDateMessage(occurredOn, today)} />
              {lowConf.has('occurredOn') ? <Text style={styles.warnHint}>{t('capture.ocr.fieldHint')}</Text> : null}
            </View>
            <View style={lowConf.has('note') ? styles.warnInner : undefined}>
              <TextField testID="transaction-note" label={t('tx.field.noteOptional')} placeholder={t('tx.field.notePlaceholder')} value={note} onChangeText={touch(setNote, 'note')} maxLength={200} counterFrom={150} error={fieldMsg(error, 'note')} />
              {lowConf.has('note') ? <Text style={styles.warnHint}>{t('capture.ocr.fieldHint')}</Text> : null}
            </View>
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
          {ocrImageUri ? (
            <Modal transparent visible={zoomReceipt} animationType="fade" onRequestClose={() => setZoomReceipt(false)}>
              <Pressable style={styles.zoomBackdrop} onPress={() => setZoomReceipt(false)}>
                <Image source={{ uri: ocrImageUri }} style={styles.zoomImg} resizeMode="contain" />
                <View style={styles.zoomCloseWrap}>
                  <Button label={t('common.close')} variant="secondary" onPress={() => setZoomReceipt(false)} />
                </View>
              </Pressable>
            </Modal>
          ) : null}
          <ConfirmDialog
            visible={duplicateMatch !== null}
            title={t('capture.dedup.title')}
            body={
              duplicateMatch
                ? duplicateMatch.existingNote
                  ? tf('capture.dedup.body', {
                      amount: formatVnd(duplicateMatch.existingAmount),
                      date: formatDate(duplicateMatch.existingOccurredOn),
                      note: duplicateMatch.existingNote,
                    })
                  : tf('capture.dedup.bodyNoNote', {
                      amount: formatVnd(duplicateMatch.existingAmount),
                      date: formatDate(duplicateMatch.existingOccurredOn),
                    })
                : ''
            }
            confirmLabel={t('capture.dedup.mergeAction')}
            cancelLabel={t('capture.dedup.saveNewAction')}
            onConfirm={() => void mergeIntoDuplicate()}
            onCancel={() => {
              setDuplicateMatch(null);
              void persistTransaction();
            }}
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 8 },
  err: { color: colors.danger, fontSize: 12, fontWeight: '500', marginTop: 4 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.surfaceContainerHighest, marginVertical: 14 },
  ocrThumb: { width: '100%', height: 150, borderRadius: sizes.radius, backgroundColor: colors.surfaceContainerLow },
  receiptHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  receiptHint: { fontSize: 12, color: colors.primaryStrong, fontWeight: '600', marginBottom: 8 },
  zoomBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  zoomImg: { width: '100%', height: '75%', borderRadius: sizes.radiusCard, backgroundColor: colors.inverseSurface },
  zoomCloseWrap: { width: '60%' },
  warnBox: {
    borderWidth: 1.5,
    borderColor: colors.warning,
    borderRadius: sizes.radiusCard,
    padding: 6,
    marginBottom: 8,
    backgroundColor: colors.warningContainer,
  },
  warnInner: {
    borderWidth: 1,
    borderColor: colors.warning,
    borderRadius: sizes.radius,
    padding: 10,
    marginBottom: 8,
    backgroundColor: colors.warningContainer,
  },
  warnHint: { color: colors.onWarningContainer, fontSize: 12, fontWeight: '600', marginTop: 4 },
});

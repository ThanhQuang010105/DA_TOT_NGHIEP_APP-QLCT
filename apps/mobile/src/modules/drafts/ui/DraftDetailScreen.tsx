import React, { useRef, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { formatDate } from '@/core/date';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import { vnd, type AppError, type Id, type IsoDate } from '@/core/types';
import type { Category } from '@/modules/transactions';
import { CategoryPicker } from '@/modules/transactions/ui';
import type { Wallet } from '@/modules/wallets';
import { WalletPicker } from '@/modules/wallets/ui';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { colors, sizes } from '@/shared/theme';
import {
  Async,
  Banner,
  Button,
  ConfirmDialog,
  DateField,
  EmptyState,
  MoneyInput,
  Screen,
  Segmented,
  TextField,
  useDiscardGuard,
  useSnackbar,
} from '@/shared/ui';
import type { Draft, DraftKind, DraftsUi } from '../types';

type Mode = DraftKind | 'transfer';

interface Data {
  draft: Draft | null;
  expense: Category[];
  income: Category[];
  wallets: Wallet[];
  balances: Record<string, number>;
}

/** Chi tiết một khoản nháp: kiểm tra, sửa, xác nhận hoặc bỏ. `onBack` quay lại màn trước. */
export function DraftDetailScreen(props: { ui: DraftsUi; id: string; onBack: () => void }) {
  const { ui, id } = props;
  // Đang tự xác nhận/bỏ thì không đổi sang màn "đã xử lý" trong lúc rời đi.
  const leaving = useRef(false);
  const { state, reload } = useLoad<Data>(async () => {
    const [draft, expense, income, wallets, balances] = await Promise.all([
      ui.drafts.get(id),
      ui.categoriesOf('expense'),
      ui.categoriesOf('income'),
      ui.activeWallets(),
      ui.balances(),
    ]);
    return { draft: draft.ok ? draft.value : null, expense, income, wallets, balances };
  }, [id]);

  return (
    <Async state={state} onRetry={reload} errorMessage={t('common.loadError')}>
      {(d) =>
        !d.draft || (d.draft.status !== 'pending' && !leaving.current) ? (
          <EmptyState message={t('draft.handled')} actionLabel={t('draft.back')} onAction={props.onBack} />
        ) : (
          <DraftForm key={d.draft.id} ui={ui} data={d} draft={d.draft} leaving={leaving} onBack={props.onBack} />
        )
      }
    </Async>
  );
}

function DraftForm(props: {
  ui: DraftsUi;
  data: Data;
  draft: Draft;
  leaving: React.MutableRefObject<boolean>;
  onBack: () => void;
}) {
  const { ui, data, draft } = props;
  const snackbar = useSnackbar();
  const canTransfer = draft.transfer !== null && data.wallets.length >= 2;
  const [mode, setMode] = useState<Mode>(draft.kind);
  const [amount, setAmount] = useState<number | null>(draft.amount);
  const [categoryId, setCategoryId] = useState<Id | null>(draft.categoryId);
  const [walletId, setWalletId] = useState<Id | null>(draft.walletId);
  const [toWalletId, setToWalletId] = useState<Id | null>(draft.transfer?.toWalletId ?? null);
  const [occurredOn, setOccurredOn] = useState<string>(draft.occurredOn);
  const [note, setNote] = useState(draft.note ?? '');
  const [error, setError] = useState<AppError | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const guard = useDiscardGuard(dirty && !busy);
  const touch = <T,>(set: (v: T) => void) => (v: T) => {
    setDirty(true);
    set(v);
  };

  const changeMode = (next: Mode) => {
    if (next === mode) return;
    setDirty(true);
    setError(null);
    setMode(next);
    if (next === 'transfer') {
      const from = draft.transfer?.fromWalletId ?? walletId;
      setWalletId(from);
      if (!toWalletId || toWalletId === from) setToWalletId(data.wallets.find((w) => w.id !== from)?.id ?? null);
    } else {
      const list = next === 'expense' ? data.expense : data.income;
      if (!list.some((c) => c.id === categoryId)) setCategoryId(null);
    }
  };

  const leave = () => {
    props.leaving.current = true;
    setDirty(false);
    props.onBack();
    notifyDataChanged();
  };

  const run = async (task: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await task();
    } catch {
      setError({ code: 'SAVE_ERROR', message: t('common.saveError') });
    } finally {
      setBusy(false);
    }
  };

  const save = async (): Promise<Draft | null> => {
    const r = await ui.drafts.update(draft.id, {
      // Chuyển ví không đổi loại chi/thu đã đoán; chỉ lưu hai ví đã chọn.
      ...(mode === 'transfer'
        ? { transfer: { fromWalletId: walletId, toWalletId } }
        : { kind: mode, categoryId }),
      amount: vnd(amount ?? 0),
      walletId,
      occurredOn: occurredOn as IsoDate,
      note,
    });
    if (!r.ok) {
      setError(r.error);
      return null;
    }
    setDirty(false);
    return r.value;
  };

  const confirm = async () => {
    props.leaving.current = true;
    const r = await ui.drafts.confirm(draft.id, { asTransfer: mode === 'transfer' });
    if (!r.ok) {
      props.leaving.current = false;
      return setError(r.error);
    }
    snackbar.show({
      message: mode === 'transfer' ? t('capture.text.transferSavedSuccess') : t('draft.confirmed'),
    });
    leave();
  };

  const onConfirmPress = () =>
    void run(async () => {
      if (!(await save())) return;
      if (mode === 'transfer') return confirm();
      const warnings = await ui.drafts.warningsOf(draft.id);
      const lines: string[] = [];
      const dup = warnings.duplicate;
      if (dup) {
        const item = [formatVnd(dup.amount), formatDate(dup.occurredOn), dup.note].filter(Boolean).join(' · ');
        lines.push(tf('draft.warn.suspect', { item }));
      }
      if (warnings.unusual) {
        lines.push(
          `${t('capture.text.unusualBadge')}: ${tf('capture.text.unusualHint', {
            ratio: warnings.unusual.ratio,
            avg: formatVnd(warnings.unusual.avgAmount),
            count: warnings.unusual.count,
          })}`,
        );
      }
      if (lines.length === 0) return confirm();
      setWarning(lines.join('\n'));
    });

  const reject = () =>
    void run(async () => {
      props.leaving.current = true;
      const r = await ui.drafts.reject(draft.id);
      if (!r.ok) {
        props.leaving.current = false;
        return setError(r.error);
      }
      snackbar.show({
        message: t('draft.rejected'),
        actionLabel: t('common.undo'),
        onAction: () => void ui.drafts.restore(draft.id).then(() => notifyDataChanged()),
      });
      leave();
    });

  const walletError = fieldMsg(error, mode === 'transfer' ? 'fromWalletId' : 'walletId') ?? fieldMsg(error, 'walletId');

  return (
    <Screen
      testID="screen-draft-detail"
      footer={
        <View style={{ gap: 8 }}>
          <Button label={t('draft.confirm')} onPress={onConfirmPress} disabled={busy} testID="draft-confirm" />
          {dirty ? (
            <Button
              variant="secondary"
              label={t('draft.saveChanges')}
              disabled={busy}
              testID="draft-save"
              onPress={() =>
                void run(async () => {
                  if (!(await save())) return;
                  snackbar.show({ message: t('draft.saved') });
                  notifyDataChanged();
                })
              }
            />
          ) : null}
          <Button variant="danger" label={t('draft.reject')} onPress={reject} disabled={busy} testID="draft-reject" />
        </View>
      }
    >
      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} testID="draft-error" /> : null}
      <View style={{ gap: 12 }}>
        {draft.imageUri ? (
          <Image source={{ uri: draft.imageUri }} style={styles.image} resizeMode="contain" />
        ) : null}
        {draft.transfer ? <Banner tone="info" text={t('capture.text.transferPrompt')} /> : null}
        <Segmented<Mode>
          testID="draft-kind"
          value={mode}
          onChange={changeMode}
          options={[
            { value: 'expense', label: t('capture.text.kindExpense') },
            { value: 'income', label: t('capture.text.kindIncome') },
            ...(canTransfer ? [{ value: 'transfer' as const, label: t('capture.text.kindTransfer') }] : []),
          ]}
        />
        <MoneyInput
          label={t('tx.field.amountRequired')}
          value={amount}
          onChange={touch(setAmount)}
          error={fieldMsg(error, 'amount')}
        />
        {mode !== 'transfer' ? (
          <View style={{ gap: 6 }}>
            <Text style={styles.label}>{t('tx.field.categoryRequired')}</Text>
            <CategoryPicker
              categories={mode === 'expense' ? data.expense : data.income}
              value={categoryId}
              onChange={touch(setCategoryId)}
            />
            {fieldMsg(error, 'categoryId') ? <Text style={styles.error}>{fieldMsg(error, 'categoryId')}</Text> : null}
          </View>
        ) : null}
        <View style={{ gap: 6 }}>
          <Text style={styles.label}>
            {mode === 'transfer' ? t('capture.text.transferFrom') : t('tx.field.walletRequired')}
          </Text>
          <WalletPicker wallets={data.wallets} value={walletId} onChange={touch(setWalletId)} balances={data.balances} />
          {walletError ? <Text style={styles.error}>{walletError}</Text> : null}
        </View>
        {mode === 'transfer' ? (
          <View style={{ gap: 6 }}>
            <Text style={styles.label}>{t('capture.text.transferTo')}</Text>
            <WalletPicker
              wallets={data.wallets}
              value={toWalletId}
              exclude={walletId ? [walletId] : []}
              onChange={touch(setToWalletId)}
              balances={data.balances}
            />
            {fieldMsg(error, 'toWalletId') ? <Text style={styles.error}>{fieldMsg(error, 'toWalletId')}</Text> : null}
          </View>
        ) : null}
        <DateField
          label={t('tx.field.dateRequired')}
          value={occurredOn}
          today={ui.today()}
          onChange={touch(setOccurredOn)}
          error={fieldMsg(error, 'occurredOn')}
        />
        <TextField
          label={t('tx.field.noteOptional')}
          value={note}
          onChangeText={touch(setNote)}
          maxLength={200}
          counterFrom={150}
          error={fieldMsg(error, 'note')}
          testID="draft-note"
        />
      </View>
      <ConfirmDialog
        visible={warning !== null}
        title={t('draft.warn.title')}
        body={warning ?? ''}
        confirmLabel={t('draft.warn.confirm')}
        cancelLabel={t('draft.warn.review')}
        onCancel={() => setWarning(null)}
        onConfirm={() => {
          setWarning(null);
          void run(confirm);
        }}
      />
      {guard}
    </Screen>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 200, borderRadius: sizes.radiusCard, backgroundColor: colors.surfaceContainer },
  label: { fontSize: 13, fontWeight: '600', color: colors.muted },
  error: { fontSize: 12, color: colors.danger },
});

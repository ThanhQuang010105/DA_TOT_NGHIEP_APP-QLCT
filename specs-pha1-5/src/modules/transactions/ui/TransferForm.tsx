import { Icon, type IconName } from '@/shared/Icon';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { AppError, IsoDate } from '@/core/types';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { colors, sizes } from '@/shared/theme';
import { Async, Button, DateField, EmptyState, MoneyInput, Screen, TextField, useDiscardGuard, useSnackbar } from '@/shared/ui';
import { WalletPicker } from '@/modules/wallets/ui';
import type { TransferDetail, TransactionUi } from '../types';
import { loadRefData, type RefData } from './refData';

/** SCR-33 (chuyển ví) và SCR-34 (sửa chuyển ví khi có `pairId`). */
export function TransferForm(props: { ui: TransactionUi; pairId?: string; fromWalletId?: string }) {
  const { ui } = props;
  const router = useRouter();
  const { state, reload } = useLoad(async () => {
    const ref = await loadRefData(ui);
    let detail: TransferDetail | null = null;
    if (props.pairId) {
      const r = await ui.transfers.get(props.pairId);
      detail = r.ok ? r.value : null;
    }
    const defaultFrom = await ui.wallets.getDefaultWalletId();
    return { ref, detail, defaultFrom };
  }, [props.pairId]);

  return (
    <Async state={state} onRetry={reload} errorMessage={t('common.loadError')} skeletonLines={7}>
      {({ ref, detail, defaultFrom }) => {
        if (props.pairId && !detail) {
          return <EmptyState message="Lần chuyển ví không còn tồn tại." actionLabel={t('common.close')} onAction={() => router.back()} />;
        }
        const active = ref.wallets.filter((w) => !w.archivedAt);
        if (!detail && active.length < 2) {
          return <EmptyState message="Bạn cần ít nhất hai ví để chuyển tiền." actionLabel="Thêm ví" onAction={() => router.push('/wallets/edit/new')} />;
        }
        return <Form ui={ui} pairId={props.pairId} detail={detail} ref_={ref} defaultFrom={props.fromWalletId ?? defaultFrom} />;
      }}
    </Async>
  );
}

function Form(props: { ui: TransactionUi; pairId?: string; detail: TransferDetail | null; ref_: RefData; defaultFrom: string | null }) {
  const { ui, ref_, detail } = props;
  const router = useRouter();
  const snackbar = useSnackbar();
  const editing = !!props.pairId;
  const id = useRef(props.pairId ?? ui.newId()).current; // = transfer_pair_id, sinh một lần
  const keep = detail ? [detail.fromWalletId, detail.toWalletId] : [];
  const selectable = ref_.wallets.filter((w) => !w.archivedAt || keep.includes(w.id));
  const active = ref_.wallets.filter((w) => !w.archivedAt);
  const initialFrom = detail?.fromWalletId ?? (props.defaultFrom && active.some((w) => w.id === props.defaultFrom) ? props.defaultFrom : active[0]?.id ?? null);
  const initialTo = detail?.toWalletId ?? active.find((w) => w.id !== initialFrom)?.id ?? null;
  const [from, setFrom] = useState<string | null>(initialFrom);
  const [to, setTo] = useState<string | null>(initialTo);
  const [amount, setAmount] = useState<number | null>(detail ? detail.amount : null);
  const [date, setDate] = useState<string>(detail?.occurredOn ?? ui.today());
  const [note, setNote] = useState(detail?.note ?? '');
  const [error, setError] = useState<AppError | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const guard = useDiscardGuard(dirty && !busy);
  const touch = <T,>(set: (v: T) => void) => (v: T) => {
    setDirty(true);
    set(v);
  };

  // Dải cảnh báo số dư nguồn âm (BR-F03-21): không chặn lưu; khi sửa không kể chính lần chuyển đang sửa.
  useEffect(() => {
    let alive = true;
    if (!from || !amount || amount <= 0) {
      setWarn(null);
      return;
    }
    ui.transfers
      .checkSourceBalance({ fromWalletId: from, amount, excludePairId: props.pairId })
      .then((r) => {
        if (!alive) return;
        if (r.ok && r.value.negative) {
          const name = ref_.wallets.find((w) => w.id === from)?.name ?? '';
          setWarn(`Số dư ví ${name} sẽ âm (${formatVnd(r.value.balanceAfter)}). Bạn vẫn có thể lưu.`);
        } else setWarn(null);
      })
      .catch(() => alive && setWarn(null));
    return () => {
      alive = false;
    };
  }, [from, amount, props.pairId, ui, ref_.wallets]);

  const swap = () => {
    setDirty(true);
    setFrom(to);
    setTo(from);
  };

  const save = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const input = { fromWalletId: from, toWalletId: to, amount, occurredOn: date, note: note === '' ? null : note };
      const r = editing ? await ui.transfers.update(id, input) : await ui.transfers.create({ id, ...input });
      if (!r.ok) {
        if (r.error.code === 'TRANSFER_NOT_FOUND') {
          snackbar.show({ message: r.error.message });
          setDirty(false);
          return void router.back();
        }
        return void setError(r.error);
      }
      setDirty(false);
      notifyDataChanged();
      snackbar.show({ message: editing ? 'Đã lưu thay đổi' : `Đã chuyển ${formatVnd(r.value.amount)}` });
      router.back();
    } catch {
      setError({ code: 'SAVE_ERROR', message: 'Không lưu được. Vui lòng thử lại.' });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!detail) return;
    const r = await ui.transactions.remove(detail.outId);
    if (!r.ok) return void snackbar.show({ message: r.error.message });
    setDirty(false);
    notifyDataChanged();
    const ids = r.value.removedIds;
    router.back();
    snackbar.show({
      message: 'Đã xóa giao dịch',
      actionLabel: t('common.undo'),
      onAction: () => void ui.transactions.restore(ids).then(() => notifyDataChanged()),
    });
  };

  return (
    <Screen footer={<Button testID="transfer-save" label={t('common.save')} onPress={save} disabled={busy} />}>
      {guard}
      {topMsg(error) ? <Text style={styles.top}>{topMsg(error)}</Text> : null}
      <Text style={styles.label}>Từ ví</Text>
      <WalletPicker wallets={selectable} value={from} onChange={touch(setFrom)} balances={ref_.balances} testID="transfer-from" />
      {fieldMsg(error, 'fromWalletId') ? <Text style={styles.err}>{fieldMsg(error, 'fromWalletId')}</Text> : null}
      <Pressable testID="transfer-swap" accessibilityRole="button" accessibilityLabel="Đổi chỗ hai ví" onPress={swap} style={styles.swap}>
        <Icon name="swap-vert" size={26} color={colors.primary} />
      </Pressable>
      <Text style={styles.label}>Đến ví</Text>
      <WalletPicker wallets={selectable} value={to} onChange={touch(setTo)} balances={ref_.balances} testID="transfer-to" />
      {fieldMsg(error, 'toWalletId') ? <Text style={styles.err}>{fieldMsg(error, 'toWalletId')}</Text> : null}
      <View style={{ height: 12 }} />
      <MoneyInput testID="transfer-amount" label="Số tiền" value={amount} onChange={touch(setAmount)} error={fieldMsg(error, 'amount')} />
      {warn ? <Text style={styles.warn} testID="transfer-warning">{warn}</Text> : null}
      <DateField testID="transfer-date" label="Ngày" value={date} today={ui.today() as IsoDate} onChange={touch(setDate)} error={fieldMsg(error, 'occurredOn')} />
      <TextField testID="transfer-note" label="Ghi chú (không bắt buộc)" value={note} onChangeText={touch(setNote)} maxLength={200} counterFrom={150} error={fieldMsg(error, 'note')} />
      {editing ? <Button testID="transfer-delete" variant="danger" label={t('common.delete')} onPress={remove} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: sizes.body, color: colors.muted, marginBottom: 6 },
  err: { color: colors.danger, fontSize: 13 },
  swap: { alignSelf: 'center', minWidth: sizes.minTouch, minHeight: sizes.minTouch, alignItems: 'center', justifyContent: 'center' },
  warn: { backgroundColor: '#FFF4D6', color: '#7A4B00', padding: 12, borderRadius: 8, marginBottom: 12, fontSize: 14 },
  top: { color: colors.danger, backgroundColor: '#FDECEA', padding: 12, borderRadius: 8, marginBottom: 12, fontSize: 14 },
});

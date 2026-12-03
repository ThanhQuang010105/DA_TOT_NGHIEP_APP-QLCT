import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { AppError, IsoDate } from '@/core/types';
import { WalletPicker } from '@/modules/wallets/ui';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { Icon } from '@/shared/Icon';
import { colors } from '@/shared/theme';
import { Async, Banner, Button, Card, DateField, EmptyState, MoneyInput, Screen, TextField, useDiscardGuard, useSnackbar } from '@/shared/ui';
import type { TransactionUi, TransferDetail } from '../types';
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
          return <EmptyState icon="swap-horiz" message="Bạn cần ít nhất hai ví đang hoạt động để chuyển tiền." actionLabel="Thêm ví" onAction={() => router.push('/wallets/edit/new')} />;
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
  const id = useRef(props.pairId ?? ui.newId()).current;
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
      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} /> : null}

      <MoneyInput
        testID="transfer-amount"
        label="Số tiền chuyển"
        value={amount}
        onChange={touch(setAmount)}
        error={fieldMsg(error, 'amount')}
        hero={{ color: colors.transfer }}
      />

      {warn ? <Banner tone="warning" text={warn} testID="transfer-warning" /> : null}

      <Card>
        <Text style={styles.label}>Từ ví nguồn</Text>
        <WalletPicker wallets={selectable} value={from} onChange={touch(setFrom)} balances={ref_.balances} testID="transfer-from" />
        {fieldMsg(error, 'fromWalletId') ? <Text style={styles.err}>{fieldMsg(error, 'fromWalletId')}</Text> : null}

        <View style={styles.swapRow}>
          <View style={styles.swapLine} />
          <Pressable testID="transfer-swap" accessibilityRole="button" accessibilityLabel="Đổi chỗ hai ví" onPress={swap} style={styles.swapBtn}>
            <Icon name="swap-vert" size={22} color={colors.transfer} />
          </Pressable>
          <View style={styles.swapLine} />
        </View>

        <Text style={styles.label}>Đến ví đích</Text>
        <WalletPicker wallets={selectable} value={to} onChange={touch(setTo)} balances={ref_.balances} testID="transfer-to" />
        {fieldMsg(error, 'toWalletId') ? <Text style={styles.err}>{fieldMsg(error, 'toWalletId')}</Text> : null}
      </Card>

      <Card>
        <DateField testID="transfer-date" label="Ngày chuyển" value={date} today={ui.today() as IsoDate} onChange={touch(setDate)} error={fieldMsg(error, 'occurredOn')} />
        <TextField testID="transfer-note" label="Ghi chú (không bắt buộc)" placeholder="Ví dụ: Rút tiền mặt ATM..." value={note} onChangeText={touch(setNote)} maxLength={200} counterFrom={150} error={fieldMsg(error, 'note')} />
      </Card>

      {editing ? <Button testID="transfer-delete" variant="danger" label={t('common.delete')} onPress={remove} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 6 },
  err: { color: colors.danger, fontSize: 12, fontWeight: '500', marginTop: 4 },
  swapRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 10 },
  swapLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.surfaceContainerHigh },
  swapBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.tertiaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

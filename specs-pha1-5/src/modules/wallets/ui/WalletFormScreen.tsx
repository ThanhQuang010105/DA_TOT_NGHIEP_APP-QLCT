import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { formatVnd } from '@/core/money';
import type { AppError, WalletType } from '@/core/types';
import { DEFAULT_WALLET_COLOR } from '@/core/wallet';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { colors } from '@/shared/theme';
import {
  Async, Button, ColorPicker, ConfirmDialog, MoneyInput, Screen, Segmented, TextField, useDiscardGuard, useSnackbar,
} from '@/shared/ui';
import { t } from '@/core/i18n/vi';
import type { Wallet, WalletService } from '../types';

const TYPES: { value: WalletType; label: string }[] = [
  { value: 'cash', label: 'Tiền mặt' },
  { value: 'bank', label: 'Ngân hàng' },
  { value: 'e_wallet', label: 'Ví điện tử' },
];

/** SCR-32: thêm / sửa ví. `id === 'new'` là thêm. `loadBalance` cấp số dư hiện tại cho hộp xác nhận lưu trữ. */
export function WalletFormScreen(props: {
  wallets: WalletService;
  id: string;
  newId: () => string;
  loadBalance: (walletId: string) => Promise<number>;
}) {
  const isNew = props.id === 'new';
  const { state, reload } = useLoad(async () => {
    if (isNew) return { wallet: null as Wallet | null, isDefault: false, activeCount: (await props.wallets.listActiveWallets()).length };
    const wallet = await props.wallets.getWallet(props.id);
    return {
      wallet,
      isDefault: (await props.wallets.getDefaultWalletId()) === props.id,
      activeCount: (await props.wallets.listActiveWallets()).length,
    };
  }, [props.id]);
  return (
    <Async state={state} onRetry={reload} errorMessage="Không tải được ví.">
      {(d) =>
        !isNew && !d.wallet ? (
          <Missing />
        ) : (
          <Form {...props} isNew={isNew} wallet={d.wallet} isDefault={d.isDefault} activeCount={d.activeCount} />
        )
      }
    </Async>
  );
}

function Missing() {
  const router = useRouter();
  useEffect(() => {
    router.back();
  }, [router]);
  return <Text style={{ padding: 16 }}>{t('error.WALLET_NOT_FOUND')}</Text>;
}

function Form(props: {
  wallets: WalletService;
  newId: () => string;
  loadBalance: (walletId: string) => Promise<number>;
  isNew: boolean;
  wallet: Wallet | null;
  isDefault: boolean;
  activeCount: number;
}) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const w = props.wallet;
  const readOnly = !!w?.archivedAt;
  const id = useRef(w?.id ?? props.newId()).current; // id sinh một lần khi mở biểu mẫu (chống lưu hai lần)
  const [name, setName] = useState(w?.name ?? '');
  const [type, setType] = useState<WalletType>(w?.type ?? 'cash');
  const [balance, setBalance] = useState<number | null>(w ? w.initialBalance : 0);
  const [color, setColor] = useState(w?.color ?? DEFAULT_WALLET_COLOR);
  const [asDefault, setAsDefault] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [archiveBal, setArchiveBal] = useState<number | null>(null);
  const guard = useDiscardGuard(dirty && !busy);
  const touch = <T,>(set: (v: T) => void) => (v: T) => {
    setDirty(true);
    set(v);
  };

  const save = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const input = { name, type, initialBalance: balance, color };
      const r = w ? await props.wallets.update(w.id, input) : await props.wallets.create({ id, ...input });
      if (!r.ok) return void setError(r.error);
      if (asDefault && !props.isDefault) await props.wallets.setDefault(r.value.id);
      setDirty(false);
      notifyDataChanged();
      snackbar.show({ message: w ? 'Đã lưu thay đổi' : 'Đã thêm ví' });
      router.back();
    } catch {
      setError({ code: 'SAVE_ERROR', message: 'Không lưu được ví. Vui lòng thử lại.' });
    } finally {
      setBusy(false);
    }
  };

  const confirmArchive = async () => {
    if (!w) return;
    try {
      setArchiveBal(await props.loadBalance(w.id));
    } catch {
      setArchiveBal(w.initialBalance);
    }
  };
  const doArchive = async () => {
    if (!w) return;
    setArchiveBal(null);
    const r = await props.wallets.archive(w.id);
    if (!r.ok) return void setError(r.error);
    setDirty(false);
    notifyDataChanged();
    snackbar.show({ message: 'Đã lưu trữ ví' });
    router.back();
  };
  const restore = async () => {
    if (!w) return;
    const r = await props.wallets.restore(w.id);
    if (!r.ok) return void setError(r.error);
    notifyDataChanged();
    snackbar.show({ message: 'Đã khôi phục ví' });
    router.back();
  };

  return (
    <Screen
      footer={
        readOnly ? <Button testID="wallet-restore" label="Khôi phục" onPress={restore} /> : <Button testID="wallet-save" label={t('common.save')} onPress={save} disabled={busy} />
      }
    >
      {guard}
      {topMsg(error) ? <Text style={styles.top} testID="wallet-form-error">{topMsg(error)}</Text> : null}
      {readOnly ? <Text style={styles.note}>Ví đã lưu trữ. Hãy khôi phục ví trước khi sửa.</Text> : null}
      <TextField testID="wallet-name" label="Tên ví" value={name} onChangeText={touch(setName)} maxLength={40} counterFrom={0} editable={!readOnly} error={fieldMsg(error, 'name')} />
      <Text style={styles.label}>Loại ví</Text>
      <Segmented options={TYPES} value={type} onChange={touch(setType)} disabled={readOnly} testID="wallet-type" />
      {fieldMsg(error, 'type') ? <Text style={styles.err}>{fieldMsg(error, 'type')}</Text> : null}
      <MoneyInput testID="wallet-balance" label="Số dư ban đầu" value={balance} onChange={touch(setBalance)} error={fieldMsg(error, 'initialBalance')} />
      {!props.isNew ? <Text style={styles.note}>Đổi số này sẽ đổi số dư hiện tại tương ứng.</Text> : null}
      <ColorPicker label="Màu" value={color} onChange={touch(setColor)} disabled={readOnly} error={fieldMsg(error, 'color')} />
      {!readOnly && !props.isDefault ? (
        <View style={styles.switchRow}>
          <Text style={styles.label}>Đặt làm ví mặc định</Text>
          <Switch testID="wallet-default" value={asDefault} onValueChange={touch(setAsDefault)} />
        </View>
      ) : null}
      {!props.isNew && !readOnly && props.activeCount > 1 ? (
        <Button testID="wallet-archive" variant="danger" label="Lưu trữ ví" onPress={confirmArchive} />
      ) : null}
      <ConfirmDialog
        visible={archiveBal !== null}
        title="Lưu trữ ví?"
        body={`Ví này còn số dư ${formatVnd(archiveBal ?? 0)}. Sau khi lưu trữ, số dư không còn tính vào tổng.`}
        confirmLabel="Lưu trữ"
        cancelLabel={t('common.cancel')}
        destructive
        onCancel={() => setArchiveBal(null)}
        onConfirm={doArchive}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 14, color: colors.muted, marginBottom: 6 },
  note: { fontSize: 13, color: colors.muted, marginBottom: 12 },
  err: { color: colors.danger, fontSize: 13, marginBottom: 8 },
  top: { color: colors.danger, backgroundColor: '#FDECEA', padding: 12, borderRadius: 8, marginBottom: 12, fontSize: 14 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, minHeight: 48 },
});

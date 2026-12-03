import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { t } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { AppError, WalletType } from '@/core/types';
import { DEFAULT_WALLET_COLOR } from '@/core/wallet';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { colors } from '@/shared/theme';
import {
  Async, Banner, Button, Card, ColorPicker, ConfirmDialog, MoneyInput, Screen, Segmented, TextField, useDiscardGuard, useSnackbar,
} from '@/shared/ui';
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
  return <Text style={{ padding: 16, color: colors.muted }}>{t('error.WALLET_NOT_FOUND')}</Text>;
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
  const id = useRef(w?.id ?? props.newId()).current;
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
        readOnly ? (
          <Button testID="wallet-restore" label="Khôi phục ví" onPress={restore} />
        ) : (
          <Button testID="wallet-save" label={t('common.save')} onPress={save} disabled={busy} />
        )
      }
    >
      {guard}
      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} testID="wallet-form-error" /> : null}
      {readOnly ? <Banner tone="warning" text="Ví đã lưu trữ. Hãy khôi phục ví trước khi chỉnh sửa thông tin." /> : null}

      <Card>
        <TextField testID="wallet-name" label="Tên ví" value={name} onChangeText={touch(setName)} maxLength={40} counterFrom={25} editable={!readOnly} error={fieldMsg(error, 'name')} />
        <Text style={styles.label}>Loại ví</Text>
        <Segmented options={TYPES} value={type} onChange={touch(setType)} disabled={readOnly} testID="wallet-type" />
        {fieldMsg(error, 'type') ? <Text style={styles.err}>{fieldMsg(error, 'type')}</Text> : null}

        <MoneyInput testID="wallet-balance" label="Số dư ban đầu" value={balance} onChange={touch(setBalance)} error={fieldMsg(error, 'initialBalance')} />
        {!props.isNew ? <Text style={styles.note}>Thay đổi số dư ban đầu sẽ cập nhật số dư hiện tại tương ứng.</Text> : null}

        <ColorPicker label="Màu nhận diện" value={color} onChange={touch(setColor)} disabled={readOnly} error={fieldMsg(error, 'color')} />

        {!readOnly && !props.isDefault ? (
          <View style={styles.switchRow}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.switchTitle}>Đặt làm ví mặc định</Text>
              <Text style={styles.switchSub}>Tự động chọn sẵn khi ghi giao dịch mới</Text>
            </View>
            <Switch
              testID="wallet-default"
              value={asDefault}
              trackColor={{ false: colors.surfaceContainerHigh, true: colors.onPrimaryContainer }}
              thumbColor={asDefault ? colors.primary : colors.surface}
              onValueChange={touch(setAsDefault)}
            />
          </View>
        ) : null}
      </Card>

      {!props.isNew && !readOnly && props.activeCount > 1 ? (
        <Button testID="wallet-archive" variant="danger" label="Lưu trữ ví này" onPress={confirmArchive} />
      ) : null}

      <ConfirmDialog
        visible={archiveBal !== null}
        title="Lưu trữ ví?"
        body={`Ví này còn số dư ${formatVnd(archiveBal ?? 0)}. Sau khi lưu trữ, số dư không còn tính vào tổng tài sản.`}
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
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 6 },
  note: { fontSize: 12, color: colors.muted, marginTop: -6, marginBottom: 14 },
  err: { color: colors.danger, fontSize: 12, fontWeight: '500', marginBottom: 8 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.surfaceContainerHighest,
    minHeight: 52,
  },
  switchTitle: { fontSize: 15, fontWeight: '600', color: colors.onSurface },
  switchSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
});

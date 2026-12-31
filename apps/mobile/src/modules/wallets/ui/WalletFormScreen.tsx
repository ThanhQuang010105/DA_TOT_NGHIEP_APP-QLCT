import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { t, tf } from '@/core/i18n/vi';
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
  { value: 'cash', label: t('wallet.type.cash') },
  { value: 'bank', label: t('wallet.type.bank') },
  { value: 'e_wallet', label: t('wallet.type.e_wallet') },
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
    <Async state={state} onRetry={reload} errorMessage={t('wallet.loadError')}>
      {(d) =>
        !isNew && !d.wallet ? (
          <Missing />
        ) : (
          <Form key={props.id} {...props} isNew={isNew} wallet={d.wallet} isDefault={d.isDefault} activeCount={d.activeCount} />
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
  const [id] = useState(() => w?.id ?? props.newId());
  const savedWallet = useRef(w);
  const operation = useRef(false);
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
    if (operation.current || readOnly) return;
    operation.current = true;
    setBusy(true);
    setError(null);
    try {
      const input = { name, type, initialBalance: balance, color };
      const saved = savedWallet.current;
      const r = saved ? await props.wallets.update(saved.id, input) : await props.wallets.create({ id, ...input });
      if (!r.ok) return void setError(r.error);
      savedWallet.current = r.value;
      notifyDataChanged();
      if (asDefault && !props.isDefault) {
        // Ví đã lưu thành công vẫn cần làm mới và cho phép thử lại khi bước đặt mặc định lỗi.
        try {
          const result = await props.wallets.setDefault(r.value.id);
          if (!result.ok) return void setError(result.error);
          notifyDataChanged();
        } catch {
          return void setError({ code: 'SAVE_ERROR', message: t('wallet.defaultError') });
        }
      }
      setDirty(false);
      snackbar.show({ message: t(props.isNew ? 'wallet.created' : 'wallet.updated') });
      router.back();
    } catch {
      setError({ code: 'SAVE_ERROR', message: t('wallet.saveError') });
    } finally {
      operation.current = false;
      setBusy(false);
    }
  };

  const [canDelete, setCanDelete] = useState<boolean | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  useEffect(() => {
    let alive = true;
    if (w) {
      props.wallets.canDelete(w.id).then((v) => alive && setCanDelete(v)).catch(() => alive && setCanDelete(false));
    }
    return () => {
      alive = false;
    };
  }, [w?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const doDelete = async () => {
    if (!w || operation.current) return;
    operation.current = true;
    setBusy(true);
    setError(null);
    setConfirmDelete(false);
    try {
      const r = await props.wallets.remove(w.id);
      if (!r.ok) return void setError(r.error);
      setDirty(false);
      snackbar.show({ message: t('wallet.deleted') });
      // Về thẳng danh sách ví: màn chi tiết của ví vừa xóa không còn dữ liệu.
      router.dismissTo('/wallets');
      notifyDataChanged();
    } catch {
      setError({ code: 'SAVE_ERROR', message: t('wallet.actionError') });
    } finally {
      operation.current = false;
      setBusy(false);
    }
  };

  const confirmArchive = async () => {
    if (!w || operation.current) return;
    operation.current = true;
    setBusy(true);
    setError(null);
    try {
      setArchiveBal(await props.loadBalance(w.id));
    } catch {
      setError({ code: 'LOAD_ERROR', message: t('wallet.balanceLoadError') });
    } finally {
      operation.current = false;
      setBusy(false);
    }
  };
  const doArchive = async () => {
    if (!w || operation.current) return;
    operation.current = true;
    setBusy(true);
    setError(null);
    setArchiveBal(null);
    try {
      const r = await props.wallets.archive(w.id);
      if (!r.ok) return void setError(r.error);
      setDirty(false);
      notifyDataChanged();
      snackbar.show({ message: t('wallet.archived') });
      router.back();
    } catch {
      notifyDataChanged();
      setError({ code: 'SAVE_ERROR', message: t('wallet.actionError') });
    } finally {
      operation.current = false;
      setBusy(false);
    }
  };
  const restore = async () => {
    if (!w || operation.current) return;
    operation.current = true;
    setBusy(true);
    setError(null);
    try {
      const r = await props.wallets.restore(w.id);
      if (!r.ok) return void setError(r.error);
      notifyDataChanged();
      snackbar.show({ message: t('wallet.restored') });
      router.back();
    } catch {
      setError({ code: 'SAVE_ERROR', message: t('wallet.actionError') });
    } finally {
      operation.current = false;
      setBusy(false);
    }
  };

  return (
    <Screen
      footer={
        readOnly ? (
          <Button testID="wallet-restore" label={t('wallet.restore')} onPress={restore} disabled={busy} />
        ) : (
          <Button testID="wallet-save" label={t('common.save')} onPress={save} disabled={busy} />
        )
      }
    >
      {guard}
      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} testID="wallet-form-error" /> : null}
      {readOnly ? <Banner tone="warning" text={t('wallet.readOnly')} /> : null}

      <Card>
        <TextField testID="wallet-name" label={t('wallet.name')} value={name} onChangeText={touch(setName)} maxLength={40} counterFrom={25} editable={!readOnly && !busy} error={fieldMsg(error, 'name')} />
        <Text style={styles.label}>{t('wallet.type')}</Text>
        <Segmented options={TYPES} value={type} onChange={touch(setType)} disabled={readOnly || busy} testID="wallet-type" />
        {fieldMsg(error, 'type') ? <Text style={styles.err}>{fieldMsg(error, 'type')}</Text> : null}

        <MoneyInput testID="wallet-balance" label={t('wallet.initialBalance')} value={balance} onChange={touch(setBalance)} editable={!readOnly && !busy} error={fieldMsg(error, 'initialBalance')} />
        {!props.isNew ? <Text style={styles.note}>{t('wallet.balanceChangeHint')}</Text> : null}

        <ColorPicker label={t('wallet.color')} value={color} onChange={touch(setColor)} disabled={readOnly || busy} error={fieldMsg(error, 'color')} />

        {!readOnly && !props.isDefault ? (
          <View style={styles.switchRow}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.switchTitle}>{t('wallet.setDefault')}</Text>
              <Text style={styles.switchSub}>{t('wallet.defaultHint')}</Text>
            </View>
            <Switch
              testID="wallet-default"
              value={asDefault}
              disabled={busy}
              trackColor={{ false: colors.surfaceContainerHigh, true: colors.onPrimaryContainer }}
              thumbColor={asDefault ? colors.primary : colors.surface}
              onValueChange={touch(setAsDefault)}
            />
          </View>
        ) : null}
      </Card>

      {!props.isNew && canDelete ? (
        <View style={styles.dangerBlock}>
          <Button testID="wallet-delete" variant="danger" label={t('wallet.delete')} onPress={() => setConfirmDelete(true)} disabled={busy} />
          <Text style={styles.dangerHint}>{t('wallet.deleteHint')}</Text>
        </View>
      ) : null}
      {!props.isNew && canDelete === false && !readOnly && props.activeCount > 1 ? (
        <View style={styles.dangerBlock}>
          <Button testID="wallet-archive" variant="danger" label={t('wallet.archive')} onPress={confirmArchive} disabled={busy} />
          <Text style={styles.dangerHint}>{t('wallet.archiveHint')}</Text>
        </View>
      ) : null}

      <ConfirmDialog
        visible={confirmDelete}
        title={t('wallet.deleteTitle')}
        body={tf('wallet.deleteBody', { name: w?.name ?? '' })}
        confirmLabel={t('wallet.deleteConfirm')}
        cancelLabel={t('common.cancel')}
        destructive
        onCancel={() => setConfirmDelete(false)}
        onConfirm={doDelete}
      />

      <ConfirmDialog
        visible={archiveBal !== null}
        title={t('wallet.archiveTitle')}
        body={tf('wallet.archiveBody', { amount: formatVnd(archiveBal ?? 0) })}
        confirmLabel={t('wallet.archiveConfirm')}
        cancelLabel={t('common.cancel')}
        destructive
        onCancel={() => setArchiveBal(null)}
        onConfirm={doArchive}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  dangerBlock: { gap: 6, marginTop: 4 },
  dangerHint: { fontSize: 12, color: colors.muted, textAlign: 'center' },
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

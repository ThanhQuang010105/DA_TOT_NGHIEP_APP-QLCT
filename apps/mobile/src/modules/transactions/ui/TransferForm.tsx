import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { AppError, IsoDate } from '@/core/types';
import { WalletPicker } from '@/modules/wallets/ui';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { Icon } from '@/shared/Icon';
import { colors } from '@/shared/theme';
import { Async, Banner, Button, Card, DateField, EmptyState, MoneyInput, Screen, TextField, useDiscardGuard, useSnackbar } from '@/shared/ui';
import { liveDateMessage } from '../logic/validateDraft';
import type { TransactionUi, TransferDetail } from '../types';
import type { RefData } from './refData';

type TransferReferences = Pick<RefData, 'wallets' | 'balances'>;

/** SCR-33 (chuyển ví) và SCR-34 (sửa chuyển ví khi có `pairId`). */
export function TransferForm(props: { ui: TransactionUi; pairId?: string; fromWalletId?: string }) {
  const { ui } = props;
  const router = useRouter();
  const { state, reload } = useLoad(async () => {
    const [wallets, summary, defaultFrom] = await Promise.all([
      ui.wallets.listAllWallets(),
      ui.balances.getWalletBalances({ includeArchived: true }),
      ui.wallets.getDefaultWalletId(),
    ]);
    const ref = { wallets, balances: Object.fromEntries(summary.items.map((i) => [i.walletId, i.balance])) };
    let detail: TransferDetail | null = null;
    if (props.pairId) {
      const r = await ui.transfers.get(props.pairId);
      detail = r.ok ? r.value : null;
    }
    return { ref, detail, defaultFrom };
  }, [props.pairId]);

  return (
    <Async state={state} onRetry={reload} errorMessage={t('common.loadError')} skeletonLines={7}>
      {({ ref, detail, defaultFrom }) => {
        if (props.pairId && !detail) {
          return <EmptyState message={t('error.TRANSFER_NOT_FOUND')} actionLabel={t('common.close')} onAction={() => router.back()} />;
        }
        const active = ref.wallets.filter((w) => !w.archivedAt);
        if (!detail && active.length < 2) {
          return <EmptyState icon="swap-horiz" message={t('transfer.needTwoWallets')} actionLabel={t('transfer.addWallet')} onAction={() => router.push('/wallets/edit/new')} />;
        }
        return <Form key={props.pairId ?? 'new'} ui={ui} pairId={props.pairId} detail={detail} ref_={ref} defaultFrom={props.fromWalletId ?? defaultFrom} />;
      }}
    </Async>
  );
}

function Form(props: { ui: TransactionUi; pairId?: string; detail: TransferDetail | null; ref_: TransferReferences; defaultFrom: string | null }) {
  const { ui, ref_, detail } = props;
  const router = useRouter();
  const snackbar = useSnackbar();
  const editing = !!props.pairId;
  const [id] = useState(() => props.pairId ?? ui.newId());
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
  const operation = useRef(false);
  const [pending, setPending] = useState<'save' | 'delete' | null>(null);
  const busy = pending !== null;
  const fromOptions = ref_.wallets.filter((w) => !w.archivedAt || w.id === detail?.fromWalletId);
  const toOptions = ref_.wallets.filter((w) => !w.archivedAt || w.id === detail?.toWalletId);
  const canSwap = active.some((w) => w.id === from) && active.some((w) => w.id === to);
  const [dirty, setDirty] = useState(false);
  const guard = useDiscardGuard(dirty && !busy);
  const touch = <T,>(set: (v: T) => void) => (v: T) => {
    if (operation.current) return;
    setDirty(true);
    set(v);
  };

  useEffect(() => {
    let alive = true;
    setWarn(null);
    if (!from || !amount || amount <= 0) return;
    ui.transfers
      .checkSourceBalance({ fromWalletId: from, amount, excludePairId: props.pairId })
      .then((r) => {
        if (!alive) return;
        if (r.ok && r.value.negative) {
          const name = ref_.wallets.find((w) => w.id === from)?.name ?? '';
          setWarn(tf('transfer.negativeWarning', { name, amount: formatVnd(r.value.balanceAfter) }));
        } else setWarn(null);
      })
      .catch(() => alive && setWarn(null));
    return () => {
      alive = false;
    };
  }, [from, amount, props.pairId, ui, ref_.wallets]);

  const swap = () => {
    if (operation.current || !canSwap) return;
    setError(null);
    setDirty(true);
    setFrom(to);
    setTo(from);
  };

  const save = async () => {
    if (operation.current) return;
    operation.current = true;
    setPending('save');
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
      snackbar.show({ message: editing ? t('transfer.updated') : tf('transfer.created', { amount: formatVnd(r.value.amount) }) });
      router.back();
    } catch {
      setError({ code: 'SAVE_ERROR', message: t('common.saveError') });
    } finally {
      operation.current = false;
      setPending(null);
    }
  };

  const remove = async () => {
    if (!detail || operation.current) return;
    operation.current = true;
    setPending('delete');
    setError(null);
    try {
      const r = await ui.transactions.remove(detail.outId);
      if (!r.ok) return void snackbar.show({ message: r.error.message });
      setDirty(false);
      notifyDataChanged();
      const ids = r.value.removedIds;
      router.back();
      snackbar.show({
        message: t('transfer.deleted'),
        actionLabel: t('common.undo'),
        onAction: async () => {
          try {
            const restored = await ui.transactions.restore(ids);
            if (restored.ok) notifyDataChanged();
            else snackbar.show({ message: restored.error.message });
          } catch {
            snackbar.show({ message: t('transfer.undoError') });
          }
        },
      });
    } catch {
      snackbar.show({ message: t('transfer.deleteError') });
    } finally {
      operation.current = false;
      setPending(null);
    }
  };

  return (
    <Screen footer={<Button testID="transfer-save" label={t(pending === 'save' ? 'transfer.saving' : 'common.save')} onPress={save} disabled={busy} />}>
      {guard}
      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} /> : null}

      <MoneyInput
        testID="transfer-amount"
        label={t('transfer.amount')}
        value={amount}
        onChange={touch(setAmount)}
        error={fieldMsg(error, 'amount')}
        hero={{ color: colors.transfer }}
      />

      {warn ? <Banner tone="warning" text={warn} testID="transfer-warning" /> : null}

      <Card>
        <Text style={styles.label}>{t('transfer.from')}</Text>
        <WalletPicker wallets={fromOptions} value={from} onChange={touch(setFrom)} balances={ref_.balances} testID="transfer-from" />
        {fieldMsg(error, 'fromWalletId') ? <Text style={styles.err}>{fieldMsg(error, 'fromWalletId')}</Text> : null}

        <View style={styles.swapRow}>
          <View style={styles.swapLine} />
          <Pressable testID="transfer-swap" accessibilityRole="button" accessibilityLabel={t('transfer.swap')} disabled={busy || !canSwap} accessibilityState={{ disabled: busy || !canSwap }} onPress={swap} style={[styles.swapBtn, (busy || !canSwap) && styles.swapDisabled]}>
            <Icon name="swap-vert" size={22} color={colors.transfer} />
          </Pressable>
          <View style={styles.swapLine} />
        </View>

        <Text style={styles.label}>{t('transfer.to')}</Text>
        <WalletPicker wallets={toOptions} value={to} onChange={touch(setTo)} balances={ref_.balances} testID="transfer-to" />
        {fieldMsg(error, 'toWalletId') ? <Text style={styles.err}>{fieldMsg(error, 'toWalletId')}</Text> : null}
      </Card>

      <Card>
        <DateField testID="transfer-date" label={t('transfer.date')} value={date} today={ui.today() as IsoDate} onChange={touch(setDate)} maxDate={ui.today() as IsoDate} error={fieldMsg(error, 'occurredOn') ?? liveDateMessage(date, ui.today() as IsoDate)} />
        <TextField testID="transfer-note" label={t('transfer.note')} placeholder={t('transfer.notePlaceholder')} value={note} onChangeText={touch(setNote)} maxLength={200} counterFrom={150} error={fieldMsg(error, 'note')} />
      </Card>

      {editing ? <Button testID="transfer-delete" variant="danger" label={t(pending === 'delete' ? 'transfer.deleting' : 'common.delete')} onPress={remove} disabled={busy} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 6 },
  err: { color: colors.danger, fontSize: 12, fontWeight: '500', marginTop: 4 },
  swapRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 10 },
  swapLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.surfaceContainerHigh },
  swapDisabled: { opacity: 0.5 },
  swapBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.tertiaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

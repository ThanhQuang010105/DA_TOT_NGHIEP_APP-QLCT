import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { t } from '@/core/i18n/vi';
import type { AppError, Frequency, RecurringMode } from '@/core/types';
import type { Category } from '@/modules/transactions';
import { CategoryPicker } from '@/modules/transactions/ui';
import type { Wallet } from '@/modules/wallets';
import { WalletPicker } from '@/modules/wallets/ui';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { colors } from '@/shared/theme';
import {
  Async, Banner, Button, Card, Chip, ConfirmDialog, DateField, EmptyState, MoneyInput, Screen, Segmented, TextField,
  useDiscardGuard, useSnackbar,
} from '@/shared/ui';
import type { RecurringRuleView } from '../types';
import type { RecurringUi } from './types';

/** SCR-61: thêm (không có `id`) hoặc sửa quy tắc định kỳ. */
export function RecurringFormScreen(props: { ui: RecurringUi; id?: string }) {
  const { ui } = props;
  const router = useRouter();
  const { state, reload } = useLoad(async () => {
    const view = props.id ? await ui.recurring.get(props.id) : null;
    const rule = view && view.ok ? view.value.rule : null;
    const rawWallets = await (ui.allWallets ? ui.allWallets() : ui.activeWallets());
    const wallets = rawWallets
      .filter((w) => !w.archivedAt || w.id === rule?.walletId)
      .map((w) => (w.archivedAt ? { ...w, name: `${w.name}${t('recurring.form.walletArchivedSuffix')}` } : w));
    const [exp, inc] = await Promise.all([ui.categoriesOf('expense'), ui.categoriesOf('income')]);
    return { view: view && view.ok ? view.value : null, missing: !!props.id && !(view && view.ok), wallets, exp, inc };
  }, [props.id]);

  return (
    <Async state={state} onRetry={reload} errorMessage={t('common.loadError')} skeletonLines={8}>
      {(d) =>
        d.missing ? (
          <EmptyState
            message={t('recurring.form.notFound')}
            actionLabel={t('common.close')}
            onAction={() => router.back()}
          />
        ) : (
          <RecurringForm ui={ui} view={d.view} wallets={d.wallets} exp={d.exp} inc={d.inc} />
        )
      }
    </Async>
  );
}

function RecurringForm(props: {
  ui: RecurringUi;
  view: RecurringRuleView | null;
  wallets: Wallet[];
  exp: Category[];
  inc: Category[];
}) {
  const { ui, view } = props;
  const router = useRouter();
  const snackbar = useSnackbar();
  const r = view?.rule;
  const id = useRef(r?.id ?? ui.newId()).current;
  const [kind, setKind] = useState<'expense' | 'income'>(r?.kind ?? 'expense');
  const [name, setName] = useState(r?.name ?? '');
  const [amount, setAmount] = useState<number | null>(r ? r.amount : null);
  const [walletId, setWalletId] = useState<string | null>(r?.walletId ?? props.wallets[0]?.id ?? null);
  const [categoryId, setCategoryId] = useState<string | null>(r?.categoryId ?? null);
  const [frequency, setFrequency] = useState<Frequency>(r?.frequency ?? 'monthly');
  const [startOn, setStartOn] = useState<string>(r?.startOn ?? ui.today());
  const [endOn, setEndOn] = useState<string | null>(r?.endOn ?? null);
  const [mode, setMode] = useState<RecurringMode>(r?.mode ?? 'remind');
  const [remind, setRemind] = useState(String(r?.remindDaysBefore ?? 1));
  const [note, setNote] = useState(r?.note ?? '');
  const [error, setError] = useState<AppError | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const guard = useDiscardGuard(dirty && !busy);
  const touch = <T,>(set: (v: T) => void) => (v: T) => {
    setDirty(true);
    set(v);
  };

  const wallets = props.wallets;
  const cats = (kind === 'expense' ? props.exp : props.inc).filter((c) => !c.archivedAt || c.id === r?.categoryId);

  const done = (msg: string) => {
    setDirty(false);
    notifyDataChanged();
    snackbar.show({ message: msg });
    router.back();
  };

  const save = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const remindDays = Number.parseInt(remind, 10);
      const common = {
        name,
        walletId,
        categoryId,
        amount,
        note: note === '' ? null : note,
        frequency,
        startOn,
        endOn,
        mode,
        remindDaysBefore: Number.isNaN(remindDays) ? -1 : remindDays,
      };
      const res = r ? await ui.recurring.update(r.id, common) : await ui.recurring.create({ id, kind, ...common });
      if (!res.ok) return void setError(res.error);

      const becameRemind = mode === 'remind' && (!r || r.mode !== 'remind');
      if (becameRemind) {
        await ui.onRemindRule?.().catch(() => {});
        await ui.recurring.refreshReminders().catch(() => {});
      }

      done(r ? t('recurring.form.saveEditSuccess') : t('recurring.form.saveCreateSuccess'));
    } catch {
      setError({ code: 'SAVE_ERROR', message: t('common.saveError') });
    } finally {
      setBusy(false);
    }
  };

  const togglePause = async () => {
    if (!r) return;
    const res = view!.status === 'paused' ? await ui.recurring.resume(r.id) : await ui.recurring.pause(r.id);
    if (!res.ok) return void setError(res.error);
    done(view!.status === 'paused' ? t('recurring.form.resumeSuccess') : t('recurring.form.pauseSuccess'));
  };

  const remove = async () => {
    setConfirmDel(false);
    if (!r) return;
    const res = await ui.recurring.remove(r.id);
    if (!res.ok) return void setError(res.error);
    done(t('recurring.form.deleteSuccess'));
  };

  return (
    <Screen footer={<Button testID="recurring-save" label={t('common.save')} onPress={save} disabled={busy} />}>
      {guard}
      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} /> : null}
      {view?.needsFix ? (
        <Banner tone="warning" text={t('recurring.form.needsFixBanner')} testID="recurring-needs-fix-banner" />
      ) : null}

      <Segmented
        options={[
          { value: 'expense', label: t('recurring.form.kindExpense') },
          { value: 'income', label: t('recurring.form.kindIncome') },
        ]}
        value={kind}
        onChange={(k) => {
          setDirty(true);
          setKind(k);
          setCategoryId(null);
        }}
        disabled={!!r}
        testID="recurring-kind"
      />

      <Card>
        <TextField
          testID="recurring-name"
          label={t('recurring.form.nameLabel')}
          placeholder={t('recurring.form.namePlaceholder')}
          value={name}
          onChangeText={touch(setName)}
          maxLength={40}
          counterFrom={25}
          error={fieldMsg(error, 'name')}
        />
        <MoneyInput
          testID="recurring-amount"
          label={t('recurring.form.amountLabel')}
          value={amount}
          onChange={touch(setAmount)}
          error={fieldMsg(error, 'amount')}
        />
        <Text style={styles.label}>{t('recurring.form.walletLabel')}</Text>
        <WalletPicker wallets={wallets} value={walletId} onChange={touch(setWalletId)} />
        {fieldMsg(error, 'walletId') ? <Text style={styles.err}>{fieldMsg(error, 'walletId')}</Text> : null}

        <View style={styles.divider} />

        <Text style={styles.label}>{t('recurring.form.categoryLabel')}</Text>
        <CategoryPicker categories={cats} value={categoryId} onChange={touch(setCategoryId)} />
        {fieldMsg(error, 'categoryId') ? <Text style={styles.err}>{fieldMsg(error, 'categoryId')}</Text> : null}
      </Card>

      <Card>
        <Text style={styles.label}>{t('recurring.form.frequencyLabel')}</Text>
        <Segmented
          options={[
            { value: 'weekly', label: t('recurring.form.freqWeekly') },
            { value: 'monthly', label: t('recurring.form.freqMonthly') },
            { value: 'yearly', label: t('recurring.form.freqYearly') },
          ]}
          value={frequency}
          onChange={touch(setFrequency)}
          testID="recurring-frequency"
        />
        {fieldMsg(error, 'frequency') ? <Text style={styles.err}>{fieldMsg(error, 'frequency')}</Text> : null}
        <DateField
          testID="recurring-start"
          label={t('recurring.form.startOnLabel')}
          value={startOn}
          today={ui.today()}
          onChange={touch(setStartOn)}
          quick={['today']}
          error={fieldMsg(error, 'startOn')}
        />
        <View style={styles.endRow}>
          <Text style={styles.label}>{t('recurring.form.endOnLabel')}</Text>
          <Chip
            testID="recurring-no-end"
            label={t('recurring.form.noEndChip')}
            selected={endOn === null}
            onPress={() => {
              setDirty(true);
              setEndOn(endOn === null ? ui.today() : null);
            }}
          />
        </View>
        {endOn !== null ? (
          <DateField
            testID="recurring-end"
            label=""
            value={endOn}
            today={ui.today()}
            onChange={touch((v: string) => setEndOn(v))}
            quick={[]}
            error={fieldMsg(error, 'endOn')}
          />
        ) : null}
      </Card>

      <Card>
        <Text style={styles.label}>{t('recurring.form.modeLabel')}</Text>
        <Segmented
          options={[
            { value: 'remind', label: t('recurring.form.modeRemind') },
            { value: 'auto', label: t('recurring.form.modeAuto') },
          ]}
          value={mode}
          onChange={touch(setMode)}
          testID="recurring-mode"
        />
        <Text style={styles.note}>
          {mode === 'remind' ? t('recurring.form.modeRemindHint') : t('recurring.form.modeAutoHint')}
        </Text>
        {mode === 'remind' ? (
          <TextField
            testID="recurring-remind"
            label={t('recurring.form.remindDaysLabel')}
            value={remind}
            onChangeText={touch(setRemind)}
            keyboardType="number-pad"
            maxLength={1}
            error={fieldMsg(error, 'remindDaysBefore')}
          />
        ) : null}
        <TextField
          testID="recurring-note"
          label={t('recurring.form.noteLabel')}
          value={note}
          onChangeText={touch(setNote)}
          maxLength={200}
          counterFrom={150}
          error={fieldMsg(error, 'note')}
        />
      </Card>

      {r ? (
        <View style={styles.bottomActions}>
          <Button
            testID="recurring-pause"
            variant="secondary"
            label={view!.status === 'paused' ? t('recurring.form.resumeButton') : t('recurring.form.pauseButton')}
            onPress={togglePause}
          />
          <Button testID="recurring-delete" variant="danger" label={t('common.delete')} onPress={() => setConfirmDel(true)} />
        </View>
      ) : null}

      <ConfirmDialog
        visible={confirmDel}
        title={t('recurring.form.deleteTitle')}
        body={t('recurring.form.deleteBody')}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        destructive
        onCancel={() => setConfirmDel(false)}
        onConfirm={remove}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 8 },
  note: { fontSize: 12, color: colors.muted, marginTop: -4, marginBottom: 12, lineHeight: 18 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.surfaceContainerHighest, marginVertical: 14 },
  endRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  err: { color: colors.danger, fontSize: 12, fontWeight: '500', marginTop: 4 },
  bottomActions: { gap: 10, marginTop: 4 },
});

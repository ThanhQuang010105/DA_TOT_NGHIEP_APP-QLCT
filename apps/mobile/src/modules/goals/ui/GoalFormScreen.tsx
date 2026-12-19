import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { addDays, isIsoDate } from '@/core/date';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { AppError, BudgetPeriod, IsoDate } from '@/core/types';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { colors } from '@/shared/theme';
import {
  Async,
  Banner,
  Button,
  Card,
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
import type { GoalProgress } from '../types';
import { goalPeriodWord, type GoalUi } from './types';

/** SCR-71: thêm (không có `id`) hoặc sửa mục tiêu. */
export function GoalFormScreen(props: { ui: GoalUi; id?: string }) {
  const { ui } = props;
  const router = useRouter();
  const { state, reload } = useLoad(async () => {
    if (!props.id) return { progress: null as GoalProgress | null, missing: false };
    const r = await ui.goals.get(props.id);
    return { progress: r.ok ? r.value : null, missing: !r.ok };
  }, [props.id]);

  return (
    <Async state={state} onRetry={reload} errorMessage={t('common.loadError')}>
      {(d) =>
        d.missing ? (
          <EmptyState message={t('goal.form.notFound')} actionLabel={t('common.close')} onAction={() => router.back()} />
        ) : (
          <GoalForm ui={ui} progress={d.progress} />
        )
      }
    </Async>
  );
}

function GoalForm(props: { ui: GoalUi; progress: GoalProgress | null }) {
  const { ui, progress } = props;
  const router = useRouter();
  const snackbar = useSnackbar();
  const g = progress?.goal;
  const archived = Boolean(g?.archivedAt);
  const id = useRef(g?.id ?? ui.newId()).current;
  const [name, setName] = useState(g?.name ?? '');
  const [target, setTarget] = useState<number | null>(g ? g.targetAmount : null);
  const [startOn, setStartOn] = useState<string>(g?.startOn ?? ui.today());
  const [deadlineOn, setDeadlineOn] = useState<string>(g?.deadlineOn ?? '');
  const [period, setPeriod] = useState<BudgetPeriod>(g?.period ?? 'month');
  const [error, setError] = useState<AppError | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const guard = useDiscardGuard(dirty && !busy);
  const touch = <T,>(set: (v: T) => void) => (v: T) => {
    setDirty(true);
    set(v);
  };

  let preview: string | null = null;
  if (target && target > 0 && isIsoDate(startOn) && isIsoDate(deadlineOn) && startOn < deadlineOn) {
    const p = ui.goals.previewRequired({
      targetAmount: target,
      startOn: startOn as IsoDate,
      deadlineOn: deadlineOn as IsoDate,
      period,
      saved: progress?.saved ?? 0,
    });
    if (p.requiredPerPeriod === 0) {
      preview = t('goal.required.achieved');
    } else if (p.periodsLeft === 0) {
      preview = tf('goal.required.now', { amount: formatVnd(p.requiredPerPeriod) });
    } else {
      preview = tf('goal.form.preview', {
        amount: formatVnd(p.requiredPerPeriod),
        period: goalPeriodWord(period),
        periods: p.periodsLeft,
      });
    }
  }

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
      const input = { name, targetAmount: target, startOn, deadlineOn, period };
      const r = g ? await ui.goals.update(g.id, input) : await ui.goals.create({ id, ...input });
      if (!r.ok) return void setError(r.error);
      done(t(g ? 'goal.form.saveSuccess.edit' : 'goal.form.saveSuccess.create'));
    } catch {
      setError({ code: 'SAVE_ERROR', message: t('goal.form.saveError') });
    } finally {
      setBusy(false);
    }
  };

  const archive = async () => {
    setConfirm(false);
    if (busy || !g) return;
    setBusy(true);
    setError(null);
    try {
      const r = await ui.goals.archive(g.id);
      if (!r.ok) return void setError(r.error);
      done(t('goal.form.archiveSuccess'));
    } catch {
      setError({ code: 'SAVE_ERROR', message: t('goal.form.saveError') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen footer={<Button testID="goal-save" label={t('common.save')} onPress={save} disabled={busy || archived} />}>
      {guard}
      {archived ? <Banner tone="warning" text={t('goal.form.archivedBanner')} /> : null}
      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} /> : null}

      <Card>
        <TextField
          testID="goal-name"
          label={t('goal.form.nameLabel')}
          placeholder={t('goal.form.namePlaceholder')}
          value={name}
          onChangeText={touch(setName)}
          editable={!archived}
          maxLength={40}
          counterFrom={25}
          error={fieldMsg(error, 'name')}
        />
        <MoneyInput
          testID="goal-target"
          label={t('goal.form.targetLabel')}
          value={target}
          editable={!archived}
          onChange={archived ? () => {} : touch(setTarget)}
          error={fieldMsg(error, 'targetAmount')}
        />
        <DateField
          testID="goal-start"
          label={t('goal.form.startLabel')}
          value={startOn}
          today={ui.today()}
          minDate={ui.today()}
          editable={!archived}
          onChange={archived ? () => {} : touch(setStartOn)}
          quick={archived ? [] : ['today']}
          error={fieldMsg(error, 'startOn')}
        />
        <DateField
          testID="goal-deadline"
          label={t('goal.form.deadlineLabel')}
          value={deadlineOn}
          today={ui.today()}
          minDate={addDays(ui.today(), 1)}
          editable={!archived}
          onChange={archived ? () => {} : touch(setDeadlineOn)}
          quick={[]}
          error={fieldMsg(error, 'deadlineOn')}
        />
        <Text style={styles.label}>{t('goal.form.periodLabel')}</Text>
        <Segmented
          options={[
            { value: 'month', label: t('goal.form.periodMonth') },
            { value: 'week', label: t('goal.form.periodWeek') },
          ]}
          value={period}
          onChange={touch(setPeriod)}
          disabled={archived}
          testID="goal-period"
        />
        {fieldMsg(error, 'period') ? <Text style={styles.err}>{fieldMsg(error, 'period')}</Text> : null}
        {preview ? <Banner tone="success" text={preview} testID="goal-preview" /> : null}
      </Card>

      {g && !g.archivedAt ? (
        <Button testID="goal-archive" variant="danger" label={t('goal.form.archiveAction')} onPress={() => setConfirm(true)} disabled={busy} />
      ) : null}
      <ConfirmDialog
        visible={confirm}
        title={t('goal.form.archiveTitle')}
        body={t('goal.form.archiveBody')}
        confirmLabel={t('goal.form.archiveConfirm')}
        cancelLabel={t('common.cancel')}
        destructive
        onCancel={() => setConfirm(false)}
        onConfirm={archive}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 8 },
  err: { color: colors.danger, fontSize: 12, fontWeight: '500', marginBottom: 6 },
});

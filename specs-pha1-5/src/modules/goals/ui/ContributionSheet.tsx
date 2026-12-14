import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { AppError } from '@/core/types';
import { fieldMsg, topMsg } from '@/shared/errors';
import { colors } from '@/shared/theme';
import { Banner, BottomSheet, Button, Chip, DateField, MoneyInput, TextField } from '@/shared/ui';
import type { GoalProgress } from '../types';
import type { GoalUi } from './types';

/** SCR-73: bảng trượt nạp / rút tiền mục tiêu, kèm chip gợi ý nhanh khi nạp. */
export function ContributionSheet(props: {
  ui: GoalUi;
  goal: GoalProgress;
  kind: 'deposit' | 'withdraw' | null;
  onClose: () => void;
  onDone: (after: GoalProgress, kind: 'deposit' | 'withdraw', amount: number) => void;
}) {
  const { ui, goal, kind } = props;
  const [amount, setAmount] = useState<number | null>(null);
  const [date, setDate] = useState<string>(ui.today());
  const [note, setNote] = useState('');
  const [error, setError] = useState<AppError | null>(null);
  const [busy, setBusy] = useState(false);
  const id = useRef(ui.newId());

  useEffect(() => {
    if (kind) {
      setAmount(null);
      setDate(ui.today());
      setNote('');
      setError(null);
      id.current = ui.newId();
    }
  }, [kind]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    if (busy || !kind) return;
    setBusy(true);
    setError(null);
    try {
      const r = await ui.goals.addContribution({
        id: id.current,
        goalId: goal.goal.id,
        kind,
        amount,
        contributedOn: date,
        note: note === '' ? null : note,
      });
      if (!r.ok) return void setError(r.error);
      props.onDone(r.value, kind, amount ?? 0);
    } catch {
      setError({ code: 'SAVE_ERROR', message: t('goal.sheet.saveError') });
    } finally {
      setBusy(false);
    }
  };

  const showQuickPeriod = kind === 'deposit' && goal.requiredPerPeriod > 0;
  const showQuickRemaining =
    kind === 'deposit' && goal.remaining > 0 && goal.remaining !== goal.requiredPerPeriod;

  return (
    <BottomSheet visible={kind !== null} onClose={props.onClose} locked={busy}>
      <Text style={styles.sheetTitle}>
        {tf(kind === 'deposit' ? 'goal.sheet.depositTitle' : 'goal.sheet.withdrawTitle', { name: goal.goal.name })}
      </Text>
      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} /> : null}
      <MoneyInput
        testID="contribution-amount"
        label={
          kind === 'withdraw'
            ? tf('goal.sheet.withdrawAmountLabel', { saved: formatVnd(goal.saved) })
            : t('goal.sheet.depositAmountLabel')
        }
        value={amount}
        onChange={setAmount}
        error={fieldMsg(error, 'amount')}
      />
      {showQuickPeriod || showQuickRemaining ? (
        <View style={styles.quickRow}>
          {showQuickPeriod ? (
            <Chip
              testID="contribution-quick-period"
              label={tf('goal.sheet.quickPeriod', { amount: formatVnd(goal.requiredPerPeriod) })}
              selected={amount === goal.requiredPerPeriod}
              onPress={() => setAmount(goal.requiredPerPeriod)}
            />
          ) : null}
          {showQuickRemaining ? (
            <Chip
              testID="contribution-quick-remaining"
              label={tf('goal.sheet.quickRemaining', { amount: formatVnd(goal.remaining) })}
              selected={amount === goal.remaining}
              onPress={() => setAmount(goal.remaining)}
            />
          ) : null}
        </View>
      ) : null}
      <DateField
        testID="contribution-date"
        label={t('goal.sheet.dateLabel')}
        value={date}
        today={ui.today()}
        onChange={setDate}
        error={fieldMsg(error, 'contributedOn')}
      />
      <TextField
        testID="contribution-note"
        label={t('goal.sheet.noteLabel')}
        value={note}
        onChangeText={setNote}
        maxLength={200}
        counterFrom={150}
        error={fieldMsg(error, 'note')}
      />
      <Button testID="contribution-save" label={t('common.save')} onPress={save} disabled={busy} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetTitle: { fontSize: 18, fontWeight: '700', color: colors.onSurface, marginBottom: 12 },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: -6, marginBottom: 12 },
});

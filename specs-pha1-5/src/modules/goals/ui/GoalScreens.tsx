import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatDate, isIsoDate } from '@/core/date';
import { t } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { AppError, BudgetPeriod, IsoDate } from '@/core/types';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { colors, sizes, type Tone } from '@/shared/theme';
import {
  Async, BottomSheet, Button, Card, ConfirmDialog, DateField, EmptyState, ListRow, MoneyInput, ProgressBar, Screen, SectionHeader, Segmented,
  TextField, useDiscardGuard, useSnackbar,
} from '@/shared/ui';
import type { GoalProgress, GoalService } from '../types';

export interface GoalUi {
  goals: GoalService;
  newId: () => string;
  today: () => IsoDate;
}

const PERIOD_WORD: Record<BudgetPeriod, string> = { month: 'tháng', week: 'tuần' };

const tone = (p: GoalProgress): Tone => (p.status === 'achieved' ? 'success' : p.status === 'overdue' ? 'danger' : 'primary');
const requiredText = (p: GoalProgress) => {
  if (p.status === 'achieved') return 'Đã đạt mục tiêu';
  if (p.status === 'overdue' && p.remaining > 0) return `Quá hạn, còn thiếu ${formatVnd(p.remaining)}`;
  if (p.periodsLeft === 0 && p.remaining > 0) return `Cần tích ${formatVnd(p.requiredPerPeriod)} ngay`;
  return `Cần tích ${formatVnd(p.requiredPerPeriod)}/${PERIOD_WORD[p.goal.period]}`;
};
const daysText = (p: GoalProgress) =>
  p.daysLeft > 0 ? `Còn ${p.daysLeft} ngày` : p.daysLeft === 0 ? 'Hạn hôm nay' : `Quá hạn ${-p.daysLeft} ngày`;

/** SCR-70. */
export function GoalListScreen(props: { ui: GoalUi }) {
  const router = useRouter();
  const [showArchived, setShowArchived] = useState(false);
  const { state, reload } = useLoad(() => props.ui.goals.list());
  return (
    <Screen footer={<Button testID="goal-add" label="+ Thêm mục tiêu" onPress={() => router.push('/goals/edit')} />}>
      <Async state={state} onRetry={reload} errorMessage="Không tải được mục tiêu." skeletonLines={4}>
        {(list) => {
          if (list.length === 0) {
            return <EmptyState icon="flag" message="Chưa có mục tiêu. Đặt một mục tiêu để biết mỗi tháng cần để dành bao nhiêu." actionLabel="Thêm mục tiêu" onAction={() => router.push('/goals/edit')} />;
          }
          const card = (p: GoalProgress) => (
            <Card key={p.goal.id} testID={`goal-card-${p.goal.id}`} onPress={() => router.push(`/goals/${p.goal.id}`)}>
              <View style={styles.rowTop}>
                <Text style={styles.name} numberOfLines={1}>{p.goal.name}</Text>
                {p.status === 'overdue' ? <Text style={[styles.badge, { color: colors.danger }]}>Quá hạn</Text> : null}
                {p.status === 'achieved' ? <Text style={[styles.badge, { color: colors.success }]}>Đã đạt</Text> : null}
              </View>
              <ProgressBar percent={p.percent} tone={tone(p)} label={`${formatVnd(p.saved)} / ${formatVnd(p.goal.targetAmount)} · ${p.percent}%`} />
              <Text style={styles.sub}>{requiredText(p)}</Text>
              {p.status !== 'achieved' ? <Text style={styles.sub}>{daysText(p)}</Text> : null}
            </Card>
          );
          const saving = list.filter((p) => p.status === 'active' || p.status === 'overdue');
          const achieved = list.filter((p) => p.status === 'achieved');
          const archived = list.filter((p) => p.status === 'archived');
          return (
            <View>
              {saving.length > 0 ? (<><SectionHeader title="Đang tích" />{saving.map(card)}</>) : null}
              {achieved.length > 0 ? (<><SectionHeader title="Đã đạt" />{achieved.map(card)}</>) : null}
              {archived.length > 0 ? (
                <>
                  <SectionHeader title={`Đã lưu trữ (${archived.length})`} actionLabel={showArchived ? 'Thu gọn' : 'Mở'} onAction={() => setShowArchived((v) => !v)} />
                  {showArchived ? archived.map(card) : null}
                </>
              ) : null}
            </View>
          );
        }}
      </Async>
    </Screen>
  );
}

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
          <EmptyState message="Mục tiêu không còn tồn tại." actionLabel={t('common.close')} onAction={() => router.back()} />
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

  // Xem trước "Cần tích …" khi số tiền và thời hạn hợp lệ (tính bằng hàm thuần, không ghi gì)
  let preview: string | null = null;
  if (target && target > 0 && isIsoDate(startOn) && isIsoDate(deadlineOn) && startOn < deadlineOn) {
    const p = ui.goals.previewRequired({ targetAmount: target, startOn: startOn as IsoDate, deadlineOn: deadlineOn as IsoDate, period, saved: progress?.saved ?? 0 });
    preview = `Cần tích ${formatVnd(p.requiredPerPeriod)}/${PERIOD_WORD[period]} trong ${p.periodsLeft} kỳ`;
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
      done(g ? 'Đã lưu thay đổi' : 'Đã thêm mục tiêu');
    } catch {
      setError({ code: 'SAVE_ERROR', message: 'Không lưu được mục tiêu. Vui lòng thử lại.' });
    } finally {
      setBusy(false);
    }
  };
  const archive = async () => {
    setConfirm(false);
    if (!g) return;
    const r = await ui.goals.archive(g.id);
    if (!r.ok) return void setError(r.error);
    done('Đã lưu trữ mục tiêu');
  };

  return (
    <Screen footer={<Button testID="goal-save" label={t('common.save')} onPress={save} disabled={busy} />}>
      {guard}
      {topMsg(error) ? <Text style={styles.top}>{topMsg(error)}</Text> : null}
      <TextField testID="goal-name" label="Tên mục tiêu" value={name} onChangeText={touch(setName)} maxLength={40} counterFrom={0} error={fieldMsg(error, 'name')} />
      <MoneyInput testID="goal-target" label="Số tiền mục tiêu" value={target} onChange={touch(setTarget)} error={fieldMsg(error, 'targetAmount')} />
      <DateField testID="goal-start" label="Ngày bắt đầu" value={startOn} today={ui.today()} onChange={touch(setStartOn)} quick={['today']} error={fieldMsg(error, 'startOn')} />
      <DateField testID="goal-deadline" label="Thời hạn" value={deadlineOn} today={ui.today()} onChange={touch(setDeadlineOn)} quick={[]} error={fieldMsg(error, 'deadlineOn')} />
      <Text style={styles.label}>Kỳ tích</Text>
      <Segmented options={[{ value: 'month', label: 'Tháng' }, { value: 'week', label: 'Tuần' }]} value={period} onChange={touch(setPeriod)} testID="goal-period" />
      {fieldMsg(error, 'period') ? <Text style={styles.err}>{fieldMsg(error, 'period')}</Text> : null}
      {preview ? <Text style={styles.preview} testID="goal-preview">{preview}</Text> : null}
      {g && !g.archivedAt ? <Button testID="goal-archive" variant="danger" label="Lưu trữ" onPress={() => setConfirm(true)} /> : null}
      <ConfirmDialog visible={confirm} title="Lưu trữ mục tiêu?" body="Mục tiêu sẽ chuyển sang mục Đã lưu trữ; bạn có thể khôi phục sau." confirmLabel="Lưu trữ" cancelLabel={t('common.cancel')} destructive onCancel={() => setConfirm(false)} onConfirm={archive} />
    </Screen>
  );
}

/** SCR-72 Chi tiết mục tiêu (kèm SCR-73 nạp/rút là bảng trượt). */
export function GoalDetailScreen(props: { ui: GoalUi; id: string }) {
  const { ui } = props;
  const router = useRouter();
  const snackbar = useSnackbar();
  const [sheet, setSheet] = useState<'deposit' | 'withdraw' | null>(null);
  const [delId, setDelId] = useState<string | null>(null);
  const { state, reload } = useLoad(async () => {
    const p = await ui.goals.get(props.id);
    if (!p.ok) return null;
    const c = await ui.goals.listContributions(props.id);
    return { p: p.value, contributions: c.ok ? c.value : [] };
  }, [props.id]);

  return (
    <Screen scroll>
      <Async state={state} onRetry={reload} errorMessage="Không tải được mục tiêu.">
        {(d) => {
          if (!d) return <EmptyState message="Mục tiêu không còn tồn tại." actionLabel={t('common.close')} onAction={() => router.back()} />;
          const { p, contributions } = d;
          const archived = p.status === 'archived';
          const celebrate = (before: GoalProgress, after: GoalProgress) => {
            if (before.status !== 'achieved' && after.status === 'achieved') snackbar.show({ message: `Chúc mừng! Bạn đã đạt mục tiêu ${after.goal.name}.` });
          };
          return (
            <View>
              <Card>
                <Text style={styles.title}>{p.goal.name}</Text>
                <ProgressBar percent={p.percent} tone={tone(p)} label={`${p.percent}%`} testID="goal-progress" />
                <Text style={styles.big}>{`Đã tích ${formatVnd(p.saved)}`}</Text>
                <Text style={styles.sub}>{`Còn thiếu ${formatVnd(p.remaining)} · Mục tiêu ${formatVnd(p.goal.targetAmount)}`}</Text>
                <Text style={styles.sub}>{requiredText(p)}</Text>
                <Text style={styles.sub}>{`Còn ${p.periodsLeft} ${PERIOD_WORD[p.goal.period]} · ${daysText(p)}`}</Text>
                <Text style={styles.sub}>{`Thời hạn ${formatDate(p.goal.deadlineOn)}`}</Text>
              </Card>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                {!archived ? <View style={{ flex: 1, minWidth: 100 }}><Button testID="goal-deposit" label="Nạp tiền" onPress={() => setSheet('deposit')} /></View> : null}
                {!archived ? <View style={{ flex: 1, minWidth: 100 }}><Button testID="goal-withdraw" variant="secondary" label="Rút tiền" onPress={() => setSheet('withdraw')} /></View> : null}
                <View style={{ flex: 1, minWidth: 100 }}><Button testID="goal-edit" variant="secondary" label={t('common.edit')} onPress={() => router.push(`/goals/edit?id=${p.goal.id}`)} /></View>
                {archived ? (
                  <View style={{ flex: 1, minWidth: 100 }}>
                    <Button testID="goal-restore" label="Khôi phục" onPress={async () => { const r = await ui.goals.restore(p.goal.id); if (r.ok) { notifyDataChanged(); snackbar.show({ message: 'Đã khôi phục mục tiêu' }); reload(); } }} />
                  </View>
                ) : null}
              </View>
              <SectionHeader title="Lịch sử" />
              {contributions.length === 0 ? (
                <Text style={styles.sub}>Chưa có lần nạp nào. Bấm Nạp tiền để bắt đầu.</Text>
              ) : (
                <View style={{ borderRadius: sizes.radius, overflow: 'hidden' }}>
                  {contributions.map((c) => (
                    <ListRow
                      key={c.id}
                      testID={`goal-contribution-${c.id}`}
                      title={`${c.kind === 'deposit' ? '+' : '-'}${formatVnd(c.amount)}`}
                      subtitle={`${formatDate(c.contributedOn)}${c.note ? ` · ${c.note}` : ''}`}
                      right={<Text style={[styles.del, { color: colors.danger }]} onPress={() => setDelId(c.id)}>Xóa</Text>}
                    />
                  ))}
                </View>
              )}
              <ContributionSheet
                ui={ui}
                goal={p}
                kind={sheet}
                onClose={() => setSheet(null)}
                onDone={(after, kind) => {
                  setSheet(null);
                  notifyDataChanged();
                  celebrate(p, after);
                  if (!(p.status !== 'achieved' && after.status === 'achieved')) snackbar.show({ message: kind === 'deposit' ? 'Đã nạp' : 'Đã rút' });
                  reload();
                }}
              />
              <ConfirmDialog
                visible={delId !== null}
                title="Xóa lần ghi?"
                body="Lần nạp/rút này sẽ bị xóa vĩnh viễn."
                confirmLabel={t('common.delete')}
                cancelLabel={t('common.cancel')}
                destructive
                onCancel={() => setDelId(null)}
                onConfirm={async () => {
                  const id = delId;
                  setDelId(null);
                  if (!id) return;
                  const r = await ui.goals.removeContribution(p.goal.id, id);
                  if (!r.ok) return void snackbar.show({ message: r.error.message });
                  notifyDataChanged();
                  snackbar.show({ message: 'Đã xóa lần ghi' });
                  reload();
                }}
              />
            </View>
          );
        }}
      </Async>
    </Screen>
  );
}

function ContributionSheet(props: {
  ui: GoalUi;
  goal: GoalProgress;
  kind: 'deposit' | 'withdraw' | null;
  onClose: () => void;
  onDone: (after: GoalProgress, kind: 'deposit' | 'withdraw') => void;
}) {
  const { ui, goal, kind } = props;
  const [amount, setAmount] = useState<number | null>(null);
  const [date, setDate] = useState<string>(ui.today());
  const [note, setNote] = useState('');
  const [error, setError] = useState<AppError | null>(null);
  const [busy, setBusy] = useState(false);
  const id = useRef(ui.newId());
  React.useEffect(() => {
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
      const r = await ui.goals.addContribution({ id: id.current, goalId: goal.goal.id, kind, amount, contributedOn: date, note: note === '' ? null : note });
      if (!r.ok) return void setError(r.error);
      props.onDone(r.value, kind);
    } catch {
      setError({ code: 'SAVE_ERROR', message: 'Không lưu được. Vui lòng thử lại.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <BottomSheet visible={kind !== null} onClose={props.onClose} locked={busy}>
      <Text style={styles.title}>{kind === 'deposit' ? `Nạp tiền vào ${goal.goal.name}` : `Rút tiền khỏi ${goal.goal.name}`}</Text>
      {topMsg(error) ? <Text style={styles.err}>{topMsg(error)}</Text> : null}
      <MoneyInput testID="contribution-amount" label={kind === 'withdraw' ? `Số tiền (tối đa ${formatVnd(goal.saved)})` : 'Số tiền'} value={amount} onChange={setAmount} error={fieldMsg(error, 'amount')} />
      <DateField testID="contribution-date" label="Ngày" value={date} today={ui.today()} onChange={setDate} error={fieldMsg(error, 'contributedOn')} />
      <TextField testID="contribution-note" label="Ghi chú" value={note} onChangeText={setNote} maxLength={200} counterFrom={150} error={fieldMsg(error, 'note')} />
      <Button testID="contribution-save" label={t('common.save')} onPress={save} disabled={busy} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 },
  name: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.onSurface },
  badge: { fontSize: 12, fontWeight: '700' },
  sub: { fontSize: 13, color: colors.muted, marginTop: 4 },
  title: { fontSize: sizes.title, fontWeight: '700', color: colors.onSurface, marginBottom: 8 },
  big: { fontSize: 18, fontWeight: '700', color: colors.onSurface, marginTop: 8 },
  label: { fontSize: sizes.body, color: colors.muted, marginBottom: 6 },
  preview: { backgroundColor: '#E8F1FB', color: colors.primary, padding: 12, borderRadius: 8, marginVertical: 12, fontSize: 14 },
  del: { fontSize: 14, fontWeight: '700', padding: 12 },
  err: { color: colors.danger, fontSize: 13, marginBottom: 6 },
  top: { color: colors.danger, backgroundColor: '#FDECEA', padding: 12, borderRadius: 8, marginBottom: 12, fontSize: 14 },
});

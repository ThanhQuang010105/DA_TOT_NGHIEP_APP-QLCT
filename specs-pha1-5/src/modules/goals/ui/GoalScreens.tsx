import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDate, isIsoDate } from '@/core/date';
import { t } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { AppError, BudgetPeriod, IsoDate } from '@/core/types';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { colors, shadow, sizes, tabular, type Tone } from '@/shared/theme';
import {
  Async, Banner, BottomSheet, Button, Card, ConfirmDialog, DateField, EmptyState, IconBadge, ListRow, MoneyInput, ProgressBar, Screen, SectionHeader, Segmented,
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
  if (p.status === 'achieved') return 'Đã hoàn thành mục tiêu';
  if (p.status === 'overdue' && p.remaining > 0) return `Quá hạn · còn thiếu ${formatVnd(p.remaining)}`;
  if (p.periodsLeft === 0 && p.remaining > 0) return `Cần tích ${formatVnd(p.requiredPerPeriod)} ngay`;
  return `Cần để dành ${formatVnd(p.requiredPerPeriod)}/${PERIOD_WORD[p.goal.period]}`;
};
const daysText = (p: GoalProgress) =>
  p.daysLeft > 0 ? `Còn ${p.daysLeft} ngày` : p.daysLeft === 0 ? 'Hạn hôm nay' : `Quá hạn ${-p.daysLeft} ngày`;

/** SCR-70: danh sách mục tiêu tiết kiệm. */
export function GoalListScreen(props: { ui: GoalUi }) {
  const router = useRouter();
  const [showArchived, setShowArchived] = useState(false);
  const { state, reload } = useLoad(() => props.ui.goals.list());
  return (
    <Screen footer={<Button testID="goal-add" label="+ Thêm mục tiêu" onPress={() => router.push('/goals/edit')} />}>
      <Async state={state} onRetry={reload} errorMessage="Không tải được mục tiêu." skeletonLines={4}>
        {(list) => {
          if (list.length === 0) {
            return (
              <EmptyState
                icon="flag"
                message="Chưa có mục tiêu tiết kiệm. Đặt mục tiêu để biết mỗi tháng cần để dành bao nhiêu."
                actionLabel="Thêm mục tiêu"
                onAction={() => router.push('/goals/edit')}
              />
            );
          }
          const card = (p: GoalProgress) => (
            <Card key={p.goal.id} testID={`goal-card-${p.goal.id}`} onPress={() => router.push(`/goals/${p.goal.id}`)}>
              <View style={styles.rowTop}>
                <IconBadge
                  icon={p.status === 'achieved' ? 'emoji-events' : 'savings'}
                  color={p.status === 'overdue' ? colors.danger : p.status === 'achieved' ? colors.success : colors.primary}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name} numberOfLines={1}>{p.goal.name}</Text>
                  <Text style={styles.sub}>{requiredText(p)}</Text>
                </View>
                {p.status === 'overdue' ? (
                  <View style={[styles.pill, { backgroundColor: colors.errorContainer }]}>
                    <Text style={[styles.pillText, { color: colors.onErrorContainer }]}>Quá hạn</Text>
                  </View>
                ) : p.status === 'achieved' ? (
                  <View style={[styles.pill, { backgroundColor: colors.secondaryContainer }]}>
                    <Text style={[styles.pillText, { color: colors.primaryStrong }]}>Đã đạt</Text>
                  </View>
                ) : (
                  <Text style={styles.pctBadge}>{`${p.percent}%`}</Text>
                )}
              </View>
              <ProgressBar percent={p.percent} tone={tone(p)} />
              <View style={styles.metaBottom}>
                <Text style={styles.sub}>{`${formatVnd(p.saved)} / ${formatVnd(p.goal.targetAmount)}`}</Text>
                {p.status !== 'achieved' ? <Text style={styles.sub}>{daysText(p)}</Text> : null}
              </View>
            </Card>
          );
          const saving = list.filter((p) => p.status === 'active' || p.status === 'overdue');
          const achieved = list.filter((p) => p.status === 'achieved');
          const archived = list.filter((p) => p.status === 'archived');
          return (
            <View>
              {saving.length > 0 ? (<><SectionHeader title="Đang tích lũy" />{saving.map(card)}</>) : null}
              {achieved.length > 0 ? (<><SectionHeader title="Đã hoàn thành" />{achieved.map(card)}</>) : null}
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

  let preview: string | null = null;
  if (target && target > 0 && isIsoDate(startOn) && isIsoDate(deadlineOn) && startOn < deadlineOn) {
    const p = ui.goals.previewRequired({
      targetAmount: target,
      startOn: startOn as IsoDate,
      deadlineOn: deadlineOn as IsoDate,
      period,
      saved: progress?.saved ?? 0,
    });
    preview = `Gợi ý: Cần để dành ${formatVnd(p.requiredPerPeriod)}/${PERIOD_WORD[period]} trong ${p.periodsLeft} kỳ tới`;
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
      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} /> : null}

      <Card>
        <TextField testID="goal-name" label="Tên mục tiêu" placeholder="Ví dụ: Quỹ dự phòng, Mua laptop..." value={name} onChangeText={touch(setName)} maxLength={40} counterFrom={25} error={fieldMsg(error, 'name')} />
        <MoneyInput testID="goal-target" label="Số tiền mục tiêu" value={target} onChange={touch(setTarget)} error={fieldMsg(error, 'targetAmount')} />
        <DateField testID="goal-start" label="Ngày bắt đầu" value={startOn} today={ui.today()} onChange={touch(setStartOn)} quick={['today']} error={fieldMsg(error, 'startOn')} />
        <DateField testID="goal-deadline" label="Thời hạn hoàn thành" value={deadlineOn} today={ui.today()} onChange={touch(setDeadlineOn)} quick={[]} error={fieldMsg(error, 'deadlineOn')} />
        <Text style={styles.label}>Kỳ tính tích lũy</Text>
        <Segmented options={[{ value: 'month', label: 'Theo tháng' }, { value: 'week', label: 'Theo tuần' }]} value={period} onChange={touch(setPeriod)} testID="goal-period" />
        {fieldMsg(error, 'period') ? <Text style={styles.err}>{fieldMsg(error, 'period')}</Text> : null}
        {preview ? <Banner tone="success" text={preview} testID="goal-preview" /> : null}
      </Card>

      {g && !g.archivedAt ? <Button testID="goal-archive" variant="danger" label="Lưu trữ mục tiêu" onPress={() => setConfirm(true)} /> : null}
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
            if (before.status !== 'achieved' && after.status === 'achieved') {
              snackbar.show({ message: `Chúc mừng! Bạn đã đạt mục tiêu ${after.goal.name}.` });
            }
          };
          return (
            <View>
              <View style={styles.heroCard}>
                <Text style={styles.heroTitle}>{p.goal.name}</Text>
                <Text style={styles.heroSaved} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                  {formatVnd(p.saved)}
                </Text>
                <Text style={styles.heroTarget}>{`trên mục tiêu ${formatVnd(p.goal.targetAmount)} (${p.percent}%)`}</Text>
                <View style={{ marginVertical: 12 }}>
                  <ProgressBar percent={p.percent} tone={tone(p)} testID="goal-progress" />
                </View>
                <Text style={styles.heroMeta}>{`${requiredText(p)} · ${daysText(p)} (hạn ${formatDate(p.goal.deadlineOn)})`}</Text>
              </View>

              <View style={styles.actionRow}>
                {!archived ? (
                  <View style={{ flex: 1, minWidth: 100 }}>
                    <Button testID="goal-deposit" label="+ Nạp tiền" onPress={() => setSheet('deposit')} />
                  </View>
                ) : null}
                {!archived ? (
                  <View style={{ flex: 1, minWidth: 100 }}>
                    <Button testID="goal-withdraw" variant="secondary" label="Rút tiền" onPress={() => setSheet('withdraw')} />
                  </View>
                ) : null}
                <View style={{ flex: 0.8, minWidth: 84 }}>
                  <Button testID="goal-edit" variant="secondary" label={t('common.edit')} onPress={() => router.push(`/goals/edit?id=${p.goal.id}`)} />
                </View>
                {archived ? (
                  <View style={{ flex: 1, minWidth: 100 }}>
                    <Button
                      testID="goal-restore"
                      label="Khôi phục"
                      onPress={async () => {
                        const r = await ui.goals.restore(p.goal.id);
                        if (r.ok) {
                          notifyDataChanged();
                          snackbar.show({ message: 'Đã khôi phục mục tiêu' });
                          reload();
                        }
                      }}
                    />
                  </View>
                ) : null}
              </View>

              <SectionHeader title="Lịch sử nạp & rút" />
              {contributions.length === 0 ? (
                <Card>
                  <Text style={[styles.sub, { textAlign: 'center', paddingVertical: 12 }]}>Chưa có lần nạp nào. Bấm + Nạp tiền để bắt đầu tích lũy.</Text>
                </Card>
              ) : (
                <View style={styles.historyList}>
                  {contributions.map((c) => (
                    <ListRow
                      key={c.id}
                      testID={`goal-contribution-${c.id}`}
                      title={`${c.kind === 'deposit' ? '+' : '−'}${formatVnd(c.amount)}`}
                      subtitle={`${formatDate(c.contributedOn)}${c.note ? ` · ${c.note}` : ''}`}
                      left={<IconBadge icon={c.kind === 'deposit' ? 'south-west' : 'north-east'} color={c.kind === 'deposit' ? colors.income : colors.expense} size={38} />}
                      right={
                        <Pressable accessibilityRole="button" onPress={() => setDelId(c.id)} style={styles.delBtn}>
                          <Text style={styles.del}>Xóa</Text>
                        </Pressable>
                      }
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
                  if (!(p.status !== 'achieved' && after.status === 'achieved')) {
                    snackbar.show({ message: kind === 'deposit' ? 'Đã nạp tiền vào mục tiêu' : 'Đã rút tiền khỏi mục tiêu' });
                  }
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
      <Text style={styles.sheetTitle}>{kind === 'deposit' ? `Nạp vào ${goal.goal.name}` : `Rút khỏi ${goal.goal.name}`}</Text>
      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} /> : null}
      <MoneyInput testID="contribution-amount" label={kind === 'withdraw' ? `Số tiền rút (tối đa ${formatVnd(goal.saved)})` : 'Số tiền nạp'} value={amount} onChange={setAmount} error={fieldMsg(error, 'amount')} />
      <DateField testID="contribution-date" label="Ngày ghi nhận" value={date} today={ui.today()} onChange={setDate} error={fieldMsg(error, 'contributedOn')} />
      <TextField testID="contribution-note" label="Ghi chú (không bắt buộc)" value={note} onChangeText={setNote} maxLength={200} counterFrom={150} error={fieldMsg(error, 'note')} />
      <Button testID="contribution-save" label={t('common.save')} onPress={save} disabled={busy} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  name: { fontSize: 16, fontWeight: '700', color: colors.onSurface },
  sub: { fontSize: 12, color: colors.muted, marginTop: 2, ...tabular },
  pill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  pillText: { fontSize: 11, fontWeight: '700' },
  pctBadge: { fontSize: 14, fontWeight: '800', color: colors.primaryStrong, ...tabular },
  metaBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  heroTitle: { fontSize: 18, fontWeight: '700', color: colors.onSurface },
  heroSaved: { fontSize: 32, fontWeight: '800', color: colors.primaryStrong, marginTop: 8, ...tabular },
  heroTarget: { fontSize: 13, fontWeight: '500', color: colors.muted, marginTop: 2, ...tabular },
  heroMeta: { fontSize: 12, color: colors.muted, lineHeight: 18 },
  actionRow: { flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' },
  historyList: {
    borderRadius: sizes.radiusCard,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: colors.onSurface, marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 8 },
  delBtn: { minHeight: 36, paddingHorizontal: 10, justifyContent: 'center' },
  del: { fontSize: 13, fontWeight: '700', color: colors.danger },
  err: { color: colors.danger, fontSize: 12, fontWeight: '500', marginBottom: 6 },
});

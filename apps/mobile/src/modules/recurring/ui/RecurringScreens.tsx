import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatDate } from '@/core/date';
import { t } from '@/core/i18n/vi';
import { formatSignedVnd, formatVnd } from '@/core/money';
import { frequencyLabel } from '@/core/recurrence';
import type { AppError, Frequency, IsoDate, RecurringMode } from '@/core/types';
import type { Category } from '@/modules/transactions';
import { CategoryPicker } from '@/modules/transactions/ui';
import type { Wallet } from '@/modules/wallets';
import { WalletPicker } from '@/modules/wallets/ui';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { colors, tabular } from '@/shared/theme';
import {
  Async, Banner, BottomSheet, Button, Card, Chip, ConfirmDialog, DateField, EmptyState, IconBadge, MoneyInput, Screen, SectionHeader, Segmented, TextField,
  useDiscardGuard, useSnackbar,
} from '@/shared/ui';
import type { DueItem, RecurringRuleView, RecurringService } from '../types';

export interface RecurringUi {
  recurring: RecurringService;
  activeWallets: () => Promise<Wallet[]>;
  categoriesOf: (kind: 'expense' | 'income') => Promise<Category[]>;
  newId: () => string;
  today: () => IsoDate;
  onRemindRule?: () => Promise<void>;
}

const dueText = (d: DueItem) =>
  d.daysUntil > 0 ? `Còn ${d.daysUntil} ngày` : d.daysUntil === 0 ? 'Đến hạn hôm nay' : `Quá hạn ${-d.daysUntil} ngày`;

/** SCR-60 (kèm SCR-62 là bảng "Đến hạn"). */
export function RecurringListScreen(props: { ui: RecurringUi }) {
  const { ui } = props;
  const router = useRouter();
  const snackbar = useSnackbar();
  const [open, setOpen] = useState<DueItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [showPaused, setShowPaused] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const { state, reload } = useLoad(async () => ({ due: await ui.recurring.listDue(), views: await ui.recurring.list() }));

  const act = async (kind: 'paid' | 'skip', item: DueItem) => {
    if (busy) return;
    setBusy(true);
    setSheetError(null);
    try {
      const r = kind === 'paid' ? await ui.recurring.confirmPaid(item.ruleId) : await ui.recurring.skipOccurrence(item.ruleId);
      if (!r.ok) {
        setSheetError(r.error.code === 'RECURRING_NOT_FOUND' ? r.error.message : r.error.message || 'Không ghi được. Vui lòng thử lại.');
        if (r.error.code === 'RECURRING_NOT_FOUND') setOpen(null);
        return;
      }
      setOpen(null);
      notifyDataChanged();
      snackbar.show({ message: kind === 'paid' ? 'Đã ghi giao dịch' : 'Đã bỏ qua kỳ này' });
    } catch {
      setSheetError('Không ghi được. Vui lòng thử lại.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen footer={<Button testID="recurring-add" label="+ Thêm giao dịch định kỳ" onPress={() => router.push('/recurring/edit')} />}>
      <Async state={state} onRetry={reload} errorMessage="Không tải được giao dịch định kỳ." skeletonLines={4}>
        {({ due, views }) => {
          if (views.length === 0) {
            return (
              <EmptyState
                icon="event-repeat"
                message="Chưa có giao dịch định kỳ. Thêm hóa đơn hoặc khoản thu lặp lại để không bao giờ quên."
                actionLabel="Thêm quy tắc"
                onAction={() => router.push('/recurring/edit')}
              />
            );
          }
          const group = (s: RecurringRuleView['status']) => views.filter((v) => v.status === s);
          const row = (v: RecurringRuleView) => (
            <Card key={v.rule.id} testID={`recurring-card-${v.rule.id}`} onPress={() => router.push(`/recurring/edit?id=${v.rule.id}`)}>
              <View style={styles.rowTop}>
                <IconBadge icon={v.rule.mode === 'auto' ? 'autorenew' : 'notifications-active'} color={v.rule.kind === 'expense' ? colors.warning : colors.income} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name} numberOfLines={1}>{v.rule.name}</Text>
                  <Text style={styles.sub}>
                    {`${frequencyLabel(v.rule.frequency, v.rule.startOn)}${v.status !== 'finished' ? ` · Kỳ tới: ${formatDate(v.rule.nextDueOn)}` : ''}`}
                  </Text>
                </View>
                <Text style={[styles.amount, { color: v.rule.kind === 'expense' ? colors.expense : colors.income }]}>
                  {formatSignedVnd(v.rule.kind, v.rule.amount)}
                </Text>
              </View>
              <View style={styles.tags}>
                <View style={styles.modePill}>
                  <Text style={styles.modePillText}>{v.rule.mode === 'auto' ? 'Tự động ghi' : 'Nhắc thanh toán'}</Text>
                </View>
                {v.needsFix ? (
                  <View style={[styles.modePill, { backgroundColor: colors.errorContainer }]}>
                    <Text style={[styles.modePillText, { color: colors.onErrorContainer }]}>Cần cập nhật ví/danh mục</Text>
                  </View>
                ) : null}
              </View>
            </Card>
          );
          const active = group('active');
          return (
            <View>
              {due.length > 0 ? (
                <>
                  <SectionHeader title={`Đến hạn cần xử lý (${due.length})`} />
                  {due.map((d) => (
                    <Card key={d.ruleId} testID={`recurring-due-${d.ruleId}`} onPress={() => { setSheetError(null); setOpen(d); }}>
                      <View style={styles.rowTop}>
                        <IconBadge icon="receipt-long" color={d.daysUntil < 0 ? colors.danger : colors.warning} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.name} numberOfLines={1}>{d.name}</Text>
                          <Text style={[styles.sub, d.daysUntil < 0 && { color: colors.danger, fontWeight: '600' }]}>
                            {`${dueText(d)}${d.extraPending > 0 ? ` · +${d.extraPending} kỳ nữa` : ''}`}
                          </Text>
                        </View>
                        <Text style={[styles.amount, { color: d.kind === 'expense' ? colors.expense : colors.income }]}>
                          {formatSignedVnd(d.kind, d.amount)}
                        </Text>
                      </View>
                      <View style={styles.btnRow}>
                        <View style={{ flex: 1 }}>
                          <Button testID={`recurring-paid-${d.ruleId}`} label={d.kind === 'income' ? 'Đã nhận' : 'Đã trả'} onPress={() => void act('paid', d)} disabled={busy} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Button testID={`recurring-skip-${d.ruleId}`} variant="secondary" label="Bỏ qua" onPress={() => void act('skip', d)} disabled={busy} />
                        </View>
                      </View>
                    </Card>
                  ))}
                </>
              ) : null}
              {active.length > 0 ? (<><SectionHeader title="Đang hoạt động" />{active.map(row)}</>) : null}
              {group('paused').length > 0 ? (
                <>
                  <SectionHeader title={`Tạm dừng (${group('paused').length})`} actionLabel={showPaused ? 'Thu gọn' : 'Mở'} onAction={() => setShowPaused((x) => !x)} />
                  {showPaused ? group('paused').map(row) : null}
                </>
              ) : null}
              {group('finished').length > 0 ? (
                <>
                  <SectionHeader title={`Đã kết thúc (${group('finished').length})`} actionLabel={showDone ? 'Thu gọn' : 'Mở'} onAction={() => setShowDone((x) => !x)} />
                  {showDone ? group('finished').map(row) : null}
                </>
              ) : null}
            </View>
          );
        }}
      </Async>
      <BottomSheet visible={open !== null} onClose={() => setOpen(null)} locked={busy}>
        {open ? (
          <View testID="recurring-sheet">
            <Text style={styles.sheetTitle}>{open.name}</Text>
            <Text style={styles.sub}>{`${open.kind === 'expense' ? 'Khoản chi' : 'Khoản thu'} · ${formatVnd(open.amount)}`}</Text>
            <Text style={styles.sub}>{`Đến hạn ${formatDate(open.dueOn)}${open.extraPending > 0 ? ` · +${open.extraPending} kỳ nữa` : ''}`}</Text>
            {sheetError ? <View style={{ marginTop: 10 }}><Banner tone="danger" text={sheetError} /></View> : null}
            <View style={{ gap: 10, marginTop: 14 }}>
              <Button testID="recurring-sheet-paid" label={open.kind === 'income' ? 'Xác nhận Đã nhận' : 'Xác nhận Đã trả'} onPress={() => void act('paid', open)} disabled={busy} />
              <Button testID="recurring-sheet-skip" variant="secondary" label="Bỏ qua kỳ này" onPress={() => void act('skip', open)} disabled={busy} />
              <Button variant="secondary" label={t('common.close')} onPress={() => setOpen(null)} disabled={busy} />
            </View>
          </View>
        ) : null}
      </BottomSheet>
    </Screen>
  );
}

/** SCR-61: thêm (không có `id`) hoặc sửa quy tắc định kỳ. */
export function RecurringFormScreen(props: { ui: RecurringUi; id?: string }) {
  const { ui } = props;
  const router = useRouter();
  const { state, reload } = useLoad(async () => {
    const view = props.id ? await ui.recurring.get(props.id) : null;
    const wallets = await ui.activeWallets();
    const [exp, inc] = await Promise.all([ui.categoriesOf('expense'), ui.categoriesOf('income')]);
    return { view: view && view.ok ? view.value : null, missing: !!props.id && !(view && view.ok), wallets, exp, inc };
  }, [props.id]);
  return (
    <Async state={state} onRetry={reload} errorMessage={t('common.loadError')} skeletonLines={8}>
      {(d) =>
        d.missing ? (
          <EmptyState message="Giao dịch định kỳ không còn tồn tại." actionLabel={t('common.close')} onAction={() => router.back()} />
        ) : (
          <RecurringForm ui={ui} view={d.view} wallets={d.wallets} exp={d.exp} inc={d.inc} />
        )
      }
    </Async>
  );
}

function RecurringForm(props: { ui: RecurringUi; view: RecurringRuleView | null; wallets: Wallet[]; exp: Category[]; inc: Category[] }) {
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
      if (!r && mode === 'remind') await ui.onRemindRule?.().catch(() => {});
      done(r ? 'Đã lưu thay đổi' : 'Đã thêm giao dịch định kỳ');
    } catch {
      setError({ code: 'SAVE_ERROR', message: 'Không lưu được. Vui lòng thử lại.' });
    } finally {
      setBusy(false);
    }
  };
  const togglePause = async () => {
    if (!r) return;
    const res = view!.status === 'paused' ? await ui.recurring.resume(r.id) : await ui.recurring.pause(r.id);
    if (!res.ok) return void setError(res.error);
    done(view!.status === 'paused' ? 'Đã tiếp tục quy tắc' : 'Đã tạm dừng quy tắc');
  };
  const remove = async () => {
    setConfirmDel(false);
    if (!r) return;
    const res = await ui.recurring.remove(r.id);
    if (!res.ok) return void setError(res.error);
    done('Đã xóa quy tắc');
  };

  return (
    <Screen footer={<Button testID="recurring-save" label={t('common.save')} onPress={save} disabled={busy} />}>
      {guard}
      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} /> : null}

      <Segmented
        options={[
          { value: 'expense', label: 'Hóa đơn / Khoản chi' },
          { value: 'income', label: 'Khoản thu lặp lại' },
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
        <TextField testID="recurring-name" label="Tên quy tắc" placeholder="Ví dụ: Tiền nhà, Internet, Lương..." value={name} onChangeText={touch(setName)} maxLength={40} counterFrom={25} error={fieldMsg(error, 'name')} />
        <MoneyInput testID="recurring-amount" label="Số tiền mỗi kỳ" value={amount} onChange={touch(setAmount)} error={fieldMsg(error, 'amount')} />
        <Text style={styles.label}>Ví thanh toán</Text>
        <WalletPicker wallets={wallets} value={walletId} onChange={touch(setWalletId)} />
        {fieldMsg(error, 'walletId') ? <Text style={styles.err}>{fieldMsg(error, 'walletId')}</Text> : null}

        <View style={styles.divider} />

        <Text style={styles.label}>Danh mục</Text>
        <CategoryPicker categories={cats} value={categoryId} onChange={touch(setCategoryId)} />
        {fieldMsg(error, 'categoryId') ? <Text style={styles.err}>{fieldMsg(error, 'categoryId')}</Text> : null}
      </Card>

      <Card>
        <Text style={styles.label}>Tần suất lặp lại</Text>
        <Segmented
          options={[
            { value: 'weekly', label: 'Hàng tuần' },
            { value: 'monthly', label: 'Hàng tháng' },
            { value: 'yearly', label: 'Hàng năm' },
          ]}
          value={frequency}
          onChange={touch(setFrequency)}
          testID="recurring-frequency"
        />
        {fieldMsg(error, 'frequency') ? <Text style={styles.err}>{fieldMsg(error, 'frequency')}</Text> : null}
        <DateField testID="recurring-start" label="Ngày bắt đầu" value={startOn} today={ui.today()} onChange={touch(setStartOn)} quick={['today']} error={fieldMsg(error, 'startOn')} />
        <View style={styles.endRow}>
          <Text style={styles.label}>Ngày kết thúc</Text>
          <Chip
            testID="recurring-no-end"
            label="Không kết thúc"
            selected={endOn === null}
            onPress={() => {
              setDirty(true);
              setEndOn(endOn === null ? ui.today() : null);
            }}
          />
        </View>
        {endOn !== null ? <DateField testID="recurring-end" label="" value={endOn} today={ui.today()} onChange={touch((v: string) => setEndOn(v))} quick={[]} error={fieldMsg(error, 'endOn')} /> : null}
      </Card>

      <Card>
        <Text style={styles.label}>Chế độ xử lý</Text>
        <Segmented
          options={[
            { value: 'remind', label: 'Nhắc tôi xác nhận' },
            { value: 'auto', label: 'Tự động ghi sổ' },
          ]}
          value={mode}
          onChange={touch(setMode)}
          testID="recurring-mode"
        />
        <Text style={styles.note}>
          {mode === 'remind'
            ? 'Ứng dụng gửi thông báo nhắc trước và chờ bạn bấm Đã trả.'
            : 'Ứng dụng tự động ghi nhận giao dịch ngay khi đến ngày hạn.'}
        </Text>
        {mode === 'remind' ? (
          <TextField testID="recurring-remind" label="Nhắc trước hạn (0–7 ngày)" value={remind} onChangeText={touch(setRemind)} keyboardType="number-pad" maxLength={1} error={fieldMsg(error, 'remindDaysBefore')} />
        ) : null}
        <TextField testID="recurring-note" label="Ghi chú (không bắt buộc)" value={note} onChangeText={touch(setNote)} maxLength={200} counterFrom={150} error={fieldMsg(error, 'note')} />
      </Card>

      {r ? (
        <View style={{ gap: 10, marginTop: 4 }}>
          <Button testID="recurring-pause" variant="secondary" label={view!.status === 'paused' ? 'Tiếp tục quy tắc' : 'Tạm dừng quy tắc'} onPress={togglePause} />
          <Button testID="recurring-delete" variant="danger" label={t('common.delete')} onPress={() => setConfirmDel(true)} />
        </View>
      ) : null}
      <ConfirmDialog visible={confirmDel} title="Xóa giao dịch định kỳ?" body="Xóa giao dịch định kỳ này? Các giao dịch đã ghi vẫn được giữ." confirmLabel={t('common.delete')} cancelLabel={t('common.cancel')} destructive onCancel={() => setConfirmDel(false)} onConfirm={remove} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { fontSize: 15, fontWeight: '700', color: colors.onSurface },
  amount: { fontSize: 15, fontWeight: '700', ...tabular },
  sub: { fontSize: 12, color: colors.muted, marginTop: 2, ...tabular },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  modePill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.secondaryContainer },
  modePillText: { fontSize: 11, fontWeight: '700', color: colors.primaryStrong },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: colors.onSurface, marginBottom: 4 },
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 8 },
  note: { fontSize: 12, color: colors.muted, marginTop: -4, marginBottom: 12, lineHeight: 18 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.surfaceContainerHighest, marginVertical: 14 },
  endRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  err: { color: colors.danger, fontSize: 12, fontWeight: '500', marginTop: 4 },
});

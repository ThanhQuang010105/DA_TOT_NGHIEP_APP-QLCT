import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDayMonth, periodRange } from '@/core/date';
import { t } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { AppError, BudgetPeriod, IsoDate } from '@/core/types';
import type { Category } from '@/modules/transactions';
import { CategoryPicker } from '@/modules/transactions/ui';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { Icon } from '@/shared/Icon';
import { categoryIcon } from '@/shared/icons';
import { colors, tabular, type Tone } from '@/shared/theme';
import {
  Async, Banner, Button, Card, ConfirmDialog, EmptyState, IconBadge, MoneyInput, ProgressBar, Screen, SectionHeader, Segmented, TabHeader,
  useDiscardGuard, useSnackbar,
} from '@/shared/ui';
import type { BudgetService, BudgetStatus } from '../types';

/** Gói dịch vụ cấp cho `ui` của budgets (do app/ ghép). */
export interface BudgetUi {
  budgets: BudgetService;
  expenseCategories: () => Promise<Category[]>;
  spentThisPeriod: (categoryId: string, period: BudgetPeriod) => Promise<number>;
  newId: () => string;
  today: () => IsoDate;
  onFirstBudget?: () => Promise<void>;
}

const tone = (s: BudgetStatus): Tone => (s.level === 'over' ? 'danger' : s.level === 'warn' ? 'warning' : 'primary');

/** SCR-40: danh sách ngân sách thoáng đãng, nút `+ Thêm` gọn trên `TabHeader` thay cho thanh footer dính sát Tab Bar. */
export function BudgetListScreen(props: { ui: BudgetUi }) {
  const router = useRouter();
  const { state, reload } = useLoad(() => props.ui.budgets.list());
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <TabHeader
        title={t('nav.tab.budgets')}
        right={
          <Pressable
            testID="budget-add"
            accessibilityRole="button"
            onPress={() => router.push('/budgets/edit')}
            style={({ pressed }) => [styles.addPill, pressed && { opacity: 0.85 }]}
          >
            <Icon name="add" size={18} color={colors.onPrimary} />
            <Text style={styles.addPillText}>Thêm</Text>
          </Pressable>
        }
      />
      <Screen>
        <Async state={state} onRetry={reload} errorMessage="Không tải được ngân sách." skeletonLines={4}>
          {(list) => {
            if (list.length === 0) {
              return (
                <EmptyState
                  icon="account-balance-wallet"
                  message="Chưa có ngân sách. Đặt hạn mức theo danh mục để được cảnh báo sớm khi chi tiêu gần chạm ngưỡng."
                  actionLabel="Thêm ngân sách"
                  onAction={() => router.push('/budgets/edit')}
                />
              );
            }
            const group = (period: BudgetPeriod) => list.filter((s) => s.budget.period === period);
            const month = group('month');
            const week = group('week');
            const card = (s: BudgetStatus) => {
              const badge =
                s.level === 'over'
                  ? { text: 'Vượt hạn mức', bg: colors.errorContainer, fg: colors.onErrorContainer }
                  : s.level === 'warn'
                    ? { text: 'Sắp hết', bg: colors.warningContainer, fg: colors.onWarningContainer }
                    : { text: 'Trong tầm kiểm soát', bg: colors.secondaryContainer, fg: colors.onSecondaryContainer };
              return (
                <Card key={s.budget.id} testID={`budget-card-${s.budget.id}`} onPress={() => router.push(`/budgets/edit?id=${s.budget.id}`)}>
                  <View style={styles.head}>
                    <IconBadge icon={categoryIcon(s.category.icon)} color={s.category.color} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.name} numberOfLines={1}>
                        {s.category.name + (s.category.archived ? ' (đã lưu trữ)' : '')}
                      </Text>
                      <Text style={styles.subTop}>
                        {s.remaining >= 0 ? `Còn lại ${formatVnd(s.remaining)} · ${s.daysLeft} ngày cuối kỳ` : `Đã vượt ${formatVnd(-s.remaining)}`}
                      </Text>
                    </View>
                    <View style={[styles.statusPill, { backgroundColor: badge.bg }]}>
                      <Text style={[styles.statusText, { color: badge.fg }]}>{badge.text}</Text>
                    </View>
                  </View>
                  <ProgressBar percent={s.percent} tone={tone(s)} />
                  <View style={styles.footerMeta}>
                    <Text style={styles.spentText}>{`Đã chi ${formatVnd(s.spent)} / ${formatVnd(s.budget.limitAmount)}`}</Text>
                    <Text style={[styles.pctText, s.level === 'over' && { color: colors.danger }, s.level === 'warn' && { color: colors.warning }]}>
                      {`${s.percent}%`}
                    </Text>
                  </View>
                </Card>
              );
            };
            return (
              <View>
                {month.length > 0 ? (
                  <>
                    <SectionHeader title={`Ngân sách tháng (${Number(month[0].periodStart.slice(5, 7))}/${month[0].periodStart.slice(0, 4)})`} />
                    {month.map(card)}
                  </>
                ) : null}
                {week.length > 0 ? (
                  <>
                    <SectionHeader title={`Ngân sách tuần (${formatDayMonth(week[0].periodStart)} – ${formatDayMonth(week[0].periodEnd)})`} />
                    {week.map(card)}
                  </>
                ) : null}
              </View>
            );
          }}
        </Async>
      </Screen>
    </View>
  );
}

/** SCR-41: thêm (không có `id`) hoặc sửa hạn mức (có `id`). */
export function BudgetFormScreen(props: { ui: BudgetUi; id?: string }) {
  const { ui } = props;
  const router = useRouter();
  const { state, reload } = useLoad(async () => {
    const cats = await ui.expenseCategories();
    const status = props.id ? await ui.budgets.get(props.id) : null;
    const hasAny = (await ui.budgets.list()).length > 0;
    return { cats, status: status && status.ok ? status.value : null, missing: !!props.id && !(status && status.ok), hasAny };
  }, [props.id]);
  return (
    <Async state={state} onRetry={reload} errorMessage={t('common.loadError')}>
      {(d) =>
        d.missing ? (
          <EmptyState message="Ngân sách không còn tồn tại." actionLabel={t('common.close')} onAction={() => router.back()} />
        ) : (
          <BudgetForm ui={ui} cats={d.cats} status={d.status} hasAny={d.hasAny} />
        )
      }
    </Async>
  );
}

function BudgetForm(props: { ui: BudgetUi; cats: Category[]; status: BudgetStatus | null; hasAny: boolean }) {
  const { ui, status } = props;
  const router = useRouter();
  const snackbar = useSnackbar();
  const id = useRef(status?.budget.id ?? ui.newId()).current;
  const [categoryId, setCategoryId] = useState<string | null>(status?.budget.categoryId ?? null);
  const [period, setPeriod] = useState<BudgetPeriod>(status?.budget.period ?? 'month');
  const [limit, setLimit] = useState<number | null>(status ? status.budget.limitAmount : null);
  const [spent, setSpent] = useState<number | null>(null);
  const [error, setError] = useState<AppError | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const guard = useDiscardGuard(dirty && !busy);

  React.useEffect(() => {
    let alive = true;
    if (!categoryId) return void setSpent(null);
    ui.spentThisPeriod(categoryId, period).then((v) => alive && setSpent(v)).catch(() => alive && setSpent(null));
    return () => {
      alive = false;
    };
  }, [categoryId, period, ui]);

  const save = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = status
        ? await ui.budgets.updateLimit(status.budget.id, { limitAmount: limit })
        : await ui.budgets.create({ id, categoryId, period, limitAmount: limit });
      if (!r.ok) return void setError(r.error);
      if (!status && !props.hasAny) await ui.onFirstBudget?.().catch(() => {});
      setDirty(false);
      notifyDataChanged();
      snackbar.show({ message: status ? 'Đã lưu thay đổi' : 'Đã thêm ngân sách' });
      router.back();
    } catch {
      setError({ code: 'SAVE_ERROR', message: 'Không lưu được ngân sách. Vui lòng thử lại.' });
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    setConfirm(false);
    if (!status) return;
    const r = await ui.budgets.remove(status.budget.id);
    if (!r.ok) return void setError(r.error);
    setDirty(false);
    notifyDataChanged();
    snackbar.show({ message: 'Đã xóa ngân sách' });
    router.back();
  };
  const viewTx = () => {
    if (!status) return;
    const f = { from: status.periodStart, to: status.periodEnd, kinds: ['expense'], categoryId: status.budget.categoryId };
    router.push({ pathname: '/transactions', params: { filter: encodeURIComponent(JSON.stringify(f)) } });
  };

  const range = periodRange(period, ui.today());
  return (
    <Screen footer={<Button testID="budget-save" label={t('common.save')} onPress={save} disabled={busy} />}>
      {guard}
      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} /> : null}

      <Card>
        <Text style={styles.label}>Danh mục chi tiêu</Text>
        {status ? (
          <View style={styles.lockedCat}>
            <IconBadge icon={categoryIcon(status.category.icon)} color={status.category.color} size={38} />
            <Text style={styles.readOnly}>{status.category.name}</Text>
          </View>
        ) : (
          <CategoryPicker
            categories={props.cats}
            value={categoryId}
            onChange={(c) => {
              setDirty(true);
              setCategoryId(c);
            }}
          />
        )}
        {fieldMsg(error, 'categoryId') ? <Text style={styles.err}>{fieldMsg(error, 'categoryId')}</Text> : null}

        <View style={{ height: 14 }} />
        <Text style={styles.label}>Chu kỳ ngân sách</Text>
        <Segmented
          options={[
            { value: 'month', label: 'Hàng tháng' },
            { value: 'week', label: 'Hàng tuần' },
          ]}
          value={period}
          onChange={(p) => {
            setDirty(true);
            setPeriod(p);
          }}
          disabled={!!status}
          testID="budget-period"
        />
        {fieldMsg(error, 'period') ? <Text style={styles.err}>{fieldMsg(error, 'period')}</Text> : null}

        <MoneyInput
          testID="budget-limit"
          label="Hạn mức tối đa"
          value={limit}
          onChange={(v) => {
            setDirty(true);
            setLimit(v);
          }}
          error={fieldMsg(error, 'limitAmount')}
        />
        {categoryId && spent !== null ? (
          <Banner tone="info" text={`Đã chi trong kỳ này (${formatDayMonth(range.from)} – ${formatDayMonth(range.to)}): ${formatVnd(spent)}`} />
        ) : null}
      </Card>

      {status ? (
        <View style={{ gap: 10, marginTop: 4 }}>
          <Button testID="budget-view-tx" variant="secondary" label="Xem các giao dịch trong kỳ" onPress={viewTx} />
          <Button testID="budget-delete" variant="danger" label="Xóa ngân sách" onPress={() => setConfirm(true)} />
        </View>
      ) : null}
      <ConfirmDialog
        visible={confirm}
        title="Xóa ngân sách?"
        body={`Xóa ngân sách ${status?.category.name ?? ''} (${status?.budget.period === 'week' ? 'tuần' : 'tháng'})? Giao dịch của bạn không bị ảnh hưởng.`}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        destructive
        onCancel={() => setConfirm(false)}
        onConfirm={remove}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  addPill: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addPillText: { fontSize: 13, fontWeight: '700', color: colors.onPrimary },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  name: { fontSize: 16, fontWeight: '700', color: colors.onSurface },
  subTop: { fontSize: 12, color: colors.muted, marginTop: 2, ...tabular },
  statusPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  statusText: { fontSize: 11, fontWeight: '700' },
  footerMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  spentText: { fontSize: 12, fontWeight: '500', color: colors.muted, ...tabular },
  pctText: { fontSize: 13, fontWeight: '800', color: colors.primaryStrong, ...tabular },
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 8 },
  lockedCat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: colors.surfaceContainerLow,
  },
  readOnly: { fontSize: 16, fontWeight: '600', color: colors.onSurface },
  err: { color: colors.danger, fontSize: 12, fontWeight: '500', marginTop: 4 },
});

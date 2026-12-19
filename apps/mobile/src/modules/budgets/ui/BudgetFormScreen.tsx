import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatDayMonth, periodRange } from '@/core/date';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { AppError, BudgetPeriod } from '@/core/types';
import type { Category } from '@/modules/transactions';
import { CategoryPicker } from '@/modules/transactions/ui';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { categoryIcon } from '@/shared/icons';
import { colors } from '@/shared/theme';
import {
  Async,
  Banner,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  IconBadge,
  MoneyInput,
  Screen,
  Segmented,
  useDiscardGuard,
  useSnackbar,
} from '@/shared/ui';
import type { BudgetStatus } from '../types';
import type { BudgetUi } from './types';

/** SCR-41: thêm (không có `id`) hoặc sửa hạn mức (có `id`). */
export function BudgetFormScreen(props: { ui: BudgetUi; id?: string }) {
  const { ui } = props;
  const router = useRouter();
  const { state, reload } = useLoad(async () => {
    const cats = await ui.expenseCategories();
    const status = props.id ? await ui.budgets.get(props.id) : null;
    const allBudgets = await ui.budgets.list();
    return {
      cats,
      status: status && status.ok ? status.value : null,
      missing: !!props.id && !(status && status.ok),
      hasAny: allBudgets.length > 0,
      existingBudgets: allBudgets.map((b) => ({ categoryId: b.budget.categoryId, period: b.budget.period })),
    };
  }, [props.id]);

  return (
    <Async state={state} onRetry={reload} errorMessage={t('common.loadError')}>
      {(d) =>
        d.missing ? (
          <EmptyState
            testID="budget-not-found"
            message={t('budget.form.notFound')}
            actionLabel={t('common.close')}
            onAction={() => router.back()}
          />
        ) : (
          <BudgetForm ui={ui} cats={d.cats} status={d.status} hasAny={d.hasAny} existingBudgets={d.existingBudgets} />
        )
      }
    </Async>
  );
}

function BudgetForm(props: {
  ui: BudgetUi;
  cats: Category[];
  status: BudgetStatus | null;
  hasAny: boolean;
  existingBudgets: Array<{ categoryId: string; period: BudgetPeriod }>;
}) {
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

  useEffect(() => {
    let alive = true;
    if (!categoryId) return void setSpent(null);
    ui.spentThisPeriod(categoryId, period)
      .then((v) => alive && setSpent(v))
      .catch(() => alive && setSpent(null));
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
      snackbar.show({ message: t(status ? 'budget.form.saveSuccess.edit' : 'budget.form.saveSuccess.create') });
      router.back();
    } catch {
      setError({ code: 'SAVE_ERROR', message: t('budget.form.saveError') });
    } finally {
      setBusy(false);
    }
  };

  const clearFieldError = (field: string) => {
    setError((prev) => {
      if (!prev?.fields || !(field in prev.fields)) return prev;
      const nextFields = { ...prev.fields };
      delete nextFields[field];
      return Object.keys(nextFields).length > 0 ? { ...prev, fields: nextFields } : null;
    });
  };

  const remove = async () => {
    setConfirm(false);
    if (busy || !status) return;
    setBusy(true);
    setError(null);
    try {
      const r = await ui.budgets.remove(status.budget.id);
      if (!r.ok) return void setError(r.error);
      setDirty(false);
      notifyDataChanged();
      snackbar.show({ message: t('budget.form.deleteSuccess') });
      router.back();
    } catch {
      setError({ code: 'DELETE_ERROR', message: t('budget.form.deleteError') });
    } finally {
      setBusy(false);
    }
  };

  const viewTx = () => {
    if (!status) return;
    const f = { from: status.periodStart, to: status.periodEnd, kinds: ['expense'], categoryId: status.budget.categoryId };
    router.push({ pathname: '/transactions', params: { filter: encodeURIComponent(JSON.stringify(f)) } });
  };

  const range = periodRange(period, ui.today());
  const disabledCategoryIds = props.existingBudgets.filter((b) => b.period === period).map((b) => b.categoryId);

  return (
    <Screen footer={<Button testID="budget-save" label={t('common.save')} onPress={save} disabled={busy} />}>
      {guard}
      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} /> : null}

      <Card>
        <Text style={styles.label}>{t('budget.form.categoryLabel')}</Text>
        {status ? (
          <View style={styles.lockedCat}>
            <IconBadge icon={categoryIcon(status.category.icon)} color={status.category.color} size={38} />
            <Text style={styles.readOnly} numberOfLines={2}>
              {status.category.name + (status.category.archived ? t('budget.list.archivedSuffix') : '')}
            </Text>
          </View>
        ) : (
          <CategoryPicker
            categories={props.cats}
            value={categoryId}
            disabledIds={disabledCategoryIds}
            onChange={(c) => {
              setDirty(true);
              clearFieldError('categoryId');
              setCategoryId(c);
            }}
          />
        )}
        {fieldMsg(error, 'categoryId') ? <Text style={styles.err}>{fieldMsg(error, 'categoryId')}</Text> : null}

        <View style={styles.spacer} />
        <Text style={styles.label}>{t('budget.form.periodLabel')}</Text>
        <Segmented
          options={[
            { value: 'month', label: t('budget.form.periodMonth') },
            { value: 'week', label: t('budget.form.periodWeek') },
          ]}
          value={period}
          onChange={(p) => {
            setDirty(true);
            clearFieldError('period');
            clearFieldError('categoryId');
            setPeriod(p);
            if (categoryId && props.existingBudgets.some((b) => b.period === p && b.categoryId === categoryId)) {
              setCategoryId(null);
            }
          }}
          disabled={!!status}
          testID="budget-period"
        />
        {fieldMsg(error, 'period') ? <Text style={styles.err}>{fieldMsg(error, 'period')}</Text> : null}

        <MoneyInput
          testID="budget-limit"
          label={t('budget.form.limitLabel')}
          value={limit}
          onChange={(v) => {
            setDirty(true);
            clearFieldError('limitAmount');
            setLimit(v);
          }}
          error={fieldMsg(error, 'limitAmount')}
        />
        {categoryId && spent !== null ? (
          <Banner
            tone="info"
            text={tf('budget.form.spentPreview', {
              from: formatDayMonth(range.from),
              to: formatDayMonth(range.to),
              spent: formatVnd(spent),
            })}
          />
        ) : null}
      </Card>

      {status ? (
        <View style={styles.actions}>
          <Button testID="budget-view-tx" variant="secondary" label={t('budget.form.viewTransactions')} onPress={viewTx} disabled={busy} />
          <Button testID="budget-delete" variant="danger" label={t('budget.form.deleteAction')} onPress={() => setConfirm(true)} disabled={busy} />
        </View>
      ) : null}
      <ConfirmDialog
        visible={confirm}
        title={t('budget.form.deleteTitle')}
        body={tf('budget.form.deleteBody', {
          name: status?.category.name ?? '',
          period: t(status?.budget.period === 'week' ? 'budget.form.periodShort.week' : 'budget.form.periodShort.month'),
        })}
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
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 8 },
  spacer: { height: 14 },
  lockedCat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: colors.surfaceContainerLow,
  },
  readOnly: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.onSurface },
  err: { color: colors.danger, fontSize: 12, fontWeight: '500', marginTop: 4 },
  actions: { gap: 10, marginTop: 4 },
});

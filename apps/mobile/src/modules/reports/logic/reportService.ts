import { addDays, addMonthsClamped, isIsoDate, MIN_ENTRY_DATE, periodRange, previousRange, startOfMonth } from '@/core/date';
import { t } from '@/core/i18n/vi';
import { percentChange } from '@/core/money';
import { vnd, type Id, type IsoDate, type ReportPeriod } from '@/core/types';
import type { Category } from '@/modules/transactions';
import type { Change, Report, ReportService, ReportServiceDeps, Totals } from '../types';
import { buildBars } from './buildBars';
import { buildSlices } from './buildSlices';

const toTotals = (k: { income: number; expense: number }): Totals => ({
  income: vnd(k.income),
  expense: vnd(k.expense),
  net: k.income - k.expense,
});

export function createReportService({ transactions, clock }: ReportServiceDeps): ReportService {
  const shiftAnchor = (period: ReportPeriod, anchor: IsoDate, delta: -1 | 1): IsoDate => {
    if (period === 'week') return addDays(anchor, 7 * delta); // BR-F05-02
    if (period === 'month') return addMonthsClamped(startOfMonth(anchor), delta);
    return periodRange('year', addMonthsClamped(anchor, 12 * delta)).from;
  };

  return {
    shiftAnchor,

    async getReport({ period, anchor }) {
      const today = clock.today();
      if (!isIsoDate(anchor) || anchor < MIN_ENTRY_DATE || anchor > today) {
        return { ok: false, error: { code: 'INVALID_ANCHOR', message: t('error.INVALID_ANCHOR') } };
      }
      const range = periodRange(period, anchor);
      const prev = previousRange(period, anchor);

      const [cur, prevTotals, expenseRows, incomeRows, days, expenseCats, incomeCats] = await Promise.all([
        transactions.sumByKind(range),
        transactions.sumByKind(prev),
        transactions.sumByCategory('expense', range),
        transactions.sumByCategory('income', range),
        transactions.sumByDay(range),
        transactions.listCategories('expense', { includeArchived: true }),
        transactions.listCategories('income', { includeArchived: true }),
      ]);
      const cats = new Map<Id, Category>([...expenseCats, ...incomeCats].map((c) => [c.id, c]));

      const totals = toTotals(cur);
      const previousTotals = toTotals(prevTotals);
      const change: Change = {
        expense: { diff: totals.expense - previousTotals.expense, percent: percentChange(totals.expense, previousTotals.expense) },
        income: { diff: totals.income - previousTotals.income, percent: percentChange(totals.income, previousTotals.income) },
      };

      const report: Report = {
        period,
        range,
        previousRange: prev,
        totals,
        previousTotals,
        change,
        expenseSlices: buildSlices(expenseRows, cats),
        incomeSlices: buildSlices(incomeRows, cats),
        bars: buildBars(period, range, days),
        isEmpty: totals.income === 0 && totals.expense === 0,
        canGoNext: range.to < today,
        canGoPrevious: range.from > MIN_ENTRY_DATE,
      };
      return { ok: true, value: report };
    },
  };
}

// Ngưỡng và phép tính ngân sách (F04 §3.2, BR-F04-03/04). So sánh bằng phép nhân số nguyên (DEC-22).
import { daysLeftInPeriod } from './date';
import { t, tf } from './i18n/vi';
import { formatVnd } from './money';
import type { AlertLevel, BudgetPeriod, IsoDate } from './types';

export const BUDGET_WARN_PERCENT = 80; // dự kiến (DEC-14)
export const BUDGET_OVER_PERCENT = 100; // cố định

export interface BudgetNoticeContentInput {
  level: AlertLevel;
  categoryName: string;
  period: BudgetPeriod;
  spent: number;
  limit: number;
  percent: number;
}

export interface BudgetPace {
  elapsedPercent: number;
  fast: boolean;
}

export interface BudgetSummary {
  totalSpent: number;
  totalLimit: number;
  overallPercent: number;
  safeCount: number;
  warnCount: number;
  overCount: number;
}

/** floor(spent * 100 / limit); có thể lớn hơn 100. */
export function budgetPercent(spent: number, limit: number): number {
  return Math.floor((spent * 100) / limit);
}

/** `over` khi spent > limit; `warn` khi spent*100 >= limit*80; còn lại null. Đúng 100% là `warn`. */
export function budgetLevel(spent: number, limit: number): AlertLevel | null {
  if (spent * BUDGET_OVER_PERCENT > limit * BUDGET_OVER_PERCENT) return 'over';
  if (spent * 100 >= limit * BUDGET_WARN_PERCENT) return 'warn';
  return null;
}

/** So sánh % hạn mức đã dùng với % số ngày trong kỳ đã trôi qua (burn-rate). */
export function budgetPace(percent: number, periodStart: IsoDate, periodEnd: IsoDate, today: IsoDate): BudgetPace {
  const totalDays = Math.max(1, daysLeftInPeriod(periodStart, periodEnd));
  const elapsedDays = Math.min(totalDays, Math.max(1, daysLeftInPeriod(periodStart, today)));
  const elapsedPercent = Math.floor((elapsedDays * 100) / totalDays);
  return {
    elapsedPercent,
    fast: percent >= 25 && percent >= elapsedPercent + 15,
  };
}

/** Tổng hợp số liệu cho thẻ tóm tắt đầu tab Ngân sách (SCR-40). */
export function summarizeBudgets(
  items: ReadonlyArray<{ spent: number; limitAmount: number; level: AlertLevel | null }>,
): BudgetSummary {
  let totalSpent = 0;
  let totalLimit = 0;
  let safeCount = 0;
  let warnCount = 0;
  let overCount = 0;
  for (const item of items) {
    totalSpent += item.spent;
    totalLimit += item.limitAmount;
    if (item.level === 'over') overCount += 1;
    else if (item.level === 'warn') warnCount += 1;
    else safeCount += 1;
  }
  return {
    totalSpent,
    totalLimit,
    overallPercent: totalLimit > 0 ? budgetPercent(totalSpent, totalLimit) : 0,
    safeCount,
    warnCount,
    overCount,
  };
}

/** Nội dung thông báo cảnh báo ngân sách đúng đặc tả BR-F04-15 & AC-F04-06. */
export function formatBudgetNotice(n: BudgetNoticeContentInput): { title: string; body: string } {
  const period = t(n.period === 'week' ? 'budget.period.week' : 'budget.period.month');
  const vars = {
    percent: n.percent,
    spent: formatVnd(n.spent),
    limit: formatVnd(n.limit),
    period,
  };
  return {
    title: tf('budget.notice.title', { name: n.categoryName }),
    body: tf(n.level === 'over' ? 'budget.notice.over' : 'budget.notice.warn', vars),
  };
}

// Ngưỡng và phép tính ngân sách (F04 §3.2, BR-F04-03/04). So sánh bằng phép nhân số nguyên (DEC-22).
import type { AlertLevel } from './types';

export const BUDGET_WARN_PERCENT = 80; // dự kiến (DEC-14)
export const BUDGET_OVER_PERCENT = 100; // cố định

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

// Tính toán mục tiêu tiết kiệm (F07 §4, §7). Hàm thuần, số nguyên (DEC-22).
import { addMonthsClamped, daysBetween } from './date';
import type { BudgetPeriod, IsoDate } from './types';

export const MAX_ACTIVE_GOALS = 20; // dự kiến, chỉ chặn khi thêm mới (DEC-45)
export const GOAL_DEADLINE_MAX_DAYS = 3650; // dự kiến

export type GoalStatus = 'active' | 'achieved' | 'overdue' | 'archived';

/**
 * Số kỳ còn lại từ `from` đến `deadlineOn` (BR-F07-03). `from = max(hôm nay, startOn)` do người gọi tính.
 * `from >= deadlineOn` → 0. Tuần: max(1, ceil(ngày/7)). Tháng: m ≥ 1 nhỏ nhất sao cho from + m tháng ≥ deadline.
 */
export function periodsLeft(from: IsoDate, deadlineOn: IsoDate, period: BudgetPeriod): number {
  if (from >= deadlineOn) return 0;
  if (period === 'week') return Math.max(1, Math.ceil(daysBetween(from, deadlineOn) / 7));
  let m = 1;
  while (addMonthsClamped(from, m) < deadlineOn) m++;
  return m;
}

/** Số cần tích mỗi kỳ (BR-F07-04): `ceil(còn thiếu / số kỳ)` bằng số nguyên; 0 kỳ → toàn bộ phần còn thiếu. */
export function requiredPerPeriod(target: number, saved: number, periods: number): number {
  const remaining = Math.max(0, target - saved);
  if (remaining === 0) return 0;
  if (periods <= 0) return remaining;
  return Math.floor((remaining + periods - 1) / periods);
}

/** `min(100, max(0, floor(saved × 100 / target)))` (BR-F07-05). */
export function goalPercent(saved: number, target: number): number {
  if (target <= 0 || saved <= 0) return 0;
  return Math.min(100, Math.floor((saved * 100) / target));
}

/** Thứ tự ưu tiên: archived, achieved, overdue, active (BR-F07-07). Ngày đúng bằng hạn vẫn là active. */
export function goalStatus(
  g: { achievedAt: string | null; archivedAt: string | null; deadlineOn: IsoDate },
  today: IsoDate,
): GoalStatus {
  if (g.archivedAt !== null) return 'archived';
  if (g.achievedAt !== null) return 'achieved';
  if (today > g.deadlineOn) return 'overdue';
  return 'active';
}

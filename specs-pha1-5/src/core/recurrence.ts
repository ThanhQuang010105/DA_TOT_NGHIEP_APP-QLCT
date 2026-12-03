// Tính kỳ của giao dịch định kỳ (F06 §7, BR-F06-01, 02, 04, 17, 18). Hàm thuần.
import { addDays, addMonthsClamped, daysBetween, formatDayMonth, weekdayLabel } from './date';
import { tf } from './i18n/vi';
import { formatVnd } from './money';
import type { Frequency, IsoDate, Vnd } from './types';

export const MAX_CATCHUP_PER_RULE = 60; // DEC-16
export const MAX_ACTIVE_RULES = 50; // dự kiến
export const START_MAX_PAST_DAYS = 366; // dự kiến
export const START_MAX_FUTURE_DAYS = 3650; // dự kiến
export const REMINDER_LOOKAHEAD = 3; // số kỳ tới được lên lịch nhắc cho mỗi quy tắc
export const MAX_SCHEDULED_REMINDERS = 50; // trần tổng số thông báo đã lên lịch
export const MAX_EXTRA_PENDING = 12;

/** Ngày của kỳ thứ n (n = 0, 1, …) tính từ `startOn`, không cộng dồn từ kỳ trước (BR-F06-01). */
export function occurrenceDate(startOn: IsoDate, frequency: Frequency, n: number): IsoDate {
  if (frequency === 'weekly') return addDays(startOn, 7 * n);
  if (frequency === 'monthly') return addMonthsClamped(startOn, n);
  return addMonthsClamped(startOn, 12 * n);
}

/** Ước lượng số kỳ đã qua tới ngày `after` để khỏi lặp từ 0. Luôn ≤ chỉ số đúng. */
function lowerBoundIndex(startOn: IsoDate, frequency: Frequency, after: IsoDate): number {
  if (after <= startOn) return 0;
  if (frequency === 'weekly') return Math.max(0, Math.floor(daysBetween(startOn, after) / 7) - 1);
  const months = (Number(after.slice(0, 4)) - Number(startOn.slice(0, 4))) * 12 + (Number(after.slice(5, 7)) - Number(startOn.slice(5, 7)));
  return Math.max(0, Math.floor(frequency === 'monthly' ? months : months / 12) - 1);
}

/** Kỳ có ngày nhỏ nhất LỚN HƠN `after` (BR-F06-02). */
export function nextOccurrence(startOn: IsoDate, frequency: Frequency, after: IsoDate): IsoDate {
  let n = lowerBoundIndex(startOn, frequency, after);
  let d = occurrenceDate(startOn, frequency, n);
  while (d <= after) d = occurrenceDate(startOn, frequency, ++n);
  return d;
}

/** Kỳ có ngày nhỏ nhất LỚN HƠN HOẶC BẰNG `date`. */
export function firstOccurrenceOnOrAfter(startOn: IsoDate, frequency: Frequency, date: IsoDate): IsoDate {
  if (startOn >= date) return startOn;
  return nextOccurrence(startOn, frequency, addDays(date, -1));
}

/**
 * Các kỳ đã đến hạn từ con trỏ `nextDueOn` (BR-F06-04): dừng khi hết `cap`, khi kỳ > today,
 * hoặc kỳ > endOn. `nextPointer` là kỳ kế tiếp sau kỳ cuối đã lấy (hoặc `nextDueOn` nếu không lấy kỳ nào).
 */
export function dueOccurrences(p: {
  startOn: IsoDate;
  frequency: Frequency;
  nextDueOn: IsoDate;
  endOn: IsoDate | null;
  today: IsoDate;
  cap: number;
}): { dues: IsoDate[]; nextPointer: IsoDate } {
  const dues: IsoDate[] = [];
  let current = p.nextDueOn;
  while (dues.length < p.cap && current <= p.today && (p.endOn === null || current <= p.endOn)) {
    dues.push(current);
    current = nextOccurrence(p.startOn, p.frequency, current);
  }
  return { dues, nextPointer: current };
}

/** Nội dung nhắc (BR-F06-17). */
export function reminderBody(p: { remindDaysBefore: number; dueOn: IsoDate; amount: Vnd }): string {
  const amount = formatVnd(p.amount);
  if (p.remindDaysBefore === 0) return tf('recurring.body.today', { amount });
  if (p.remindDaysBefore === 1) return tf('recurring.body.tomorrow', { amount });
  return tf('recurring.body.days', { n: p.remindDaysBefore, date: formatDayMonth(p.dueOn), amount });
}

/** Nhãn tần suất (BR-F06-18). */
export function frequencyLabel(frequency: Frequency, startOn: IsoDate): string {
  if (frequency === 'weekly') return tf('recurring.freq.weekly', { weekday: weekdayLabel(startOn) });
  if (frequency === 'monthly') return tf('recurring.freq.monthly', { day: Number(startOn.slice(8, 10)) });
  return tf('recurring.freq.yearly', { date: formatDayMonth(startOn) });
}

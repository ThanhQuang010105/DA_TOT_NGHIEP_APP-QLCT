import { addDays, endOfMonth, endOfWeek, startOfMonth } from '@/core/date';
import { vnd, type DateRange, type IsoDate, type ReportPeriod } from '@/core/types';
import type { Bar } from '../types';

/** Chia kỳ thành các đoạn (BR-F05-08): tuần → 7 ngày; tháng → các tuần T2–CN cắt ở hai đầu; năm → 12 tháng. */
export function segmentsOf(period: ReportPeriod, range: DateRange): DateRange[] {
  const out: DateRange[] = [];
  if (period === 'week') {
    for (let d = range.from; d <= range.to; d = addDays(d, 1)) out.push({ from: d, to: d });
  } else if (period === 'month') {
    for (let from = range.from; from <= range.to; ) {
      const weekEnd = endOfWeek(from);
      const to = weekEnd < range.to ? weekEnd : range.to;
      out.push({ from, to });
      from = addDays(to, 1);
    }
  } else {
    for (let from = range.from; from <= range.to; ) {
      const start = startOfMonth(from);
      out.push({ from: start, to: endOfMonth(start) });
      from = addDays(endOfMonth(start), 1);
    }
  }
  return out;
}

/** Mọi đoạn đều có mặt; đoạn không dữ liệu có income = expense = 0. `days` là kết quả `sumByDay`. */
export function buildBars(
  period: ReportPeriod,
  range: DateRange,
  days: { date: IsoDate; income: number; expense: number }[],
): Bar[] {
  return segmentsOf(period, range).map((seg) => {
    let income = 0;
    let expense = 0;
    for (const d of days) {
      if (d.date >= seg.from && d.date <= seg.to) {
        income += d.income;
        expense += d.expense;
      }
    }
    return { from: seg.from, to: seg.to, income: vnd(income), expense: vnd(expense) };
  });
}

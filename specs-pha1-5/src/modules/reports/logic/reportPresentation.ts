import { formatDate, formatDayMonth, MIN_ENTRY_DATE, monthLabel, weekLabel } from '@/core/date';
import { tf } from '@/core/i18n/vi';
import type { CategoryKind, DateRange, Id, IsoDate, ReportPeriod } from '@/core/types';
import type { TransactionFilter } from '@/modules/transactions';
import type { Bar, CategorySlice, ReportService } from '../types';

/** Tối đa 8 mảng trên biểu đồ tròn: 7 danh mục lớn nhất + 1 mảng "Còn lại" (BR-F05-07, RB-16). */
export const MAX_DONUT_SLICES = 8;

const WEEKDAY_AXIS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

export interface DonutPart {
  id: Id | null;
  color: string | null;
  value: number;
  isRest: boolean;
}

/** Kẹp mốc ngày `anchor` vào khoảng hợp lệ `[2000-01-01, today]` để tránh lỗi `INVALID_ANCHOR`. */
export function clampReportAnchor(anchor: IsoDate, today: IsoDate): IsoDate {
  if (anchor < MIN_ENTRY_DATE) return MIN_ENTRY_DATE;
  if (anchor > today) return today;
  return anchor;
}

/** Bước lùi/tiến 1 kỳ an toàn cho UI: luôn kẹp vào `[2000-01-01, today]`. */
export function stepReportAnchor(
  shiftAnchor: ReportService['shiftAnchor'],
  period: ReportPeriod,
  anchor: IsoDate,
  delta: -1 | 1,
  today: IsoDate,
): IsoDate {
  return clampReportAnchor(shiftAnchor(period, anchor, delta), today);
}

/** Tách tối đa `maxSlices - 1` danh mục lớn nhất và gộp phần dư thành một mảng "Còn lại" không bấm được. */
export function buildDonutParts(slices: readonly CategorySlice[], maxSlices = MAX_DONUT_SLICES): DonutPart[] {
  if (slices.length <= maxSlices) {
    return slices.map((s) => ({ id: s.categoryId, color: s.color, value: s.total, isRest: false }));
  }
  const headCount = Math.max(1, maxSlices - 1);
  const main = slices.slice(0, headCount);
  const restTotal = slices.slice(headCount).reduce((sum, s) => sum + s.total, 0);
  const parts: DonutPart[] = main.map((s) => ({ id: s.categoryId, color: s.color, value: s.total, isRest: false }));
  if (restTotal > 0) {
    parts.push({ id: null, color: null, value: restTotal, isRest: true });
  }
  return parts;
}

/** Nhãn tiêu đề kỳ báo cáo (BR-F05-13): tuần `23/11 – 29/11/2026`, tháng `Tháng 11/2026`, năm `Năm 2026`. */
export function formatPeriodRangeLabel(period: ReportPeriod, range: DateRange): string {
  if (period === 'week') return weekLabel(range.from, range.to);
  if (period === 'month') return monthLabel(range.from);
  return tf('report.yearLabel', { year: range.from.slice(0, 4) });
}

/** Nhãn trục ngang của biểu đồ cột (BR-F05-13): tuần `T2..CN`, tháng `01`/`02–08`, năm `T1..T12`. */
export function formatBarAxisLabel(period: ReportPeriod, bar: Bar, index: number): string {
  if (period === 'year') return `T${index + 1}`;
  if (period === 'week') return WEEKDAY_AXIS[index] ?? '';
  const fromDay = bar.from.slice(8);
  return bar.from === bar.to ? fromDay : `${fromDay}–${bar.to.slice(8)}`;
}

/** Khoảng ngày hiển thị trong chú thích nổi khi chạm một cột (F05 §5.2.d). */
export function formatBarTooltipRange(period: ReportPeriod, bar: Bar): string {
  if (period === 'year') return monthLabel(bar.from);
  if (bar.from === bar.to) return formatDate(bar.from);
  return `${formatDayMonth(bar.from)} – ${formatDate(bar.to)}`;
}

/** Tạo bộ lọc `TransactionFilter` khi bấm mảng màu, chú giải, thẻ tổng hoặc cột biểu đồ (BR-F05-09). */
export function buildDrilldownFilter(range: DateRange, opts?: { kind?: CategoryKind; categoryId?: Id }): TransactionFilter {
  if (opts?.kind) {
    return {
      from: range.from,
      to: range.to,
      kinds: [opts.kind],
      ...(opts.categoryId ? { categoryId: opts.categoryId } : {}),
    };
  }
  return {
    from: range.from,
    to: range.to,
    kinds: ['expense', 'income'],
  };
}

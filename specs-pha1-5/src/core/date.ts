// Hàm ngày thuần (01-data-model.md §9, 10 §6.5). Không dùng đối tượng Date:
// chuyển (năm, tháng, ngày) <-> số ngày kể từ 1970-01-01 bằng số học (lịch Gregorian).
import type { BudgetPeriod, DateRange, IsoDate, ReportPeriod } from './types';
import { t } from './i18n/vi';

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
export const MIN_ENTRY_DATE = '2000-01-01' as IsoDate;

function isLeap(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}
function daysInMonth(y: number, m: number): number {
  return m === 2 ? (isLeap(y) ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31;
}

/** Ngày hợp lệ dạng YYYY-MM-DD (kiểm cả ngày có thật trong lịch). */
export function isIsoDate(s: string): s is IsoDate {
  const m = ISO_RE.exec(s);
  if (!m) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  return mo >= 1 && mo <= 12 && d >= 1 && d <= daysInMonth(y, mo);
}
/** Tên trong 01-data-model.md §9 (10 §6.5 và 20 §4 dùng `isIsoDate`). */
export const isValidIsoDate = isIsoDate;

function parts(d: IsoDate): [number, number, number] {
  const m = ISO_RE.exec(d)!;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}
function pad(n: number, w: number): string {
  return String(n).padStart(w, '0');
}
function make(y: number, m: number, d: number): IsoDate {
  return `${pad(y, 4)}-${pad(m, 2)}-${pad(d, 2)}` as IsoDate;
}

/** Số ngày kể từ 1970-01-01 (days_from_civil). */
function toDays(d: IsoDate): number {
  const [y0, m, day] = parts(d);
  const y = m <= 2 ? y0 - 1 : y0;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}
function fromDays(z0: number): IsoDate {
  const z = z0 + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const day = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp < 10 ? mp + 3 : mp - 9;
  const y = yoe + era * 400 + (m <= 2 ? 1 : 0);
  return make(y, m, day);
}

export function addDays(d: IsoDate, n: number): IsoDate {
  return fromDays(toDays(d) + n);
}

/** Cộng tháng, kẹp về ngày cuối tháng khi ngày không tồn tại. */
export function addMonthsClamped(d: IsoDate, n: number): IsoDate {
  const [y, m, day] = parts(d);
  const total = y * 12 + (m - 1) + n;
  const ny = Math.floor(total / 12);
  const nm = total - ny * 12 + 1;
  return make(ny, nm, Math.min(day, daysInMonth(ny, nm)));
}

/** 0 = thứ Hai ... 6 = Chủ nhật. 1970-01-01 là thứ Năm. */
function weekdayIndex(d: IsoDate): number {
  return (((toDays(d) + 3) % 7) + 7) % 7;
}

export function startOfWeek(d: IsoDate): IsoDate {
  return addDays(d, -weekdayIndex(d));
}
export function endOfWeek(d: IsoDate): IsoDate {
  return addDays(startOfWeek(d), 6);
}
export function startOfMonth(d: IsoDate): IsoDate {
  const [y, m] = parts(d);
  return make(y, m, 1);
}
export function endOfMonth(d: IsoDate): IsoDate {
  const [y, m] = parts(d);
  return make(y, m, daysInMonth(y, m));
}
/** b - a, tính bằng ngày. */
export function daysBetween(a: IsoDate, b: IsoDate): number {
  return toDays(b) - toDays(a);
}

/** Khoảng của kỳ chứa `date`. */
export function periodRange(period: ReportPeriod | BudgetPeriod, date: IsoDate): DateRange {
  if (period === 'week') return { from: startOfWeek(date), to: endOfWeek(date) };
  if (period === 'month') return { from: startOfMonth(date), to: endOfMonth(date) };
  const [y] = parts(date);
  return { from: make(y, 1, 1), to: make(y, 12, 31) };
}

/** Cả kỳ liền trước (BR-F05-03). */
export function previousRange(period: ReportPeriod, date: IsoDate): DateRange {
  return periodRange(period, addDays(periodRange(period, date).from, -1));
}

/** Số ngày còn lại trong kỳ, tính cả hôm nay. */
export function daysLeftInPeriod(today: IsoDate, periodEnd: IsoDate): number {
  return daysBetween(today, periodEnd) + 1;
}

export type DateEntryError = 'DATE_INVALID' | 'DATE_TOO_OLD' | 'DATE_IN_FUTURE';

export function validateIsoDateForEntry(date: string, today: IsoDate): DateEntryError | null {
  if (!isIsoDate(date)) return 'DATE_INVALID';
  if (date < MIN_ENTRY_DATE) return 'DATE_TOO_OLD';
  if (date > today) return 'DATE_IN_FUTURE';
  return null;
}

// --- Hiển thị -------------------------------------------------------------

const WEEKDAY_KEYS = [
  'date.weekday.mon',
  'date.weekday.tue',
  'date.weekday.wed',
  'date.weekday.thu',
  'date.weekday.fri',
  'date.weekday.sat',
  'date.weekday.sun',
] as const;

export function formatDate(d: IsoDate): string {
  const [y, m, day] = parts(d);
  return `${pad(day, 2)}/${pad(m, 2)}/${pad(y, 4)}`;
}
/** Đọc `dd/MM/yyyy` (người dùng gõ) thành IsoDate; sai định dạng hoặc ngày không có thật → null. */
export function parseDisplayDate(text: string): IsoDate | null {
  const m = /^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*$/.exec(text);
  if (!m) return null;
  const iso = `${pad(Number(m[3]), 4)}-${pad(Number(m[2]), 2)}-${pad(Number(m[1]), 2)}`;
  return isIsoDate(iso) ? iso : null;
}
export function formatDayMonth(d: IsoDate): string {
  const [, m, day] = parts(d);
  return `${pad(day, 2)}/${pad(m, 2)}`;
}
export function weekdayLabel(d: IsoDate): string {
  return t(WEEKDAY_KEYS[weekdayIndex(d)]);
}
export function monthLabel(d: IsoDate): string {
  const [y, m] = parts(d);
  return `Tháng ${m}/${y}`;
}
export function weekLabel(from: IsoDate, to: IsoDate): string {
  return `${formatDayMonth(from)} – ${formatDate(to)}`;
}

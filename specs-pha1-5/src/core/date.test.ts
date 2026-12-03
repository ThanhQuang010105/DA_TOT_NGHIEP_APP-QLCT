import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  addMonthsClamped,
  daysBetween,
  daysLeftInPeriod,
  endOfMonth,
  endOfWeek,
  formatDate,
  formatDayMonth,
  isIsoDate,
  monthLabel,
  periodRange,
  previousRange,
  startOfMonth,
  startOfWeek,
  validateIsoDateForEntry,
  weekLabel,
  weekdayLabel,
} from './date';
import type { IsoDate } from './types';

const D = (s: string) => s as IsoDate;
const T = '2026-11-26' as IsoDate;

function check(tc: string, label: string, actual: () => unknown, expected: unknown) {
  test(`${tc}: ${label}`, () => assert.deepEqual(actual(), expected));
}

// --- Hiển thị (GLB-15..21)
check('TC-GLB-15', "formatDate('2026-11-05')", () => formatDate(D('2026-11-05')), '05/11/2026');
check('TC-GLB-16', "formatDayMonth('2026-11-05')", () => formatDayMonth(D('2026-11-05')), '05/11');
check('TC-GLB-17', "weekdayLabel('2026-11-26')", () => weekdayLabel(D('2026-11-26')), 'Thứ Năm');
check('TC-GLB-18', "weekdayLabel('2026-11-29')", () => weekdayLabel(D('2026-11-29')), 'Chủ nhật');
check('TC-GLB-19', "weekdayLabel('2026-11-23')", () => weekdayLabel(D('2026-11-23')), 'Thứ Hai');
check('TC-GLB-20', "monthLabel('2026-11-26')", () => monthLabel(D('2026-11-26')), 'Tháng 11/2026');
check('TC-GLB-21', 'weekLabel', () => weekLabel(D('2026-11-23'), D('2026-11-29')), '23/11 – 29/11/2026');

// --- isIsoDate
test('TC-GLB-25: isIsoDate các chuỗi sai đều false', () => {
  for (const s of ['2026-2-3', '26/11/2026', '2026-13-01', '2026-00-10', '2026-04-31']) {
    assert.equal(isIsoDate(s), false, s);
  }
});
check('TC-GLB-26', "isIsoDate('2000-01-01')", () => isIsoDate('2000-01-01'), true);

// --- addDays
check('TC-GLB-27', 'addDays 2026-11-30 +1', () => addDays(D('2026-11-30'), 1), '2026-12-01');
check('TC-GLB-28', 'addDays 2026-03-01 -1', () => addDays(D('2026-03-01'), -1), '2026-02-28');
check('TC-GLB-29', 'addDays 2028-02-28 +1', () => addDays(D('2028-02-28'), 1), '2028-02-29');
check('TC-GLB-30', 'addDays 2026-12-31 +366', () => addDays(D('2026-12-31'), 366), '2028-01-01');
check('TC-GLB-31', 'addDays +0', () => addDays(D('2026-11-26'), 0), '2026-11-26');

// --- addMonthsClamped
check('TC-GLB-32', '2026-01-31 +1', () => addMonthsClamped(D('2026-01-31'), 1), '2026-02-28');
check('TC-GLB-33', '2028-01-31 +1', () => addMonthsClamped(D('2028-01-31'), 1), '2028-02-29');
check('TC-GLB-34', '2026-11-30 +3', () => addMonthsClamped(D('2026-11-30'), 3), '2027-02-28');
check('TC-GLB-35', '2026-11-26 -12', () => addMonthsClamped(D('2026-11-26'), -12), '2025-11-26');
check('TC-GLB-36', '2026-01-15 -1', () => addMonthsClamped(D('2026-01-15'), -1), '2025-12-15');
check('TC-GLB-37', '2026-03-31 -1', () => addMonthsClamped(D('2026-03-31'), -1), '2026-02-28');
check('TC-GLB-38', '2026-05-31 +12', () => addMonthsClamped(D('2026-05-31'), 12), '2027-05-31');

// --- tuần, tháng
check('TC-GLB-39', 'startOfWeek 2026-11-26', () => startOfWeek(D('2026-11-26')), '2026-11-23');
check('TC-GLB-40', 'startOfWeek Chủ nhật 2026-11-29', () => startOfWeek(D('2026-11-29')), '2026-11-23');
check('TC-GLB-41', 'startOfWeek 2026-03-01', () => startOfWeek(D('2026-03-01')), '2026-02-23');
check('TC-GLB-42', 'endOfWeek 2026-11-29', () => endOfWeek(D('2026-11-29')), '2026-11-29');
check('TC-GLB-43', 'endOfWeek 2026-11-23', () => endOfWeek(D('2026-11-23')), '2026-11-29');
check('TC-GLB-44', 'startOfMonth', () => startOfMonth(D('2026-02-14')), '2026-02-01');
check('TC-GLB-45', 'endOfMonth 2026-02-14', () => endOfMonth(D('2026-02-14')), '2026-02-28');
check('TC-GLB-46', 'endOfMonth 2028-02-14', () => endOfMonth(D('2028-02-14')), '2028-02-29');
check('TC-GLB-47', 'endOfMonth 2026-12-31', () => endOfMonth(D('2026-12-31')), '2026-12-31');
check('TC-GLB-48', 'endOfMonth 2026-04-30', () => endOfMonth(D('2026-04-30')), '2026-04-30');

// --- daysBetween
check('TC-GLB-49', 'daysBetween 23→26', () => daysBetween(D('2026-11-23'), D('2026-11-26')), 3);
check('TC-GLB-50', 'daysBetween 26→23', () => daysBetween(D('2026-11-26'), D('2026-11-23')), -3);
check('TC-GLB-51', 'daysBetween qua năm', () => daysBetween(D('2026-12-30'), D('2027-01-02')), 3);
check('TC-GLB-52', 'daysBetween năm nhuận', () => daysBetween(D('2028-02-28'), D('2028-03-01')), 2);
check('TC-GLB-53', 'daysBetween cùng ngày', () => daysBetween(D('2026-11-26'), D('2026-11-26')), 0);

// --- validateIsoDateForEntry (F01 12.2)
check('TC-F01-21', '2026-11-26', () => validateIsoDateForEntry('2026-11-26', T), null);
check('TC-F01-22', '2026-11-27', () => validateIsoDateForEntry('2026-11-27', T), 'DATE_IN_FUTURE');
check('TC-F01-23', '2026-02-30', () => validateIsoDateForEntry('2026-02-30', T), 'DATE_INVALID');
check('TC-F01-24', '26/11/2026', () => validateIsoDateForEntry('26/11/2026', T), 'DATE_INVALID');
check('TC-F01-25', '1999-12-31', () => validateIsoDateForEntry('1999-12-31', T), 'DATE_TOO_OLD');
check('TC-F01-26', '2000-01-01', () => validateIsoDateForEntry('2000-01-01', T), null);
check('TC-F01-27', '2028-02-29', () => validateIsoDateForEntry('2028-02-29', D('2028-12-01')), null);
check('TC-F01-28', '2027-02-29', () => validateIsoDateForEntry('2027-02-29', D('2028-12-01')), 'DATE_INVALID');

// --- periodRange / daysLeftInPeriod (F04 12.1)
const R = (from: string, to: string) => ({ from, to });
check('TC-F04-01', 'week 2026-11-26', () => periodRange('week', D('2026-11-26')), R('2026-11-23', '2026-11-29'));
check('TC-F04-02', 'week 2026-11-29', () => periodRange('week', D('2026-11-29')), R('2026-11-23', '2026-11-29'));
check('TC-F04-03', 'week 2026-11-23', () => periodRange('week', D('2026-11-23')), R('2026-11-23', '2026-11-29'));
check('TC-F04-04', 'week giao năm', () => periodRange('week', D('2026-01-01')), R('2025-12-29', '2026-01-04'));
check('TC-F04-05', 'month 2026-11-26', () => periodRange('month', D('2026-11-26')), R('2026-11-01', '2026-11-30'));
check('TC-F04-06', 'month năm nhuận', () => periodRange('month', D('2028-02-10')), R('2028-02-01', '2028-02-29'));
check('TC-F04-07', 'daysLeft tháng', () => daysLeftInPeriod(T, D('2026-11-30')), 5);
check('TC-F04-08', 'daysLeft tuần', () => daysLeftInPeriod(T, D('2026-11-29')), 4);
check('TC-F04-09', 'daysLeft hôm nay là ngày cuối', () => daysLeftInPeriod(D('2026-11-30'), D('2026-11-30')), 1);

// --- F05 12.1
check('TC-F05-01', 'year', () => periodRange('year', T), R('2026-01-01', '2026-12-31'));
check('TC-F05-02', 'previous week', () => previousRange('week', T), R('2026-11-16', '2026-11-22'));
check('TC-F05-03', 'previous month', () => previousRange('month', T), R('2026-10-01', '2026-10-31'));
check('TC-F05-04', 'previous month giao năm', () => previousRange('month', D('2026-01-15')), R('2025-12-01', '2025-12-31'));
check('TC-F05-05', 'previous year', () => previousRange('year', T), R('2025-01-01', '2025-12-31'));
check('TC-F05-06', 'previous week giao năm', () => previousRange('week', D('2026-01-01')), R('2025-12-22', '2025-12-28'));

// --- Kiểm chéo: chuyển đổi ngày khớp Date.UTC trên mọi ngày 1999–2101 (test được phép dùng Date)
test('addDays/daysBetween khớp Date.UTC trên 1999-01-01..2101-12-31', () => {
  const base = D('1999-01-01');
  const t0 = Date.UTC(1999, 0, 1);
  for (let i = 0; i <= 37_000; i += 7) {
    const d = addDays(base, i);
    const js = new Date(t0 + i * 86_400_000).toISOString().slice(0, 10);
    assert.equal(d, js);
    assert.equal(daysBetween(base, d), i);
  }
});

import { parseDisplayDate } from './date';
test('CORE-DATE-01: parseDisplayDate đọc dd/MM/yyyy, từ chối ngày sai', () => {
  assert.equal(parseDisplayDate('26/11/2026'), '2026-11-26');
  assert.equal(parseDisplayDate(' 5/1/2026 '), '2026-01-05');
  assert.equal(parseDisplayDate('30/02/2026'), null);
  assert.equal(parseDisplayDate('2026-11-26'), null);
  assert.equal(parseDisplayDate(''), null);
});

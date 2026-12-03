import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { buildBars } from './buildBars';
import { buildSlices } from './buildSlices';
import { createReportService } from './reportService';
import { F05_CATEGORIES, F05_ROWS, cat, fakeTransactionsApi } from '@/test-support/reportData';
import { fixedClock } from '@/test-support/fakes';
import type { IsoDate } from '@/core/types';
import type { Category } from '@/modules/transactions';

const D = (s: string) => s as IsoDate;
const R = (from: string, to: string) => ({ from: D(from), to: D(to) });
// sumByDay tháng 11/2026 theo F05 §8 (không có 15/11 đã xóa mềm, không có chuyển ví)
const novDays = [
  ['2026-11-02', 0, 1_000_000], ['2026-11-05', 15_000_000, 0], ['2026-11-10', 0, 300_000], ['2026-11-12', 0, 500_000],
  ['2026-11-18', 2_000_000, 0], ['2026-11-21', 0, 700_000], ['2026-11-26', 0, 1_400_000],
].map(([date, income, expense]) => ({ date: date as IsoDate, income: income as number, expense: expense as number }));
const segs = (b: { from: string; to: string }[]) => b.map((x) => [x.from, x.to]);

// --- buildBars (F05 12.3) ---
test('TC-F05-25: tháng 11/2026 có 6 đoạn', () => {
  assert.deepEqual(segs(buildBars('month', R('2026-11-01', '2026-11-30'), novDays)), [
    ['2026-11-01', '2026-11-01'], ['2026-11-02', '2026-11-08'], ['2026-11-09', '2026-11-15'],
    ['2026-11-16', '2026-11-22'], ['2026-11-23', '2026-11-29'], ['2026-11-30', '2026-11-30'],
  ]);
});
test('TC-F05-26: chi và thu theo đoạn của tháng 11/2026', () => {
  const bars = buildBars('month', R('2026-11-01', '2026-11-30'), novDays);
  assert.deepEqual(bars.map((b) => b.expense), [0, 1_000_000, 800_000, 700_000, 1_400_000, 0]);
  assert.deepEqual(bars.map((b) => b.income), [0, 15_000_000, 0, 2_000_000, 0, 0]);
});
test('TC-F05-27: tháng 02/2026 trống có 5 đoạn, mọi giá trị 0', () => {
  const bars = buildBars('month', R('2026-02-01', '2026-02-28'), []);
  assert.deepEqual(segs(bars), [
    ['2026-02-01', '2026-02-01'], ['2026-02-02', '2026-02-08'], ['2026-02-09', '2026-02-15'],
    ['2026-02-16', '2026-02-22'], ['2026-02-23', '2026-02-28'],
  ]);
  assert.ok(bars.every((b) => b.income === 0 && b.expense === 0));
});
test('TC-F05-28: tháng 12/2026 có 5 đoạn; đầu 12-01…12-06, cuối 12-28…12-31', () => {
  const bars = buildBars('month', R('2026-12-01', '2026-12-31'), []);
  assert.equal(bars.length, 5);
  assert.deepEqual(segs(bars)[0], ['2026-12-01', '2026-12-06']);
  assert.deepEqual(segs(bars)[4], ['2026-12-28', '2026-12-31']);
});
test('TC-F05-29: tuần có 7 đoạn một ngày; chi thứ Năm 1.400.000', () => {
  const bars = buildBars('week', R('2026-11-23', '2026-11-29'), [{ date: D('2026-11-26'), income: 0, expense: 1_400_000 }]);
  assert.equal(bars.length, 7);
  assert.ok(bars.every((b) => b.from === b.to));
  assert.deepEqual(bars.map((b) => b.expense), [0, 0, 0, 1_400_000, 0, 0, 0]);
});
test('TC-F05-30: năm có 12 đoạn; tháng 10 và 11 đúng, còn lại bằng 0', async () => {
  const days = await fakeTransactionsApi().sumByDay(R('2026-01-01', '2026-12-31'));
  const bars = buildBars('year', R('2026-01-01', '2026-12-31'), days);
  assert.equal(bars.length, 12);
  assert.deepEqual([bars[9].income, bars[9].expense], [15_000_000, 3_000_000]);
  assert.deepEqual([bars[10].income, bars[10].expense], [17_000_000, 3_900_000]);
  assert.ok(bars.filter((_, i) => i !== 9 && i !== 10).every((b) => b.income === 0 && b.expense === 0));
});
test('TC-F05-31: tháng có ngày 01 là thứ Hai (06/2026) có 5 đoạn', () => {
  assert.deepEqual(segs(buildBars('month', R('2026-06-01', '2026-06-30'), [])), [
    ['2026-06-01', '2026-06-07'], ['2026-06-08', '2026-06-14'], ['2026-06-15', '2026-06-21'],
    ['2026-06-22', '2026-06-28'], ['2026-06-29', '2026-06-30'],
  ]);
});

// --- buildSlices (F05 12.4) ---
const catMap = (cs: Category[] = F05_CATEGORIES) => new Map(cs.map((c) => [c.id, c]));
const nov = R('2026-11-01', '2026-11-30');
test('TC-F05-32: thứ tự và phần trăm của 4 hạng mục chi tháng 11', async () => {
  const rows = await fakeTransactionsApi().sumByCategory('expense', nov);
  const s = buildSlices(rows, catMap());
  assert.deepEqual(s.map((x) => x.name), ['Ăn uống', 'Giải trí', 'Hóa đơn & tiện ích', 'Di chuyển']);
  assert.deepEqual(s.map((x) => x.percentTenths), [615, 179, 128, 77]);
  assert.deepEqual(s.map((x) => x.count), [2, 1, 1, 1]);
});
test('TC-F05-33: hòa tổng thì theo thứ tự tiếng Việt (Di chuyển trước Đi chơi)', () => {
  const m = catMap([cat('a', 'Đi chơi', 'expense'), cat('b', 'Di chuyển', 'expense')]);
  const s = buildSlices([{ categoryId: 'a', total: 500_000, count: 1 }, { categoryId: 'b', total: 500_000, count: 1 }], m);
  assert.deepEqual(s.map((x) => x.name), ['Di chuyển', 'Đi chơi']);
});
test('TC-F05-34: hạng mục đã lưu trữ có mặt với archived = true', () => {
  const m = catMap([cat('a', 'Giải trí', 'expense', '#7B1FA2', true)]);
  const s = buildSlices([{ categoryId: 'a', total: 700_000, count: 1 }], m);
  assert.equal(s.length, 1);
  assert.equal(s[0].archived, true);
});
test('TC-F05-35: rows rỗng → []', () => assert.deepEqual(buildSlices([], catMap()), []));
test('TC-F05-36: một hàng duy nhất → 1000', () =>
  assert.equal(buildSlices([{ categoryId: 'cat_salary', total: 17_000_000, count: 2 }], catMap())[0].percentTenths, 1000));
test('TC-F05-37: categoryId không có trong bản đồ bị bỏ qua, không ném', () => {
  const warn = mock.method(console, 'warn', () => {});
  const s = buildSlices([{ categoryId: 'khong_co', total: 5, count: 1 }, { categoryId: 'cat_food', total: 5, count: 1 }], catMap());
  assert.deepEqual(s.map((x) => x.categoryId), ['cat_food']);
  assert.equal(s[0].percentTenths, 1000);
  assert.equal(warn.mock.callCount(), 1);
  warn.mock.restore();
});

// --- reportService (F05 12.5) ---
const svc = (rows = F05_ROWS) => createReportService({ transactions: fakeTransactionsApi(rows), clock: fixedClock });
const get = async (period: 'week' | 'month' | 'year', anchor: string, rows = F05_ROWS) => {
  const r = await svc(rows).getReport({ period, anchor: D(anchor) });
  assert.equal(r.ok, true, JSON.stringify(r));
  return (r as { ok: true; value: import('../types').Report }).value;
};

test('TC-F05-38: báo cáo tháng 11/2026', async () => {
  const r = await get('month', '2026-11-26');
  assert.deepEqual(r.range, R('2026-11-01', '2026-11-30'));
  assert.deepEqual(r.previousRange, R('2026-10-01', '2026-10-31'));
  assert.deepEqual(r.totals, { income: 17_000_000, expense: 3_900_000, net: 13_100_000 });
  assert.deepEqual(r.previousTotals, { income: 15_000_000, expense: 3_000_000, net: 12_000_000 });
  assert.deepEqual(r.change.expense, { diff: 900_000, percent: 30 });
  assert.deepEqual(r.change.income, { diff: 2_000_000, percent: 13 });
  assert.equal(r.isEmpty, false);
});
test('TC-F05-39: canGoNext/Previous, số đoạn, số mảng', async () => {
  const r = await get('month', '2026-11-26');
  assert.equal(r.canGoNext, false);
  assert.equal(r.canGoPrevious, true);
  assert.equal(r.bars.length, 6);
  assert.equal(r.expenseSlices.length, 4);
  assert.equal(r.incomeSlices.length, 1);
  assert.equal(r.incomeSlices[0].name, 'Lương');
  assert.equal(r.incomeSlices[0].total, 17_000_000);
  assert.equal(r.incomeSlices[0].percentTenths, 1000);
});
test('TC-F05-40: báo cáo tuần 23–29/11', async () => {
  const r = await get('week', '2026-11-26');
  assert.deepEqual(r.range, R('2026-11-23', '2026-11-29'));
  assert.deepEqual(r.totals, { income: 0, expense: 1_400_000, net: -1_400_000 });
  assert.deepEqual(r.previousTotals, { income: 2_000_000, expense: 700_000, net: 1_300_000 });
  assert.equal(r.change.expense.percent, 100);
  assert.deepEqual(r.change.income, { diff: -2_000_000, percent: -100 });
  assert.equal(r.bars.length, 7);
});
test('TC-F05-41: báo cáo năm 2026 (năm trước trống)', async () => {
  const r = await get('year', '2026-11-26');
  assert.deepEqual(r.totals, { income: 32_000_000, expense: 6_900_000, net: 25_100_000 });
  assert.deepEqual(r.previousTotals, { income: 0, expense: 0, net: 0 });
  assert.equal(r.change.expense.percent, null);
  assert.equal(r.bars.length, 12);
});
const bad = async (anchor: string) => {
  const r = await svc().getReport({ period: 'month', anchor: D(anchor) });
  assert.equal(r.ok, false);
  return (r as { ok: false; error: { code: string; message: string } }).error;
};
test('TC-F05-42: anchor sau hôm nay → INVALID_ANCHOR', async () => {
  const e = await bad('2026-12-15');
  assert.equal(e.code, 'INVALID_ANCHOR');
  assert.equal(e.message, 'Ngày không hợp lệ.');
});
test('TC-F05-43: anchor không có thật → INVALID_ANCHOR', async () => assert.equal((await bad('2026-02-30')).code, 'INVALID_ANCHOR'));
test('TC-F05-44: anchor trước 2000-01-01 → INVALID_ANCHOR', async () => assert.equal((await bad('1999-12-31')).code, 'INVALID_ANCHOR'));
test('TC-F05-45: tháng 10/2026 → canGoNext = true', async () => {
  const r = await get('month', '2026-10-15');
  assert.deepEqual(r.range, R('2026-10-01', '2026-10-31'));
  assert.equal(r.canGoNext, true);
});
test('TC-F05-46: tháng 01/2000 → canGoPrevious = false', async () =>
  assert.equal((await get('month', '2000-01-10')).canGoPrevious, false));
test('TC-F05-47: tháng 12/2026 là kỳ tương lai nên dùng dữ liệu trống ở tháng 06/2026', async () => {
  // Spec ghi "tháng 12/2026 không có dữ liệu", nhưng 12/2026 sau hôm nay (26/11) nên bị INVALID_ANCHOR.
  // Kiểm cùng ý bằng một tháng trống hợp lệ có đúng 5 đoạn: 06/2026 (1/6 là thứ Hai).
  const r = await get('month', '2026-06-15');
  assert.equal(r.isEmpty, true);
  assert.deepEqual(r.totals, { income: 0, expense: 0, net: 0 });
  assert.deepEqual(r.expenseSlices, []);
  assert.equal(r.bars.length, 5);
});
const sh = (p: 'week' | 'month' | 'year', a: string, d: -1 | 1) => svc().shiftAnchor(p, D(a), d);
test('TC-F05-48: shiftAnchor tuần -1', () => assert.equal(sh('week', '2026-11-26', -1), '2026-11-19'));
test('TC-F05-49: shiftAnchor tháng -1', () => assert.equal(sh('month', '2026-11-26', -1), '2026-10-01'));
test('TC-F05-50: shiftAnchor tháng qua năm', () => assert.equal(sh('month', '2026-01-15', -1), '2025-12-01'));
test('TC-F05-51: shiftAnchor năm +1', () => assert.equal(sh('year', '2026-11-26', 1), '2027-01-01'));
test('TC-F05-52: shiftAnchor tháng +1 từ ngày cuối tháng', () => assert.equal(sh('month', '2026-10-31', 1), '2026-11-01'));

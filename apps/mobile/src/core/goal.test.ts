import { test } from 'node:test';
import assert from 'node:assert/strict';
import { goalPercent, goalStatus, periodsLeft, requiredPerPeriod } from './goal';
import type { BudgetPeriod, IsoDate } from './types';

const D = (s: string) => s as IsoDate;
const FROM = '2026-11-26';
const pl = (deadline: string, period: BudgetPeriod, from = FROM) => periodsLeft(D(from), D(deadline), period);

test('TC-F07-01: tháng đến 2027-05-26 → 6', () => assert.equal(pl('2027-05-26', 'month'), 6));
test('TC-F07-02: tháng đến 2027-05-27 → 7', () => assert.equal(pl('2027-05-27', 'month'), 7));
test('TC-F07-03: tháng đến 2026-11-27 → 1', () => assert.equal(pl('2026-11-27', 'month'), 1));
test('TC-F07-04: tháng đến chính hôm nay → 0', () => assert.equal(pl('2026-11-26', 'month'), 0));
test('TC-F07-05: hạn đã qua → 0', () => assert.equal(pl('2026-11-20', 'month'), 0));
test('TC-F07-06: tuần, 7 ngày → 1', () => assert.equal(pl('2026-12-03', 'week'), 1));
test('TC-F07-07: tuần, 8 ngày → 2', () => assert.equal(pl('2026-12-04', 'week'), 2));
test('TC-F07-08: tuần, 14 ngày → 2', () => assert.equal(pl('2026-12-10', 'week'), 2));
test('TC-F07-09: tuần, 61 ngày → 9', () => assert.equal(pl('2027-01-26', 'week'), 9));
test('TC-F07-10: tháng đến 2027-01-26 → 2', () => assert.equal(pl('2027-01-26', 'month'), 2));
test('TC-F07-11: tuần, 1 ngày → tối thiểu 1', () => assert.equal(pl('2026-11-27', 'week'), 1));
test('TC-F07-12: bắt đầu tương lai 2026-12-01 đến 2027-05-26 → 6', () => assert.equal(pl('2027-05-26', 'month', '2026-12-01'), 6));
test('TC-F07-13: từ 2026-12-01 đến 2027-05-31 → 6', () => assert.equal(pl('2027-05-31', 'month', '2026-12-01'), 6));
test('TC-F07-14: từ 2026-01-31 đến 2026-02-28 → 1 (kẹp cuối tháng)', () => assert.equal(pl('2026-02-28', 'month', '2026-01-31'), 1));
test('TC-F07-15: tháng đến 2027-03-26 → 4', () => assert.equal(pl('2027-03-26', 'month'), 4));

const req = (t: number, s: number, p: number) => requiredPerPeriod(t, s, p);
test('TC-F07-16: 30tr, đã 6tr, 6 kỳ → 4.000.000', () => assert.equal(req(30_000_000, 6_000_000, 6), 4_000_000));
test('TC-F07-17: đã 6.000.001 → vẫn 4.000.000 (làm tròn lên)', () => assert.equal(req(30_000_000, 6_000_001, 6), 4_000_000));
test('TC-F07-18: đã đủ → 0', () => assert.equal(req(30_000_000, 30_000_000, 6), 0));
test('TC-F07-19: đã vượt → 0', () => assert.equal(req(30_000_000, 31_000_000, 6), 0));
test('TC-F07-20: 0 kỳ → toàn bộ phần thiếu', () => assert.equal(req(10_000_000, 3_000_000, 0), 7_000_000));
test('TC-F07-21: 1.000.000 chia 3 kỳ → 333.334', () => assert.equal(req(1_000_000, 0, 3), 333_334));
test('TC-F07-22: 30tr chia 7 kỳ → 4.285.715', () => assert.equal(req(30_000_000, 0, 7), 4_285_715));
test('TC-F07-23: 6tr, đã 4,5tr, 9 kỳ → 166.667', () => assert.equal(req(6_000_000, 4_500_000, 9), 166_667));
test('TC-F07-24: 25tr, đã 8tr, 4 kỳ → 4.250.000', () => assert.equal(req(25_000_000, 8_000_000, 4), 4_250_000));
test('TC-F07-25: 30tr, chưa tích, 6 kỳ → 5.000.000', () => assert.equal(req(30_000_000, 0, 6), 5_000_000));
test('TC-F07-26: 6.500.000/30.000.000 → 21', () => assert.equal(goalPercent(6_500_000, 30_000_000), 21));
test('TC-F07-27: 29.999.999/30.000.000 → 99', () => assert.equal(goalPercent(29_999_999, 30_000_000), 99));
test('TC-F07-28: đủ → 100', () => assert.equal(goalPercent(30_000_000, 30_000_000), 100));
test('TC-F07-29: vượt → 100', () => assert.equal(goalPercent(31_000_000, 30_000_000), 100));
test('TC-F07-30: 0 → 0', () => assert.equal(goalPercent(0, 30_000_000), 0));

const ts = '2026-11-26T03:00:00.000Z';
const st = (achievedAt: string | null, archivedAt: string | null, today: string) =>
  goalStatus({ achievedAt, archivedAt, deadlineOn: D('2027-05-26') }, D(today));
test('TC-F07-31: có archivedAt → archived (ưu tiên hơn achieved)', () => assert.equal(st(ts, ts, '2026-11-26'), 'archived'));
test('TC-F07-32: có achievedAt, quá hạn → achieved', () => assert.equal(st(ts, null, '2027-06-01'), 'achieved'));
test('TC-F07-33: quá hạn, chưa đạt → overdue', () => assert.equal(st(null, null, '2027-05-27'), 'overdue'));
test('TC-F07-34: đúng ngày hạn → active', () => assert.equal(st(null, null, '2027-05-26'), 'active'));
test('TC-F07-35: còn xa hạn → active', () => assert.equal(st(null, null, '2026-11-26'), 'active'));
test('TC-F07-36: goalPercent kẹp cận dưới 0 khi saved âm hoặc target <= 0', () => {
  assert.equal(goalPercent(-500_000, 1_000_000), 0);
  assert.equal(goalPercent(500_000, 0), 0);
});

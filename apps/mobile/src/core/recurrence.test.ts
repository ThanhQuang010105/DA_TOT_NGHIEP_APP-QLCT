import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dueOccurrences, firstOccurrenceOnOrAfter, frequencyLabel, nextOccurrence, occurrenceDate, reminderBody,
} from './recurrence';
import type { Frequency, IsoDate, Vnd } from './types';

const D = (s: string) => s as IsoDate;
const occ = (start: string, f: Frequency, ns: number[]) => ns.map((n) => occurrenceDate(D(start), f, n));

test('TC-F06-01: monthly từ 2026-01-31', () =>
  assert.deepEqual(occ('2026-01-31', 'monthly', [0, 1, 2, 3, 4]), ['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30', '2026-05-31']));
test('TC-F06-02: yearly từ 2028-02-29', () =>
  assert.deepEqual(occ('2028-02-29', 'yearly', [0, 1, 2, 3, 4]), ['2028-02-29', '2029-02-28', '2030-02-28', '2031-02-28', '2032-02-29']));
test('TC-F06-03: weekly từ 2026-11-02', () =>
  assert.deepEqual(occ('2026-11-02', 'weekly', [0, 1, 2]), ['2026-11-02', '2026-11-09', '2026-11-16']));
test('TC-F06-04: 2026-08-31 monthly n=3', () => assert.equal(occurrenceDate(D('2026-08-31'), 'monthly', 3), '2026-11-30'));
test('TC-F06-05: 2026-12-31 monthly n=2', () => assert.equal(occurrenceDate(D('2026-12-31'), 'monthly', 2), '2027-02-28'));

const next = (s: string, f: Frequency, a: string) => nextOccurrence(D(s), f, D(a));
test('TC-F06-06: nextOccurrence monthly sau 02-28', () => assert.equal(next('2026-01-31', 'monthly', '2026-02-28'), '2026-03-31'));
test('TC-F06-07: nextOccurrence monthly sau 03-31', () => assert.equal(next('2026-01-31', 'monthly', '2026-03-31'), '2026-04-30'));
test('TC-F06-08: nextOccurrence yearly sau 2028-02-29', () => assert.equal(next('2028-02-29', 'yearly', '2028-02-29'), '2029-02-28'));
test('TC-F06-09: nextOccurrence yearly sau 2029-02-28', () => assert.equal(next('2028-02-29', 'yearly', '2029-02-28'), '2030-02-28'));
test('TC-F06-10: nextOccurrence weekly sau đúng kỳ', () => assert.equal(next('2026-11-02', 'weekly', '2026-11-02'), '2026-11-09'));
test('TC-F06-11: nextOccurrence weekly sau giữa kỳ', () => assert.equal(next('2026-11-02', 'weekly', '2026-11-05'), '2026-11-09'));

const first = (s: string, f: Frequency, d: string) => firstOccurrenceOnOrAfter(D(s), f, D(d));
test('TC-F06-12: firstOccurrenceOnOrAfter 2026-08-31 monthly → 2026-11-30', () => assert.equal(first('2026-08-31', 'monthly', '2026-11-26'), '2026-11-30'));
test('TC-F06-13: bằng nhau thì lấy chính nó', () => assert.equal(first('2026-11-26', 'monthly', '2026-11-26'), '2026-11-26'));
test('TC-F06-14: bắt đầu ở tương lai', () => assert.equal(first('2026-12-05', 'weekly', '2026-11-26'), '2026-12-05'));

const TODAY = D('2026-11-26');
const due = (startOn: string, frequency: Frequency, nextDueOn: string, endOn: string | null = null, cap = 60) =>
  dueOccurrences({ startOn: D(startOn), frequency, nextDueOn: D(nextDueOn), endOn: endOn ? D(endOn) : null, today: TODAY, cap });

test('TC-F06-15: monthly từ 08-31 → 3 kỳ, con trỏ 11-30', () =>
  assert.deepEqual(due('2026-08-31', 'monthly', '2026-08-31'), { dues: ['2026-08-31', '2026-09-30', '2026-10-31'], nextPointer: '2026-11-30' }));
test('TC-F06-16: con trỏ 11-30 → không có kỳ', () =>
  assert.deepEqual(due('2026-08-31', 'monthly', '2026-11-30'), { dues: [], nextPointer: '2026-11-30' }));
test('TC-F06-17: weekly cap 3', () =>
  assert.deepEqual(due('2026-10-05', 'weekly', '2026-10-05', null, 3), { dues: ['2026-10-05', '2026-10-12', '2026-10-19'], nextPointer: '2026-10-26' }));
test('TC-F06-18: weekly cap 60 → 8 kỳ', () =>
  assert.deepEqual(due('2026-10-05', 'weekly', '2026-10-05'), {
    dues: ['2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26', '2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23'],
    nextPointer: '2026-11-30',
  }));
test('TC-F06-19: có endOn 04-30', () =>
  assert.deepEqual(due('2026-01-31', 'monthly', '2026-01-31', '2026-04-30'), {
    dues: ['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30'],
    nextPointer: '2026-05-31',
  }));
test('TC-F06-20: weekly từ 2024-11-27, 60 kỳ đầu', () => {
  const r = due('2024-11-27', 'weekly', '2024-11-27');
  assert.equal(r.dues.length, 60);
  assert.equal(r.dues[59], '2026-01-14');
  assert.equal(r.nextPointer, '2026-01-21');
});
test('TC-F06-21: tiếp theo, 45 kỳ', () => {
  const r = due('2024-11-27', 'weekly', '2026-01-21');
  assert.equal(r.dues.length, 45);
  assert.equal(r.dues[44], '2026-11-25');
  assert.equal(r.nextPointer, '2026-12-02');
});
test('TC-F06-22: kỳ ở tương lai', () =>
  assert.deepEqual(due('2026-11-30', 'monthly', '2026-11-30'), { dues: [], nextPointer: '2026-11-30' }));
test('TC-F06-23: endOn nhỏ hơn nextDueOn (đã kết thúc)', () =>
  assert.deepEqual(due('2026-01-31', 'monthly', '2026-05-31', '2026-04-30'), { dues: [], nextPointer: '2026-05-31' }));
test('TC-F06-24: yearly kỳ đúng hôm nay vẫn tính', () =>
  assert.deepEqual(due('2026-11-26', 'yearly', '2026-11-26'), { dues: ['2026-11-26'], nextPointer: '2027-11-26' }));

test('TC-F06-25: nhắc trước 0 ngày', () =>
  assert.equal(reminderBody({ remindDaysBefore: 0, dueOn: D('2026-11-28'), amount: 3_500_000 as Vnd }), 'Hôm nay đến hạn 3.500.000đ.'));
test('TC-F06-26: nhắc trước 1 ngày', () =>
  assert.equal(reminderBody({ remindDaysBefore: 1, dueOn: D('2026-11-28'), amount: 3_500_000 as Vnd }), 'Ngày mai đến hạn 3.500.000đ.'));
test('TC-F06-27: nhắc trước 2 ngày', () =>
  assert.equal(reminderBody({ remindDaysBefore: 2, dueOn: D('2026-11-28'), amount: 3_500_000 as Vnd }), '2 ngày nữa đến hạn (28/11): 3.500.000đ.'));
test('TC-F06-28: nhắc trước 7 ngày', () =>
  assert.equal(reminderBody({ remindDaysBefore: 7, dueOn: D('2026-12-05'), amount: 260_000 as Vnd }), '7 ngày nữa đến hạn (05/12): 260.000đ.'));
test('TC-F06-29: nhãn weekly Thứ Hai', () => assert.equal(frequencyLabel('weekly', D('2026-11-02')), 'Hàng tuần · Thứ Hai'));
test('TC-F06-30: nhãn weekly Chủ nhật', () => assert.equal(frequencyLabel('weekly', D('2026-11-08')), 'Hàng tuần · Chủ nhật'));
test('TC-F06-31: nhãn monthly ngày 31', () => assert.equal(frequencyLabel('monthly', D('2026-01-31')), 'Hàng tháng · ngày 31'));
test('TC-F06-32: nhãn yearly 29/02', () => assert.equal(frequencyLabel('yearly', D('2028-02-29')), 'Hàng năm · 29/02'));

test('F06-EXTRA-01: nextOccurrence với after trước startOn trả startOn; ước lượng không bỏ sót kỳ (so với tính tuần tự)', () => {
  assert.equal(next('2026-11-02', 'weekly', '2026-01-01'), '2026-11-02');
  for (const f of ['weekly', 'monthly', 'yearly'] as Frequency[]) {
    for (const start of ['2026-01-31', '2028-02-29', '2026-11-02']) {
      let prev = start as IsoDate;
      for (let n = 1; n < 40; n++) {
        const expected = occurrenceDate(D(start), f, n);
        assert.equal(nextOccurrence(D(start), f, prev), expected, `${f} ${start} n=${n}`);
        prev = expected;
      }
    }
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildReminderPlans } from './reminderPlans';
import { FIXED_NOW } from '@/test-support/fakes';
import { makeRule, r1, r2 } from '@/test-support/recurring';
import { addDays } from '@/core/date';
import { nextOccurrence } from '@/core/recurrence';
import type { IsoDate, Vnd } from '@/core/types';

const P = { nowDate: '2026-11-26' as IsoDate, nowHour: 8, hour: 9, enabled: true };

test('TC-F06-90: r2 có 3 kế hoạch đúng khóa, ngày bắn, tiêu đề và nội dung', () => {
  const plans = buildReminderPlans([r2()], P);
  assert.deepEqual(plans.map((p) => [p.key, p.fireOn, p.hour]), [
    ['bill:r2:2026-11-28', '2026-11-26', 9],
    ['bill:r2:2026-12-28', '2026-12-26', 9],
    ['bill:r2:2027-01-28', '2027-01-26', 9],
  ]);
  assert.equal(plans[0].title, 'Nhắc thanh toán: Tiền nhà');
  assert.equal(plans[0].body, '2 ngày nữa đến hạn (28/11): 3.500.000đ.');
});
test('TC-F06-91: nowHour = 10 → bỏ kế hoạch fireOn hôm nay (đã qua giờ)', () => {
  const plans = buildReminderPlans([r2()], { ...P, nowHour: 10 });
  assert.equal(plans.length, 2);
  assert.equal(plans[0].key, 'bill:r2:2026-12-28');
});
test('TC-F06-92: enabled = false → []', () => assert.deepEqual(buildReminderPlans([r2()], { ...P, enabled: false }), []));
test('TC-F06-93: quy tắc auto không có kế hoạch', () => assert.deepEqual(buildReminderPlans([r1()], P), []));
test('TC-F06-94: paused, đã xóa, finished không có kế hoạch', () => {
  const rules = [
    makeRule({ id: 'p', pausedAt: FIXED_NOW }),
    makeRule({ id: 'd', deletedAt: FIXED_NOW }),
    makeRule({ id: 'f', endOn: '2026-11-01' as IsoDate }),
  ];
  assert.deepEqual(buildReminderPlans(rules, P), []);
});
test('TC-F06-95: endOn 2026-12-31 → còn 2 kế hoạch', () => {
  const plans = buildReminderPlans([makeRule({ id: 'r2', name: 'Tiền nhà', endOn: '2026-12-31' as IsoDate })], P);
  assert.deepEqual(plans.map((p) => p.key), ['bill:r2:2026-11-28', 'bill:r2:2026-12-28']);
});
test('TC-F06-96: 90 kế hoạch → giữ đúng 50 kế hoạch sớm nhất theo fireOn tăng dần', () => {
  const rules = Array.from({ length: 30 }, (_, i) =>
    makeRule({
      id: `r${String(i).padStart(2, '0')}`, name: `Q${i}`, remindDaysBefore: 1,
      startOn: addDays('2026-12-01' as IsoDate, i), nextDueOn: addDays('2026-12-01' as IsoDate, i),
    }),
  );
  const plans = buildReminderPlans(rules, P);
  assert.equal(plans.length, 50);
  const sorted = [...plans].sort((a, b) => (a.fireOn < b.fireOn ? -1 : a.fireOn > b.fireOn ? 1 : 0));
  assert.deepEqual(plans.map((p) => p.fireOn), sorted.map((p) => p.fireOn));
  // Mọi kế hoạch bị loại phải bắn không sớm hơn kế hoạch muộn nhất được giữ
  const all: string[] = [];
  for (const r of rules) {
    let d = r.nextDueOn;
    for (let i = 0; i < 3; i++) {
      all.push(addDays(d, -1));
      d = nextOccurrence(r.startOn, r.frequency, d);
    }
  }
  assert.equal(all.length, 90);
  const cutoff = plans[49].fireOn;
  assert.equal(all.filter((f) => f < cutoff).length <= 50, true);
});
test('TC-F06-97: remindDaysBefore 0 → bắn đúng ngày đến hạn, nội dung "Hôm nay…"', () => {
  const plans = buildReminderPlans([makeRule({ id: 'r2', name: 'Tiền nhà', remindDaysBefore: 0, amount: 3_500_000 as Vnd })], P);
  assert.equal(plans[0].fireOn, '2026-11-28');
  assert.equal(plans[0].body, 'Hôm nay đến hạn 3.500.000đ.');
});

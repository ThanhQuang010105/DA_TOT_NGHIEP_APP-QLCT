import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateContributionDraft, validateGoalDraft } from './validateGoal';
import type { CreateContributionInput, CreateGoalInput } from '../types';
import type { IsoDate } from '@/core/types';

const today = '2026-11-26' as IsoDate;
type G = Omit<CreateGoalInput, 'id'>;
const base = (): G => ({ name: 'Mua laptop', targetAmount: 30_000_000, startOn: '2026-11-26', deadlineOn: '2027-05-26', period: 'month' });
const codes = (d: Partial<G>, existing?: { deadlineOn: IsoDate; startOn?: IsoDate }) =>
  Object.fromEntries(Object.entries(validateGoalDraft({ ...base(), ...d }, { today, existing })).map(([k, v]) => [k, v.code]));

test('TC-F07-36: hợp lệ → {}', () => assert.deepEqual(codes({}), {}));
test('TC-F07-37: name rỗng', () => assert.deepEqual(codes({ name: '' }), { name: 'GOAL_NAME_REQUIRED' }));
test('TC-F07-38: name 41 ký tự', () => assert.deepEqual(codes({ name: 'a'.repeat(41) }), { name: 'GOAL_NAME_TOO_LONG' }));
test('TC-F07-39: targetAmount null', () => assert.deepEqual(codes({ targetAmount: null }), { targetAmount: 'GOAL_TARGET_REQUIRED' }));
test('TC-F07-40: targetAmount 0', () => assert.deepEqual(codes({ targetAmount: 0 }), { targetAmount: 'GOAL_TARGET_NOT_POSITIVE' }));
test('TC-F07-41: targetAmount quá lớn', () =>
  assert.deepEqual(codes({ targetAmount: 100000000000 }), { targetAmount: 'GOAL_TARGET_TOO_LARGE' }));
test('TC-F07-42: deadlineOn = hôm nay khi tạo mới', () =>
  assert.deepEqual(codes({ deadlineOn: '2026-11-26' }), { deadlineOn: 'GOAL_DEADLINE_NOT_FUTURE' }));
test('TC-F07-43: deadlineOn 3.650 ngày sau hợp lệ', () => assert.deepEqual(codes({ deadlineOn: '2036-11-23' }), {}));
test('TC-F07-44: deadlineOn 3.651 ngày sau', () =>
  assert.deepEqual(codes({ deadlineOn: '2036-11-24' }), { deadlineOn: 'GOAL_DEADLINE_TOO_FAR' }));
test('TC-F07-45: startOn = deadlineOn', () =>
  assert.deepEqual(codes({ startOn: '2027-05-26', deadlineOn: '2027-05-26' }), { startOn: 'GOAL_START_AFTER_DEADLINE' }));
test('TC-F07-46: startOn 2026-02-30', () => assert.deepEqual(codes({ startOn: '2026-02-30' }), { startOn: 'DATE_INVALID' }));
test('TC-F07-47: startOn 1999-12-31', () => assert.deepEqual(codes({ startOn: '1999-12-31' }), { startOn: 'DATE_TOO_OLD' }));
test("TC-F07-48: period 'year'", () => assert.deepEqual(codes({ period: 'year' as never }), { period: 'GOAL_PERIOD_INVALID' }));
// Hai TC dưới đây trong spec chỉ ghi `deadlineOn`; bản hợp lệ có startOn = hôm nay > deadline, nên test dùng
// startOn sớm hơn (2026-10-06) để cô lập đúng điều cần kiểm: thời hạn không đổi thì không phải "sau hôm nay".
test('TC-F07-49: sửa, thời hạn quá khứ không đổi → hợp lệ', () =>
  assert.deepEqual(codes({ startOn: '2026-10-06', deadlineOn: '2026-11-06' }, { deadlineOn: '2026-11-06' as IsoDate }), {}));
test('TC-F07-50: sửa, đổi thời hạn sang ngày quá khứ → GOAL_DEADLINE_NOT_FUTURE', () =>
  assert.deepEqual(codes({ startOn: '2026-10-06', deadlineOn: '2026-11-20' }, { deadlineOn: '2026-11-06' as IsoDate }), {
    deadlineOn: 'GOAL_DEADLINE_NOT_FUTURE',
  }));
test('TC-F07-51: ba trường cùng lỗi', () =>
  assert.deepEqual(Object.keys(codes({ name: '', targetAmount: 0, period: 'x' as never })).sort(), ['name', 'period', 'targetAmount']));

type C = Omit<CreateContributionInput, 'id' | 'goalId'>;
const cbase = (): C => ({ kind: 'deposit', amount: 6_000_000, contributedOn: '2026-11-26', note: null });
const ccodes = (d: Partial<C>, saved = 0) =>
  Object.fromEntries(Object.entries(validateContributionDraft({ ...cbase(), ...d }, { today, saved })).map(([k, v]) => [k, v.code]));

test('TC-F07-52: nạp hợp lệ', () => assert.deepEqual(ccodes({}), {}));
test('TC-F07-53: amount null', () => assert.deepEqual(ccodes({ amount: null }), { amount: 'AMOUNT_REQUIRED' }));
test('TC-F07-54: amount 0', () => assert.deepEqual(ccodes({ amount: 0 }), { amount: 'AMOUNT_NOT_POSITIVE' }));
test('TC-F07-55: rút đúng bằng số đã tích', () => assert.deepEqual(ccodes({ kind: 'withdraw', amount: 6_500_000 }, 6_500_000), {}));
test('TC-F07-56: rút vượt số đã tích → thông báo có số đã tích', () => {
  const r = validateContributionDraft({ ...cbase(), kind: 'withdraw', amount: 6_500_001 }, { today, saved: 6_500_000 });
  assert.equal(r.amount?.code, 'GOAL_WITHDRAW_EXCEEDS');
  assert.equal(r.amount?.message, 'Số rút vượt số đã tích (6.500.000đ).');
});
test('TC-F07-57: ngày tương lai', () => assert.deepEqual(ccodes({ contributedOn: '2026-11-27' }), { contributedOn: 'DATE_IN_FUTURE' }));
test('TC-F07-58: ghi chú 201 ký tự', () => assert.deepEqual(ccodes({ note: 'a'.repeat(201) }), { note: 'NOTE_TOO_LONG' }));
test('F07-EXTRA-01: nạp không bị giới hạn bởi số đã tích', () => assert.deepEqual(ccodes({ amount: 99_999_999_999 }, 0), {}));
test('F07-EXTRA-02: tạo mới với startOn trước hôm nay → GOAL_START_IN_PAST', () =>
  assert.deepEqual(codes({ startOn: '2026-11-25' }), { startOn: 'GOAL_START_IN_PAST' }));
test('F07-EXTRA-03: sửa, giữ nguyên startOn quá khứ → hợp lệ; đổi sang ngày quá khứ khác → GOAL_START_IN_PAST', () => {
  assert.deepEqual(
    codes({ startOn: '2026-10-06' }, { startOn: '2026-10-06' as IsoDate, deadlineOn: '2027-05-26' as IsoDate }),
    {},
  );
  assert.deepEqual(
    codes({ startOn: '2026-11-20' }, { startOn: '2026-10-06' as IsoDate, deadlineOn: '2027-05-26' as IsoDate }),
    { startOn: 'GOAL_START_IN_PAST' },
  );
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateRecurringDraft } from './validateRecurring';
import type { CreateRecurringInput, RecurringValidationContext } from '../types';
import type { IsoDate } from '@/core/types';

type Draft = Omit<CreateRecurringInput, 'id'>;
const base = (): Draft => ({
  name: 'Tiền nhà', kind: 'expense', walletId: 'w1', categoryId: 'c1', amount: 3_500_000, note: null,
  frequency: 'monthly', startOn: '2026-11-28', endOn: null, mode: 'remind', remindDaysBefore: 2,
});
const ctx0 = (): RecurringValidationContext => ({
  today: '2026-11-26' as IsoDate, wallet: { archived: false }, category: { kind: 'expense', archived: false },
});
const codes = (d: Partial<Draft>, c: Partial<RecurringValidationContext> = {}) =>
  Object.fromEntries(Object.entries(validateRecurringDraft({ ...base(), ...d }, { ...ctx0(), ...c })).map(([k, v]) => [k, v.code]));

test('TC-F06-33: bản hợp lệ → {}', () => assert.deepEqual(codes({}), {}));
test('TC-F06-34: name rỗng', () => assert.deepEqual(codes({ name: '' }), { name: 'RECURRING_NAME_REQUIRED' }));
test('TC-F06-35: name 41 ký tự', () => assert.deepEqual(codes({ name: 'a'.repeat(41) }), { name: 'RECURRING_NAME_TOO_LONG' }));
test('TC-F06-36: amount 0', () => assert.deepEqual(codes({ amount: 0 }), { amount: 'AMOUNT_NOT_POSITIVE' }));
test('TC-F06-37: startOn 367 ngày trước', () => assert.deepEqual(codes({ startOn: '2025-11-24' }), { startOn: 'RECURRING_START_TOO_OLD' }));
test('TC-F06-38: startOn 366 ngày trước là biên hợp lệ', () => assert.deepEqual(codes({ startOn: '2025-11-25' }), {}));
test('TC-F06-39: startOn 3.650 ngày sau là biên hợp lệ', () => assert.deepEqual(codes({ startOn: '2036-11-23' }), {}));
test('TC-F06-40: startOn 3.651 ngày sau', () => assert.deepEqual(codes({ startOn: '2036-11-24' }), { startOn: 'RECURRING_START_TOO_FAR' }));
test('TC-F06-41: startOn hôm nay', () => assert.deepEqual(codes({ startOn: '2026-11-26' }), {}));
test('TC-F06-42: startOn 2026-02-30', () => assert.deepEqual(codes({ startOn: '2026-02-30' }), { startOn: 'DATE_INVALID' }));
test('TC-F06-43: endOn trước startOn', () =>
  assert.deepEqual(codes({ endOn: '2026-11-27' }), { endOn: 'RECURRING_END_BEFORE_START' }));
test('TC-F06-44: endOn = startOn', () => assert.deepEqual(codes({ endOn: '2026-11-28' }), {}));
test("TC-F06-45: mode 'daily'", () => assert.deepEqual(codes({ mode: 'daily' as never }), { mode: 'RECURRING_MODE_INVALID' }));
test('TC-F06-46: remind với remindDaysBefore 8', () =>
  assert.deepEqual(codes({ remindDaysBefore: 8 }), { remindDaysBefore: 'RECURRING_REMIND_INVALID' }));
test('TC-F06-47: auto với remindDaysBefore 99 vẫn hợp lệ', () => assert.deepEqual(codes({ mode: 'auto', remindDaysBefore: 99 }), {}));
test("TC-F06-48: frequency 'daily'", () =>
  assert.deepEqual(codes({ frequency: 'daily' as never }), { frequency: 'RECURRING_FREQUENCY_INVALID' }));
test('TC-F06-49: ví đã lưu trữ → WALLET_ARCHIVED; giữ nguyên khi sửa thì hợp lệ', () => {
  assert.deepEqual(codes({}, { wallet: { archived: true } }), { walletId: 'WALLET_ARCHIVED' });
  assert.deepEqual(codes({}, { wallet: { archived: true }, existing: { walletId: 'w1', categoryId: 'c1' } }), {});
});
test('TC-F06-50: hạng mục khác loại', () =>
  assert.deepEqual(codes({}, { category: { kind: 'income', archived: false } }), { categoryId: 'CATEGORY_KIND_MISMATCH' }));
test('TC-F06-51: nhiều lỗi cùng lúc', () =>
  assert.deepEqual(Object.keys(codes({ name: '', amount: null, frequency: 'x' as never })).sort(), ['amount', 'frequency', 'name']));

test('F06-EXTRA-02: thông báo tiếng Việt đi kèm', () => {
  const e = validateRecurringDraft({ ...base(), startOn: '2025-11-24', endOn: '2025-11-01' }, ctx0());
  assert.equal(e.startOn?.message, 'Ngày bắt đầu không được trước hơn 1 năm.');
  assert.equal(e.endOn?.message, 'Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.');
});

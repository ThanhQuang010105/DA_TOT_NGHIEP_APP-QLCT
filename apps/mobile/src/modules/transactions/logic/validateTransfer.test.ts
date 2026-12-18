import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateTransferDraft } from './validateTransfer';
import type { CreateTransferInput, TransferValidationContext } from '../types';
import type { IsoDate } from '@/core/types';

type Draft = Omit<CreateTransferInput, 'id'>;
const base = (): Draft => ({ fromWalletId: 'w_mb', toWalletId: 'w_cash', amount: 1000000, occurredOn: '2026-11-12', note: null });
const ctx0 = (): TransferValidationContext => ({
  today: '2026-11-26' as IsoDate, from: { archived: false }, to: { archived: false },
});
const run = (d: Partial<Draft>, c: Partial<TransferValidationContext> = {}) =>
  validateTransferDraft({ ...base(), ...d }, { ...ctx0(), ...c });
const codes = (d: Partial<Draft>, c: Partial<TransferValidationContext> = {}) =>
  Object.fromEntries(Object.entries(run(d, c)).map(([k, v]) => [k, v.code]));

test('TC-F03-23: hợp lệ → {}', () => assert.deepEqual(codes({}), {}));
test('TC-F03-24: fromWalletId null', () => {
  assert.deepEqual(codes({ fromWalletId: null }), { fromWalletId: 'WALLET_REQUIRED' });
  assert.equal(run({ fromWalletId: null }).fromWalletId?.message, 'Vui lòng chọn ví nguồn.');
});
test('TC-F03-25: toWalletId null', () => {
  assert.deepEqual(codes({ toWalletId: null }), { toWalletId: 'WALLET_REQUIRED' });
  assert.equal(run({ toWalletId: null }).toWalletId?.message, 'Vui lòng chọn ví đích.');
});
test('TC-F03-26: hai ví cùng id', () => {
  const r = run({ fromWalletId: 'w_mb', toWalletId: 'w_mb' });
  assert.equal(r.toWalletId?.code, 'TRANSFER_SAME_WALLET');
  assert.equal(r.toWalletId?.message, 'Ví nguồn và ví đích phải khác nhau.');
});
test('TC-F03-27: ví nguồn không tìm thấy', () =>
  assert.deepEqual(codes({}, { from: null }), { fromWalletId: 'WALLET_NOT_FOUND' }));
test('TC-F03-28: ví đích đã lưu trữ', () =>
  assert.deepEqual(codes({}, { to: { archived: true } }), { toWalletId: 'WALLET_ARCHIVED' }));
test('TC-F03-29: ví nguồn đã lưu trữ nhưng giữ nguyên khi sửa', () =>
  assert.equal(
    run({}, { from: { archived: true }, existing: { fromWalletId: 'w_mb', toWalletId: 'w_cash' } }).fromWalletId,
    undefined,
  ));
test('TC-F03-30: ví nguồn đã lưu trữ và đổi sang ví khác', () =>
  assert.equal(
    run({}, { from: { archived: true }, existing: { fromWalletId: 'w_khac', toWalletId: 'w_cash' } }).fromWalletId?.code,
    'WALLET_ARCHIVED',
  ));
test('TC-F03-31: amount null', () => assert.deepEqual(codes({ amount: null }), { amount: 'AMOUNT_REQUIRED' }));
test('TC-F03-32: amount 0', () => assert.deepEqual(codes({ amount: 0 }), { amount: 'AMOUNT_NOT_POSITIVE' }));
test('TC-F03-33: amount quá lớn', () =>
  assert.deepEqual(codes({ amount: 100000000000 }), { amount: 'AMOUNT_TOO_LARGE' }));
test('TC-F03-34: ngày tương lai', () =>
  assert.deepEqual(codes({ occurredOn: '2026-11-27' }), { occurredOn: 'DATE_IN_FUTURE' }));
test('TC-F03-35: ghi chú 201 ký tự', () =>
  assert.deepEqual(codes({ note: 'a'.repeat(201) }), { note: 'NOTE_TOO_LONG' }));
test('TC-F03-36: bốn trường cùng lỗi', () =>
  assert.deepEqual(codes({ fromWalletId: null, toWalletId: null, amount: 0, occurredOn: '2026-02-30' }), {
    fromWalletId: 'WALLET_REQUIRED',
    toWalletId: 'WALLET_REQUIRED',
    amount: 'AMOUNT_NOT_POSITIVE',
    occurredOn: 'DATE_INVALID',
  }));

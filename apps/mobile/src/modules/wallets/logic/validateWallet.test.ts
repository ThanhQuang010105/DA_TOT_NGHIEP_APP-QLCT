import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { WalletType } from '@/core/types';
import { validateWalletDraft } from './validateWallet';

const base = { name: 'Ví', type: 'cash' as WalletType, initialBalance: null, color: '#2E7D32' };

test("TC-F03-15: name = '' → WALLET_NAME_REQUIRED, value = null", () => {
  const r = validateWalletDraft({ ...base, name: '' });
  assert.equal(r.errors.name?.code, 'WALLET_NAME_REQUIRED');
  assert.equal(r.errors.name?.message, 'Vui lòng nhập tên ví.');
  assert.equal(r.value, null);
});
test("TC-F03-16: name = '   ' → WALLET_NAME_REQUIRED", () => {
  assert.equal(validateWalletDraft({ ...base, name: '   ' }).errors.name?.code, 'WALLET_NAME_REQUIRED');
});
test('TC-F03-17: name 40 chữ a → không có lỗi name', () => {
  assert.equal(validateWalletDraft({ ...base, name: 'a'.repeat(40) }).errors.name, undefined);
});
test('TC-F03-18: name 41 chữ a → WALLET_NAME_TOO_LONG', () => {
  const r = validateWalletDraft({ ...base, name: 'a'.repeat(41) });
  assert.equal(r.errors.name?.code, 'WALLET_NAME_TOO_LONG');
  assert.equal(r.errors.name?.message, 'Tên ví tối đa 40 ký tự.');
});
test("TC-F03-19: type = 'crypto' → WALLET_TYPE_INVALID", () => {
  const r = validateWalletDraft({ ...base, type: 'crypto' as WalletType });
  assert.equal(r.errors.type?.code, 'WALLET_TYPE_INVALID');
});
test("TC-F03-20: color = '#123456' → WALLET_COLOR_INVALID", () => {
  assert.equal(validateWalletDraft({ ...base, color: '#123456' }).errors.color?.code, 'WALLET_COLOR_INVALID');
});
test('TC-F03-21: đầu vào hợp lệ được chuẩn hóa', () => {
  const r = validateWalletDraft({ name: '  Tiền   mặt ', type: 'cash', initialBalance: null, color: '#2e7d32' });
  assert.deepEqual(r.errors, {});
  assert.deepEqual(r.value, {
    name: 'Tiền mặt',
    nameKey: 'tiền mặt',
    type: 'cash',
    initialBalance: 0,
    color: '#2E7D32',
  });
});
test('TC-F03-22: cả bốn trường cùng lỗi', () => {
  const r = validateWalletDraft({ name: '', type: 'x' as WalletType, initialBalance: -5, color: 'red' });
  assert.deepEqual(Object.keys(r.errors).sort(), ['color', 'initialBalance', 'name', 'type']);
  assert.equal(r.value, null);
});

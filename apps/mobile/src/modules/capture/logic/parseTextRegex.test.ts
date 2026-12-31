import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { IsoDate } from '@/core/types';
import type { CaptureCategoryOption, TextWalletOption } from '../types';
import { parseTextWithRules } from './parseTextRegex';

const TODAY = '2026-12-30' as IsoDate;
const WALLETS: TextWalletOption[] = [
  { id: 'w_cash', name: 'Tiền mặt', type: 'cash' },
  { id: 'w_vcb', name: 'Vietcombank', type: 'bank' },
  { id: 'w_momo', name: 'MoMo', type: 'e_wallet' },
];
const CATEGORIES: CaptureCategoryOption[] = [
  { id: 'cat_food', code: 'food_drink', name: 'Ăn uống', kind: 'expense' },
  { id: 'cat_transport', code: 'transport', name: 'Di chuyển', kind: 'expense' },
  { id: 'cat_other_exp', code: 'other_expense', name: 'Khác', kind: 'expense' },
  { id: 'cat_salary', code: 'salary', name: 'Lương', kind: 'income' },
  { id: 'cat_other_inc', code: 'other_income', name: 'Khác', kind: 'income' },
];

test('F08-REGEX-01: tách 1 câu tự nhiên gán độ tin cậy thấp và dùng ngày mặc định hôm nay', () => {
  const items = parseTextWithRules({
    text: 'trưa nay ăn cơm tấm 45k',
    wallets: WALLETS,
    categories: CATEGORIES,
    defaultWalletId: 'w_cash',
    today: TODAY,
  });
  assert.equal(items.length, 1);
  assert.equal(items[0].amount, 45_000);
  assert.equal(items[0].kind, 'expense');
  assert.equal(items[0].categoryId, 'cat_food');
  assert.equal(items[0].walletId, 'w_cash');
  assert.equal(items[0].occurredOn, TODAY);
  assert.equal(items[0].lowConfidence, true);
  assert.equal(items[0].usedFallback, true);
});

test('F08-REGEX-02: tách nhiều khoản trong 1 tin nhắn', () => {
  const items = parseTextWithRules({
    text: 'cà phê 30k với gửi xe 5k',
    wallets: WALLETS,
    categories: CATEGORIES,
    defaultWalletId: 'w_cash',
    today: TODAY,
  });
  assert.equal(items.length, 2);
  assert.deepEqual(items.map((i) => i.amount), [30_000, 5_000]);
  assert.deepEqual(items.map((i) => i.categoryId), ['cat_food', 'cat_transport']);
});

test('F08-REGEX-03: tách SMS ngân hàng VCB giữ mã tham chiếu và gán ví Vietcombank', () => {
  const items = parseTextWithRules({
    text: 'VCB TK ***789 -150,000VND ND: HIGHLANDS COFFEE FT26364123456',
    wallets: WALLETS,
    categories: CATEGORIES,
    defaultWalletId: 'w_cash',
    today: TODAY,
  });
  assert.equal(items.length, 1);
  assert.equal(items[0].amount, 150_000);
  assert.equal(items[0].kind, 'expense');
  assert.equal(items[0].walletId, 'w_vcb');
  assert.equal(items[0].categoryId, 'cat_food');
  assert.equal(items[0].bankRefCode, 'FT26364123456');
});

test('F08-REGEX-04: ngày hôm qua được trừ đúng, ngày tương lai bị kẹp về hôm nay', () => {
  const yday = parseTextWithRules({
    text: 'hôm qua ăn phở 50k',
    wallets: WALLETS,
    categories: CATEGORIES,
    defaultWalletId: 'w_cash',
    today: TODAY,
  });
  assert.equal(yday[0].occurredOn, '2026-12-29');
  assert.equal(yday[0].dateClampedFromFuture, false);

  const future = parseTextWithRules({
    text: 'ngày 31/12/2026 trả tiền mạng 200k',
    wallets: WALLETS,
    categories: CATEGORIES,
    defaultWalletId: 'w_cash',
    today: TODAY,
  });
  assert.equal(future[0].occurredOn, TODAY);
  assert.equal(future[0].dateClampedFromFuture, true);
});

test('F08-REGEX-05: tin nhắn không chứa số tiền trả mảng rỗng', () => {
  const items = parseTextWithRules({
    text: 'hôm nay trời đẹp quá bạn ơi',
    wallets: WALLETS,
    categories: CATEGORIES,
    defaultWalletId: 'w_cash',
    today: TODAY,
  });
  assert.equal(items.length, 0);
});

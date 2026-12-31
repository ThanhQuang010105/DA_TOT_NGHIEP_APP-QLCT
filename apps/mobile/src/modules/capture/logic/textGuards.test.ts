import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vnd } from '@/core/types';
import type { TextWalletOption } from '../types';
import { detectSuspectedTransfer, detectUnusualAmount } from './textGuards';

const WALLETS: TextWalletOption[] = [
  { id: 'w_vcb', name: 'VCB', type: 'bank' },
  { id: 'w_momo', name: 'MoMo', type: 'e_wallet' },
  { id: 'w_cash', name: 'Tiền mặt', type: 'cash' },
];

test('F08-GUARD-01: Q6 phát hiện nghi chuyển ví nội bộ và gợi ý ví nguồn / đích', () => {
  const s = detectSuspectedTransfer({
    text: 'chuyển 2 triệu từ VCB sang MoMo',
    wallets: WALLETS,
  });
  assert.ok(s);
  assert.equal(s.canTransfer, true);
  assert.equal(s.suggestedFromWalletId, 'w_vcb');
  assert.equal(s.suggestedToWalletId, 'w_momo');
});

test('F08-GUARD-02: Q6 với 1 ví hoạt động vẫn cảnh báo nhưng đặt canTransfer = false', () => {
  const s = detectSuspectedTransfer({
    text: 'chuyển ví 500k',
    wallets: [WALLETS[0]],
  });
  assert.ok(s);
  assert.equal(s.canTransfer, false);
});

test('F08-GUARD-03: giao dịch chi tiêu bình thường không kích hoạt Q6', () => {
  assert.equal(detectSuspectedTransfer({ text: 'ăn phở 50k', wallets: WALLETS }), null);
});

test('F08-GUARD-04: Q7 chỉ kích hoạt khi count >= 3 và số tiền > 10 lần trung bình', () => {
  // Dưới 3 giao dịch lịch sử -> không cảnh báo
  assert.equal(
    detectUnusualAmount(vnd(1_000_000), { categoryId: 'cat_food', count: 2, totalAmount: vnd(100_000), avgAmount: vnd(50_000) }),
    null,
  );
  // Đúng bằng 10x (500.000 với TB 50.000) -> không cảnh báo
  assert.equal(
    detectUnusualAmount(vnd(500_000), { categoryId: 'cat_food', count: 3, totalAmount: vnd(150_000), avgAmount: vnd(50_000) }),
    null,
  );
  // Lớn hơn 10x (600.000 với TB 50.000) -> cảnh báo 2 bước
  const w = detectUnusualAmount(vnd(600_000), { categoryId: 'cat_food', count: 3, totalAmount: vnd(150_000), avgAmount: vnd(50_000) });
  assert.ok(w);
  assert.equal(w.count, 3);
  assert.equal(w.avgAmount, 50_000);
  assert.equal(w.ratio, 12);
});

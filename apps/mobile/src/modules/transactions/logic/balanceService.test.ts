import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBalanceService } from './balanceService';
import { FIXED_NOW, FakeWalletRepo, makeWallet } from '@/test-support/fakes';
import type { FlowTotals } from '../types';
import type { Vnd } from '@/core/types';

const flow = (walletId: string, income: number, expense: number, transferIn: number, transferOut: number): FlowTotals => ({
  walletId, income, expense, transferIn, transferOut,
});
const walletList = (extra = true) =>
  new FakeWalletRepo([
    makeWallet({ id: 'w_cash', name: 'Tiền mặt', sortOrder: 1, initialBalance: 1_000_000 as Vnd }),
    makeWallet({ id: 'w_mb', name: 'MB Bank', sortOrder: 2, initialBalance: 5_000_000 as Vnd }),
    ...(extra ? [makeWallet({ id: 'w_old', name: 'Ví cũ', sortOrder: 3, initialBalance: 200_000 as Vnd, archivedAt: FIXED_NOW })] : []),
  ]);
const svcWith = (totals: FlowTotals[], wallets = walletList()) =>
  createBalanceService({
    repo: { getFlowTotalsByWallet: async () => totals },
    wallets: { listAllWallets: () => wallets.list(true) },
  });
const base = [flow('w_cash', 0, 50_000, 1_000_000, 0), flow('w_mb', 8_000_000, 0, 0, 1_000_000)];
const short = (s: { items: { walletId: string; balance: number }[]; total: number }) => ({
  items: s.items.map((i) => [i.walletId, i.balance]),
  total: s.total,
});

test('TC-F03-86: số dư hai ví đang dùng và tổng', async () =>
  assert.deepEqual(short(await svcWith(base).getWalletBalances()), {
    items: [['w_cash', 1_950_000], ['w_mb', 12_000_000]],
    total: 13_950_000,
  }));
test('TC-F03-87: includeArchived thêm w_old 200.000, total vẫn 13.950.000', async () => {
  const s = await svcWith(base).getWalletBalances({ includeArchived: true });
  assert.deepEqual(short(s).items, [['w_cash', 1_950_000], ['w_mb', 12_000_000], ['w_old', 200_000]]);
  assert.equal(s.items[2].archived, true);
  assert.equal(s.total, 13_950_000);
});
test('TC-F03-88: ví không có dòng tiền → số dư = initialBalance', async () =>
  assert.deepEqual(short(await svcWith([]).getWalletBalances()), {
    items: [['w_cash', 1_000_000], ['w_mb', 5_000_000]],
    total: 6_000_000,
  }));
test('TC-F03-89: cặp p1 sửa thành 1.500.000', async () => {
  const s = await svcWith([flow('w_cash', 0, 50_000, 1_500_000, 0), flow('w_mb', 8_000_000, 0, 0, 1_500_000)]).getWalletBalances();
  assert.deepEqual(short(s), { items: [['w_cash', 2_450_000], ['w_mb', 11_500_000]], total: 13_950_000 });
});
test('TC-F03-90: cặp p1 bị xóa mềm', async () => {
  const s = await svcWith([flow('w_cash', 0, 50_000, 0, 0), flow('w_mb', 8_000_000, 0, 0, 0)]).getWalletBalances();
  assert.deepEqual(short(s), { items: [['w_cash', 950_000], ['w_mb', 13_000_000]], total: 13_950_000 });
});
test('TC-F03-91: ví ban đầu 0, chi 100.000 → -100.000, total tính số âm', async () => {
  const w = new FakeWalletRepo([makeWallet({ id: 'w1', name: 'Ví', sortOrder: 1, initialBalance: 0 as Vnd })]);
  const s = await svcWith([flow('w1', 0, 100_000, 0, 0)], w).getWalletBalances();
  assert.deepEqual(short(s), { items: [['w1', -100_000]], total: -100_000 });
});
test('TC-F03-92: không có ví nào đang dùng → items rỗng, total 0', async () => {
  const w = new FakeWalletRepo([makeWallet({ id: 'w_old', name: 'Cũ', archivedAt: FIXED_NOW })]);
  assert.deepEqual(short(await svcWith([], w).getWalletBalances()), { items: [], total: 0 });
});

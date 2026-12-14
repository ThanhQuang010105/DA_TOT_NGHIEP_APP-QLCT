// TC-SQL-06 và TC-SQL-08: kiểm SQL chuyển ví bằng SQLite thật. Đặt ở logic/ vì cần ghép
// `wallets` (qua index) với repo của `transactions`; R5 không cho thư mục data/ import module khác.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWalletRepo, createWalletService } from '@/modules/wallets';
import { openMigratedMemoryDb } from '@/test-support/sqlite';
import { FakeSettings, fixedClock, makeTx, makeWallet } from '@/test-support/fakes';
import { createTransactionRepo } from '../data/transactionRepo';
import { createBalanceService } from './balanceService';
import { createTransactionService } from './createTransactionService';
import type { FlowTotals } from '../types';
import type { IsoTimestamp, Vnd } from '@/core/types';

const at = (s: string) => `2026-11-${s}.000Z` as IsoTimestamp;

async function seed() {
  const db = await openMigratedMemoryDb();
  const wrepo = createWalletRepo(db);
  await wrepo.insert(makeWallet({ id: 'w_cash', name: 'Tiền mặt', nameKey: 'tiền mặt', sortOrder: 1, initialBalance: 1_000_000 as Vnd }));
  await wrepo.insert(makeWallet({ id: 'w_mb', name: 'MB Bank', nameKey: 'mb bank', sortOrder: 2, type: 'bank', initialBalance: 5_000_000 as Vnd }));
  const repo = createTransactionRepo(db);
  await repo.create(makeTx({ id: 'inc', kind: 'income', walletId: 'w_mb', categoryId: 'cat_salary', amount: 8_000_000 as Vnd, createdAt: at('10T00:00:00'), updatedAt: at('10T00:00:00') }), []);
  await repo.create(makeTx({ id: 'exp', walletId: 'w_cash', categoryId: 'cat_food', amount: 50_000 as Vnd, createdAt: at('11T00:00:00'), updatedAt: at('11T00:00:00') }), []);
  const common = { categoryId: null, amount: 1_000_000 as Vnd, transferPairId: 'p1', createdAt: at('12T00:00:00'), updatedAt: at('12T00:00:00') };
  const out = makeTx({ id: 'o1', kind: 'transfer_out', walletId: 'w_mb', ...common });
  const inn = makeTx({ id: 'i1', kind: 'transfer_in', walletId: 'w_cash', ...common });
  assert.equal(await repo.createTransferPair(out, inn), 'created');
  const wallets = createWalletService({ repo: wrepo, settings: new FakeSettings(), clock: fixedClock });
  const transactions = createTransactionService({
    repo,
    wallets,
    settings: new FakeSettings(),
    categories: { findById: async () => null, firstActive: async () => null },
    clock: fixedClock,
    newId: { next: () => { throw new Error('Không cần tạo ID khi xóa hoặc hoàn tác'); } },
  });
  return { db, repo, transactions, balances: createBalanceService({ repo, wallets }) };
}
const byWallet = (l: FlowTotals[]) => Object.fromEntries(l.map((f) => [f.walletId, [f.income, f.expense, f.transferIn, f.transferOut]]));
const bal = async (b: ReturnType<typeof createBalanceService>) =>
  Object.fromEntries((await b.getWalletBalances()).items.map((i) => [i.walletId, i.balance]));

test('TC-SQL-06: excludePairId rỗng/null/undefined trả đủ dòng; loại p1 thì giữ thu/chi', async () => {
  const { repo } = await seed();
  const full = { w_cash: [0, 50_000, 1_000_000, 0], w_mb: [8_000_000, 0, 0, 1_000_000] };
  assert.deepEqual(byWallet(await repo.getFlowTotalsByWallet()), full);
  assert.deepEqual(byWallet(await repo.getFlowTotalsByWallet(null)), full);
  assert.deepEqual(byWallet(await repo.getFlowTotalsByWallet('')), full);
  // loại cặp p1: thu/chi còn nguyên (không viết `IS NOT :exclude`)
  assert.deepEqual(byWallet(await repo.getFlowTotalsByWallet('p1')), { w_cash: [0, 50_000, 0, 0], w_mb: [8_000_000, 0, 0, 0] });
});

test('TC-SQL-08: số dư theo F03 §8.3 sau cả bốn việc, sau khi sửa và sau khi xóa mềm', async () => {
  const { repo, balances, transactions } = await seed();
  assert.deepEqual(await bal(balances), { w_cash: 1_950_000, w_mb: 12_000_000 });
  assert.equal((await balances.getWalletBalances()).total, 13_950_000);

  // Sửa cặp thành 1.500.000đ ngày 13/11
  assert.equal(
    await repo.updateTransferPair('p1', { fromWalletId: 'w_mb', toWalletId: 'w_cash', amount: 1_500_000 as Vnd, occurredOn: '2026-11-13' as never, note: null }, at('13T00:00:00')),
    true,
  );
  assert.deepEqual(await bal(balances), { w_cash: 2_450_000, w_mb: 11_500_000 });
  assert.equal((await repo.findById('o1'))?.occurredOn, '2026-11-13');
  assert.equal((await repo.findById('i1'))?.amount, 1_500_000);
  assert.equal((await balances.getWalletBalances()).total, 13_950_000);

  // Xóa mềm cả cặp
  const removed = await transactions.remove('i1');
  assert.ok(removed.ok);
  assert.deepEqual(new Set(removed.value.removedIds), new Set(['o1', 'i1']));
  assert.deepEqual(await bal(balances), { w_cash: 950_000, w_mb: 13_000_000 });
  assert.equal((await balances.getWalletBalances()).total, 13_950_000);

  // Hoàn tác trở về trạng thái đã sửa
  assert.ok((await transactions.restore(removed.value.removedIds)).ok);
  assert.deepEqual(await bal(balances), { w_cash: 2_450_000, w_mb: 11_500_000 });
  assert.equal((await balances.getWalletBalances()).total, 13_950_000);
});

test('F03-SQL-01: chèn dòng transfer_out thứ hai cho cặp p1 bị ux_tx_transfer_pair chặn; createTransferPair trùng → duplicate, không để lại dòng', async () => {
  const { repo, db } = await seed();
  const common = { categoryId: null, amount: 1 as Vnd, transferPairId: 'p1' };
  await assert.rejects(
    repo.create(makeTx({ id: 'o_x', kind: 'transfer_out', walletId: 'w_mb', ...common }), []),
    /UNIQUE constraint failed: transactions.transfer_pair_id, transactions.kind/,
  );
  const before = (await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM transactions'))!.n;
  const dup = await repo.createTransferPair(
    makeTx({ id: 'o2', kind: 'transfer_out', walletId: 'w_mb', ...common }),
    makeTx({ id: 'i2', kind: 'transfer_in', walletId: 'w_cash', ...common }),
  );
  assert.equal(dup, 'duplicate');
  assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM transactions'))!.n, before);
});

test('F03-SQL-02: updateTransferPair khi một dòng đã xóa mềm → false và quay lui, dòng còn lại không đổi', async () => {
  const { repo } = await seed();
  await repo.setDeleted(['i1'], at('14T00:00:00'), at('14T00:00:00'));
  const ok = await repo.updateTransferPair('p1', { fromWalletId: 'w_mb', toWalletId: 'w_cash', amount: 7 as Vnd, occurredOn: '2026-11-13' as never, note: null }, at('15T00:00:00'));
  assert.equal(ok, false);
  assert.equal((await repo.findById('o1'))?.amount, 1_000_000); // đã quay lui, dòng out không bị đổi
  assert.equal(await repo.updateTransferPair('khong_co', { fromWalletId: 'w_mb', toWalletId: 'w_cash', amount: 7 as Vnd, occurredOn: '2026-11-13' as never, note: null }, at('15T00:00:00')), false);
});

test('F03-SQL-03: list trả chuyển ví thành một dòng với ví đích (BR-F03-23)', async () => {
  const { repo } = await seed();
  const rows = await repo.list({ walletId: 'w_cash' }, null, 10);
  const t = rows.find((r) => r.transaction.id === 'o1');
  assert.equal(t?.transferToWalletId, 'w_cash');
  assert.equal(rows.some((r) => r.transaction.id === 'i1'), false);
});

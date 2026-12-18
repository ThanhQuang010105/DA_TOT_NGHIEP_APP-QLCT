// Kiểm SQL tổng hợp của transactionRepo với dữ liệu F05 §4 (kèm chuyển ví và khoản đã xóa mềm).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openMigratedMemoryDb } from '@/test-support/sqlite';
import { F05_ROWS } from '@/test-support/reportData';
import { makeTx } from '@/test-support/fakes';
import { createTransactionRepo } from './transactionRepo';
import type { DateRange, IsoDate, IsoTimestamp, Vnd } from '@/core/types';

const R = (from: string, to: string): DateRange => ({ from: from as IsoDate, to: to as IsoDate });
const T = '2026-11-26T03:00:00.000Z' as IsoTimestamp;

async function seed() {
  const db = await openMigratedMemoryDb();
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, sort_order, created_at, updated_at) VALUES ('w1', 'Ví', 'ví', 'cash', 1, ?, ?)",
    [T, T],
  );
  const repo = createTransactionRepo(db);
  let i = 0;
  for (const r of F05_ROWS) {
    await repo.create(makeTx({ id: `t${i++}`, kind: r.kind, categoryId: r.categoryId, amount: r.amount as Vnd, occurredOn: r.date as IsoDate }), []);
  }
  // Chi Ăn uống 999.999đ đã xóa mềm ngày 15/11
  await repo.create(makeTx({ id: 'del', amount: 999_999 as Vnd, occurredOn: '2026-11-15' as IsoDate, deletedAt: T }), []);
  // Chuyển ví 1.000.000đ ngày 12/11
  const c = { categoryId: null, amount: 1_000_000 as Vnd, occurredOn: '2026-11-12' as IsoDate, transferPairId: 'p1' };
  await repo.createTransferPair(makeTx({ id: 'o1', kind: 'transfer_out', ...c }), makeTx({ id: 'i1', kind: 'transfer_in', ...c }));
  return repo;
}

test('F05-SQL-01: sumByKind theo bảng kiểm tra F05 §8', async () => {
  const repo = await seed();
  const k = async (a: string, b: string) => {
    const r = await repo.sumByKind(R(a, b));
    return [r.income, r.expense];
  };
  assert.deepEqual(await k('2026-11-01', '2026-11-30'), [17_000_000, 3_900_000]);
  assert.deepEqual(await k('2026-10-01', '2026-10-31'), [15_000_000, 3_000_000]);
  assert.deepEqual(await k('2026-11-23', '2026-11-29'), [0, 1_400_000]);
  assert.deepEqual(await k('2026-11-16', '2026-11-22'), [2_000_000, 700_000]);
  assert.deepEqual(await k('2026-01-01', '2026-12-31'), [32_000_000, 6_900_000]);
  assert.deepEqual(await k('2026-12-01', '2026-12-31'), [0, 0]);
});

test('F05-SQL-02: sumByCategory theo thứ tự tổng giảm dần, đếm số giao dịch', async () => {
  const repo = await seed();
  const exp = await repo.sumByCategory('expense', R('2026-11-01', '2026-11-30'));
  assert.deepEqual(exp.map((e) => [e.categoryId, e.total, e.count]), [
    ['cat_food', 2_400_000, 2],
    ['cat_entertainment', 700_000, 1],
    ['cat_utilities', 500_000, 1],
    ['cat_transport', 300_000, 1],
  ]);
  const inc = await repo.sumByCategory('income', R('2026-11-01', '2026-11-30'));
  assert.deepEqual(inc.map((e) => [e.categoryId, e.total, e.count]), [['cat_salary', 17_000_000, 2]]);
});

test('F05-SQL-03: sumByDay chỉ những ngày có dữ liệu; không có 15/11 (xóa mềm) và không có chuyển ví', async () => {
  const repo = await seed();
  const days = await repo.sumByDay(R('2026-11-01', '2026-11-30'));
  assert.deepEqual(days.map((d) => [d.date, d.income, d.expense]), [
    ['2026-11-02', 0, 1_000_000],
    ['2026-11-05', 15_000_000, 0],
    ['2026-11-10', 0, 300_000],
    ['2026-11-12', 0, 500_000],
    ['2026-11-18', 2_000_000, 0],
    ['2026-11-21', 0, 700_000],
    ['2026-11-26', 0, 1_400_000],
  ]);
});

test('F04-SQL-01: sumExpenseForCategory chỉ cộng chi của hạng mục trong khoảng, bỏ xóa mềm', async () => {
  const repo = await seed();
  assert.equal(await repo.sumExpenseForCategory('cat_food', R('2026-11-01', '2026-11-30')), 2_400_000);
  assert.equal(await repo.sumExpenseForCategory('cat_food', R('2026-11-26', '2026-11-26')), 1_400_000);
  assert.equal(await repo.sumExpenseForCategory('cat_food', R('2026-12-01', '2026-12-31')), 0);
  assert.equal(await repo.sumExpenseForCategory('cat_salary', R('2026-11-01', '2026-11-30')), 0); // thu không tính
});

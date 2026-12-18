// TC-SQL-03, TC-SQL-04 và bảng kiểm tra F06 §8.2 trên SQLite thật.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openMigratedMemoryDb } from '@/test-support/sqlite';
import { makeTx } from '@/test-support/fakes';
import { createTransactionRepo } from './transactionRepo';
import type { IsoDate, IsoTimestamp, Vnd } from '@/core/types';
import type { Transaction } from '../types';

const T = '2026-11-26T03:00:00.000Z' as IsoTimestamp;

async function setup() {
  const db = await openMigratedMemoryDb();
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, sort_order, created_at, updated_at) VALUES ('w1', 'Ví', 'ví', 'cash', 1, ?, ?)",
    [T, T],
  );
  await db.runAsync(
    "INSERT INTO recurring_rules (id, name, kind, wallet_id, category_id, amount, frequency, start_on, mode, next_due_on, created_at, updated_at) " +
      "VALUES ('r1', 'Netflix', 'expense', 'w1', 'cat_entertainment', 260000, 'monthly', '2026-08-31', 'auto', '2026-08-31', ?, ?)",
    [T, T],
  );
  return { db, repo: createTransactionRepo(db) };
}
const rec = (id: string, dueOn: string, over: Partial<Transaction> = {}): Transaction =>
  makeTx({
    id, categoryId: 'cat_entertainment', amount: 260_000 as Vnd, occurredOn: dueOn as IsoDate, source: 'recurring',
    recurringRuleId: 'r1', recurringDueOn: dueOn as IsoDate, ...over,
  });
const count = async (db: Awaited<ReturnType<typeof setup>>['db']) =>
  (await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM transactions'))!.n;

test('F06-SQL-01: chèn 3 kỳ → 3 giao dịch; chèn lại kỳ 10-31 và kỳ mới 11-30 → bỏ qua 1, thêm 1, tổng 4', async () => {
  const { db, repo } = await setup();
  const first = await repo.createRecurringBatch([rec('a', '2026-08-31'), rec('b', '2026-09-30'), rec('c', '2026-10-31')]);
  assert.deepEqual(first, { createdIds: ['a', 'b', 'c'], skipped: 0 });
  const second = await repo.createRecurringBatch([rec('c2', '2026-10-31'), rec('d', '2026-11-30')]);
  assert.deepEqual(second, { createdIds: ['d'], skipped: 1 });
  assert.equal(await count(db), 4);
});

test('TC-SQL-03: hai dòng cùng (rule_id, due_on) bằng ON CONFLICT DO NOTHING → một dòng, không lỗi', async () => {
  const { db, repo } = await setup();
  const r = await repo.createRecurringBatch([rec('x1', '2026-10-31'), rec('x2', '2026-10-31')]);
  assert.deepEqual(r, { createdIds: ['x1'], skipped: 1 });
  assert.equal(await count(db), 1);
});

test('TC-SQL-04: dòng vi phạm CHECK (amount = 0) vẫn báo lỗi, không bị nuốt; cả lô quay lui', async () => {
  const { db, repo } = await setup();
  await assert.rejects(
    repo.createRecurringBatch([rec('ok1', '2026-09-30'), rec('bad', '2026-10-31', { amount: 0 as Vnd })]),
    /CHECK constraint failed/,
  );
  assert.equal(await count(db), 0); // dòng hợp lệ trước đó cũng quay lui (một giao dịch SQLite)
});

test('F06-SQL-02: hạng mục sai loại bị trigger chặn, không bị nuốt', async () => {
  const { repo } = await setup();
  await assert.rejects(repo.createRecurringBatch([rec('t', '2026-10-31', { categoryId: 'cat_salary' })]), /CATEGORY_KIND_MISMATCH/);
});

test('F06-SQL-03: giao dịch tự ghi bị xóa mềm thì kỳ đó vẫn bị chỉ mục giữ, không tạo lại (BR-F06-07)', async () => {
  const { db, repo } = await setup();
  await repo.createRecurringBatch([rec('a', '2026-10-31')]);
  await repo.setDeleted(['a'], T, T);
  const r = await repo.createRecurringBatch([rec('a2', '2026-10-31')]);
  assert.deepEqual(r, { createdIds: [], skipped: 1 });
  assert.equal(await count(db), 1);
});

test('F06-SQL-04: lô rỗng trả { createdIds: [], skipped: 0 }', async () => {
  const { repo } = await setup();
  assert.deepEqual(await repo.createRecurringBatch([]), { createdIds: [], skipped: 0 });
});

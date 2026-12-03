// Kiểm SQL của recurringRepo bằng SQLite thật chạy migration thật.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openMigratedMemoryDb } from '@/test-support/sqlite';
import { makeRule } from '@/test-support/recurring';
import { createRecurringRepo } from './recurringRepo';
import type { IsoDate, IsoTimestamp, Vnd } from '@/core/types';

const T = '2026-11-26T03:00:00.000Z' as IsoTimestamp;
const later = '2026-11-27T03:00:00.000Z' as IsoTimestamp;
const D = (s: string) => s as IsoDate;
const rule = (id: string, over = {}) => makeRule({ id, name: id, categoryId: 'cat_housing', ...over });

async function setup() {
  const db = await openMigratedMemoryDb();
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, sort_order, created_at, updated_at) VALUES ('w_cash', 'Tiền mặt', 'tiền mặt', 'cash', 1, ?, ?)",
    [T, T],
  );
  return { db, repo: createRecurringRepo(db) };
}

test('F06-SQL-05: insert/findById/listAll theo next_due_on; trùng id → duplicate', async () => {
  const { repo } = await setup();
  assert.equal(await repo.insert(rule('b', { nextDueOn: D('2026-12-01') })), 'created');
  assert.equal(await repo.insert(rule('a', { nextDueOn: D('2026-11-28') })), 'created');
  assert.equal(await repo.insert(rule('a')), 'duplicate');
  assert.deepEqual(await repo.findById('a'), rule('a', { nextDueOn: D('2026-11-28') }));
  assert.deepEqual((await repo.listAll()).map((r) => r.id), ['a', 'b']);
  assert.equal(await repo.countActive(), 2);
  assert.equal(await repo.findById('khong_co'), null);
});

test('F06-SQL-06: update đổi trường; nextDueOn null giữ nguyên, có giá trị thì đổi', async () => {
  const { repo } = await setup();
  await repo.insert(rule('a'));
  const patch = {
    name: 'Tiền nhà mới', walletId: 'w_cash', categoryId: 'cat_housing', amount: 3_700_000 as Vnd, note: 'ghi chú',
    frequency: 'monthly' as const, startOn: D('2026-11-28'), endOn: null, mode: 'remind' as const, remindDaysBefore: 3,
  };
  assert.equal(await repo.update('a', patch, null, later), true);
  let r = (await repo.findById('a'))!;
  assert.deepEqual([r.name, r.amount, r.note, r.remindDaysBefore, r.nextDueOn, r.updatedAt], ['Tiền nhà mới', 3_700_000, 'ghi chú', 3, '2026-11-28', later]);
  assert.equal(await repo.update('a', patch, D('2026-12-28'), later), true);
  r = (await repo.findById('a'))!;
  assert.equal(r.nextDueOn, '2026-12-28');
  assert.equal(await repo.update('khong_co', patch, null, later), false);
});

test('F06-SQL-07: updateNextDue, setPaused (COALESCE giữ/đổi con trỏ), setDeleted; quy tắc đã xóa biến khỏi listAll nhưng vẫn findById được', async () => {
  const { repo } = await setup();
  await repo.insert(rule('a'));
  assert.equal(await repo.updateNextDue('a', D('2026-12-28'), later), true);
  assert.equal((await repo.findById('a'))?.nextDueOn, '2026-12-28');
  assert.equal(await repo.setPaused('a', later, null, later), true);
  let r = (await repo.findById('a'))!;
  assert.deepEqual([r.pausedAt, r.nextDueOn], [later, '2026-12-28']);
  assert.equal(await repo.setPaused('a', null, D('2027-01-28'), later), true);
  r = (await repo.findById('a'))!;
  assert.deepEqual([r.pausedAt, r.nextDueOn], [null, '2027-01-28']);
  assert.equal(await repo.setDeleted('a', later, later), true);
  assert.equal(await repo.setDeleted('a', later, later), false); // đã xóa
  assert.equal(await repo.updateNextDue('a', D('2027-02-28'), later), false);
  assert.deepEqual(await repo.listAll(), []);
  assert.equal(await repo.countActive(), 0);
  assert.equal((await repo.findById('a'))?.deletedAt, later);
});

test('F06-SQL-08: chỉ mục ix_recurring_active — quy tắc xóa mềm không còn trong truy vấn đang hoạt động', async () => {
  const { repo, db } = await setup();
  await repo.insert(rule('r1'));
  await repo.setDeleted('r1', later, later);
  const rows = await db.getAllAsync('SELECT * FROM recurring_rules WHERE deleted_at IS NULL AND paused_at IS NULL');
  assert.equal(rows.length, 0);
});

test('F06-SQL-09: CHECK end_on >= start_on vẫn báo lỗi khi insert sai', async () => {
  const { repo } = await setup();
  await assert.rejects(repo.insert(rule('a', { endOn: D('2026-01-01') })), /CHECK/);
});

// Kiểm SQL của goalRepo bằng SQLite thật chạy migration thật (F07 §8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openMigratedMemoryDb } from '@/test-support/sqlite';
import { makeContribution, makeGoal } from '@/test-support/goals';
import { createGoalRepo } from './goalRepo';
import type { IsoDate, IsoTimestamp, Vnd } from '@/core/types';

const D = (s: string) => s as IsoDate;
const later = '2026-11-27T03:00:00.000Z' as IsoTimestamp;

async function seed() {
  const db = await openMigratedMemoryDb();
  const repo = createGoalRepo(db);
  await repo.insert(makeGoal({ id: 'g1' }));
  await repo.insert(makeGoal({ id: 'g2', name: 'Du lịch', targetAmount: 6_000_000 as Vnd }));
  const add = (id: string, goalId: string, kind: 'deposit' | 'withdraw', amount: number, on: string) =>
    repo.insertContribution(makeContribution({ id, goalId, kind, amount: amount as Vnd, contributedOn: D(on) }));
  await add('c1', 'g1', 'deposit', 10_000_000, '2026-11-26');
  await add('c2', 'g1', 'withdraw', 4_000_000, '2026-11-27');
  await add('c3', 'g1', 'deposit', 500_000, '2026-11-28');
  await add('c4', 'g2', 'deposit', 4_500_000, '2026-11-26');
  return { db, repo };
}

test('F07-SQL-01: listWithSaved tính saved = nạp − rút (g1 6.500.000, g2 4.500.000), mục tiêu chưa có lần ghi là 0', async () => {
  const { repo } = await seed();
  await repo.insert(makeGoal({ id: 'g3', name: 'Trống' }));
  const rows = await repo.listWithSaved();
  assert.deepEqual(Object.fromEntries(rows.map((r) => [r.goal.id, r.saved])), { g1: 6_500_000, g2: 4_500_000, g3: 0 });
  assert.equal((await repo.findWithSaved('g1'))?.saved, 6_500_000);
  assert.equal(await repo.findWithSaved('khong_co'), null);
});

test('F07-SQL-02: insert trùng id → duplicate; deadline_on = start_on bị CHECK chặn', async () => {
  const { repo } = await seed();
  assert.equal(await repo.insert(makeGoal({ id: 'g1' })), 'duplicate');
  await assert.rejects(repo.insert(makeGoal({ id: 'gx', deadlineOn: D('2026-11-26') })), /CHECK constraint failed/);
});

test('F07-SQL-03: update, setArchived, setAchieved, countActive', async () => {
  const { repo } = await seed();
  assert.equal(await repo.countActive(), 2);
  assert.equal(
    await repo.update('g1', { name: 'Laptop mới', targetAmount: 20_000_000 as Vnd, startOn: D('2026-11-26'), deadlineOn: D('2027-06-26'), period: 'week' }, later),
    true,
  );
  const g = (await repo.findWithSaved('g1'))!.goal;
  assert.deepEqual([g.name, g.targetAmount, g.deadlineOn, g.period, g.updatedAt], ['Laptop mới', 20_000_000, '2027-06-26', 'week', later]);
  assert.equal(await repo.setArchived('g1', later, later), true);
  assert.equal(await repo.countActive(), 1);
  assert.equal(await repo.setAchieved('g2', later, later), true);
  assert.equal((await repo.findWithSaved('g2'))?.goal.achievedAt, later);
  assert.equal(await repo.update('khong_co', { name: 'x', targetAmount: 1 as Vnd, startOn: D('2026-01-01'), deadlineOn: D('2026-02-01'), period: 'month' }, later), false);
});

test('F07-SQL-04: listContributions mới nhất trước; findContribution; trùng id → duplicate; removeContribution xóa vĩnh viễn', async () => {
  const { repo } = await seed();
  assert.deepEqual((await repo.listContributions('g1')).map((c) => c.id), ['c3', 'c2', 'c1']);
  assert.equal((await repo.findContribution('c2'))?.kind, 'withdraw');
  assert.equal(await repo.insertContribution(makeContribution({ id: 'c2', goalId: 'g1' })), 'duplicate');
  assert.equal(await repo.removeContribution('c2'), true);
  assert.equal(await repo.findContribution('c2'), null);
  assert.equal(await repo.removeContribution('c2'), false);
  assert.equal((await repo.findWithSaved('g1'))?.saved, 10_500_000);
});

test('F07-SQL-05: xóa mục tiêu xóa luôn các lần ghi của nó (CASCADE), còn 3 dòng của g1', async () => {
  const { repo, db } = await seed();
  await db.runAsync("DELETE FROM goals WHERE id = 'g2'");
  assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM goal_contributions'))!.n, 3);
});

test('F07-SQL-06: insertContribution ghi đúng updated_at = createdAt cho đồng bộ LWW', async () => {
  const { db } = await seed();
  const row = await db.getFirstAsync<{ created_at: string; updated_at: string }>(
    "SELECT created_at, updated_at FROM goal_contributions WHERE id = 'c1'",
  );
  assert.ok(row);
  assert.equal(row.updated_at, row.created_at);
  assert.notEqual(row.updated_at, '1970-01-01T00:00:00.000Z');
});

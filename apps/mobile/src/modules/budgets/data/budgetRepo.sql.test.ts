// Kiểm SQL của budgetRepo bằng SQLite thật chạy migration thật.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DomainError } from '@/core/errors';
import { openMigratedMemoryDb } from '@/test-support/sqlite';
import { createBudgetRepo } from './budgetRepo';
import type { Budget } from '../types';
import type { IsoDate, IsoTimestamp, Vnd } from '@/core/types';

const T = '2026-11-26T03:00:00.000Z' as IsoTimestamp;
const b = (id: string, categoryId = 'cat_food', period: 'week' | 'month' = 'month'): Budget => ({
  id, categoryId, period, limitAmount: 3_000_000 as Vnd, createdAt: T, updatedAt: T,
});
const setup = async () => {
  const db = await openMigratedMemoryDb();
  return { db, repo: createBudgetRepo(db) };
};
const D = (s: string) => s as IsoDate;

test('F04-SQL-02: insert/find/list; trùng id → duplicate; trùng (category, period) → BUDGET_EXISTS; khác kỳ được', async () => {
  const { repo } = await setup();
  assert.equal(await repo.insert(b('b1')), 'created');
  assert.deepEqual(await repo.findById('b1'), b('b1'));
  assert.equal((await repo.findByCategoryAndPeriod('cat_food', 'month'))?.id, 'b1');
  assert.equal(await repo.findByCategoryAndPeriod('cat_food', 'week'), null);
  assert.equal(await repo.insert(b('b1')), 'duplicate'); // lưu hai lần
  await assert.rejects(repo.insert(b('b2')), (e: unknown) => e instanceof DomainError && e.code === 'BUDGET_EXISTS');
  assert.equal(await repo.insert(b('b3', 'cat_food', 'week')), 'created');
  assert.deepEqual((await repo.listByCategory('cat_food')).map((x) => x.id), ['b1', 'b3']);
  assert.equal((await repo.list()).length, 2);
});

test('F04-SQL-03: updateLimit đổi hạn mức và updated_at', async () => {
  const { repo } = await setup();
  await repo.insert(b('b1'));
  const later = '2026-11-27T00:00:00.000Z' as IsoTimestamp;
  assert.equal(await repo.updateLimit('b1', 5_000_000 as Vnd, later), true);
  const r = await repo.findById('b1');
  assert.equal(r?.limitAmount, 5_000_000);
  assert.equal(r?.updatedAt, later);
  assert.equal(await repo.updateLimit('khong_co', 1 as Vnd, later), false);
});

test('F04-SQL-04: addAlertLevels bỏ qua mức đã có; thêm over thì có đủ warn và over; clearAlerts chỉ xóa đúng kỳ', async () => {
  const { repo } = await setup();
  await repo.insert(b('b1'));
  await repo.addAlertLevels('b1', D('2026-11-01'), ['warn'], T);
  await repo.addAlertLevels('b1', D('2026-11-01'), ['warn'], T); // lần hai: 0 dòng thêm, không lỗi
  assert.deepEqual(await repo.getAlertLevels('b1', D('2026-11-01')), ['warn']);
  await repo.addAlertLevels('b1', D('2026-11-01'), ['warn', 'over'], T);
  assert.deepEqual((await repo.getAlertLevels('b1', D('2026-11-01'))).sort(), ['over', 'warn']);
  await repo.addAlertLevels('b1', D('2026-10-01'), ['warn'], T);
  await repo.clearAlerts('b1', D('2026-11-01'));
  assert.deepEqual(await repo.getAlertLevels('b1', D('2026-11-01')), []);
  assert.deepEqual(await repo.getAlertLevels('b1', D('2026-10-01')), ['warn']); // kỳ cũ giữ nguyên
});

test('F04-SQL-05: xóa ngân sách xóa luôn cảnh báo (CASCADE, foreign_keys bật)', async () => {
  const { db, repo } = await setup();
  await repo.insert(b('b1'));
  await repo.addAlertLevels('b1', D('2026-11-01'), ['warn', 'over'], T);
  assert.equal(await repo.remove('b1'), true);
  assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM budget_alerts'))!.n, 0);
  assert.equal(await repo.remove('b1'), false);
});

test('F04-SQL-06: addAlertLevels với mức sai vẫn báo lỗi CHECK (không bị nuốt)', async () => {
  const { repo } = await setup();
  await repo.insert(b('b1'));
  await assert.rejects(repo.addAlertLevels('b1', D('2026-11-01'), ['sai' as never], T), /CHECK/);
});

test('F04-SQL-07: addAlertLevels ghi đúng updated_at và chỉ trả về mức mới chèn', async () => {
  const { repo, db } = await setup();
  await repo.insert(b('b1'));
  assert.deepEqual(await repo.addAlertLevels('b1', D('2026-11-01'), ['warn'], T), ['warn']);
  assert.deepEqual(await repo.addAlertLevels('b1', D('2026-11-01'), ['warn', 'over'], T), ['over']);
  const rows = await db.getAllAsync<{ level: string; updated_at: string }>(
    'SELECT level, updated_at FROM budget_alerts WHERE budget_id = ? ORDER BY level',
    ['b1'],
  );
  assert.deepEqual(
    rows.map((r) => ({ level: r.level, updated_at: r.updated_at })),
    [
      { level: 'over', updated_at: T },
      { level: 'warn', updated_at: T },
    ],
  );
});

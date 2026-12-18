// Kiểm SQL của categoryRepo và tagRepo bằng SQLite thật chạy migration thật (20 §3, F02 §8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DomainError } from '@/core/errors';
import { openMigratedMemoryDb } from '@/test-support/sqlite';
import { makeCategory, makeTx } from '@/test-support/fakes';
import { createCategoryRepo } from './categoryRepo';
import { createTagRepo, escapeLike } from './tagRepo';
import { createTransactionRepo } from './transactionRepo';
import type { IsoTimestamp } from '@/core/types';

const T = '2026-11-26T03:00:00.000Z' as IsoTimestamp;

async function setup() {
  const db = await openMigratedMemoryDb();
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, sort_order, created_at, updated_at) VALUES ('w1', 'Ví', 'ví', 'cash', 1, ?, ?)",
    [T, T],
  );
  return { db, cats: createCategoryRepo(db), tags: createTagRepo(db), txs: createTransactionRepo(db) };
}

test('F02-SQL-01: list hạng mục mặc định theo sort_order; includeArchived; firstActive', async () => {
  const { cats } = await setup();
  const exp = await cats.list('expense', false);
  assert.deepEqual(exp.map((c) => c.id), [
    'cat_food', 'cat_transport', 'cat_housing', 'cat_utilities', 'cat_shopping',
    'cat_entertainment', 'cat_health', 'cat_education', 'cat_gifts', 'cat_other_expense',
  ]);
  assert.equal(exp[0].isDefault, true);
  assert.equal(exp[0].code, 'food');
  assert.equal((await cats.list('income', false)).length, 6);
  assert.equal((await cats.firstActive('income'))?.id, 'cat_salary');
  assert.equal(await cats.countActive('expense'), 10);
  assert.equal(await cats.maxSortOrder('expense'), 10);
});

test('F02-SQL-02: insert, findActiveByNameKey; trùng id → duplicate; trùng tên cùng loại → DomainError; khác loại được', async () => {
  const { cats } = await setup();
  const row = makeCategory({ id: 'c1', name: 'Cà phê', nameKey: 'cà phê', kind: 'expense', sortOrder: 11, isDefault: false });
  assert.equal(await cats.insert(row), 'created');
  assert.equal((await cats.findActiveByNameKey('expense', 'cà phê'))?.id, 'c1');
  assert.equal(await cats.findActiveByNameKey('income', 'cà phê'), null);
  assert.equal(await cats.insert(row), 'duplicate'); // cùng id và cùng tên: lưu hai lần
  await assert.rejects(
    cats.insert({ ...row, id: 'c2' }),
    (e: unknown) => e instanceof DomainError && e.code === 'CATEGORY_NAME_TAKEN',
  );
  assert.equal(await cats.insert({ ...row, id: 'c3', kind: 'income', sortOrder: 7 }), 'created');
});

test('F02-SQL-03: update đổi tên, biểu tượng, màu; trùng tên → DomainError; archive rồi restore trùng tên → RESTORE_CONFLICT', async () => {
  const { cats } = await setup();
  const patch = { name: 'Ăn ngoài', nameKey: 'ăn ngoài', icon: 'coffee', color: '#F57C00' };
  assert.equal(await cats.update('cat_food', patch, T), true);
  const c = await cats.findById('cat_food');
  assert.equal(c?.name, 'Ăn ngoài');
  assert.equal(c?.code, 'food'); // code không đổi theo tên (BR-F02-01)
  assert.equal(await cats.update('khong_co', patch, T), false);
  await assert.rejects(
    cats.update('cat_food', { ...patch, name: 'Di chuyển', nameKey: 'di chuyển' }, T),
    (e: unknown) => e instanceof DomainError && e.code === 'CATEGORY_NAME_TAKEN',
  );
  assert.equal(await cats.setArchived('cat_entertainment', T, T), true);
  await cats.insert(makeCategory({ id: 'c_new', name: 'giải trí', nameKey: 'giải trí', kind: 'expense', sortOrder: 11, isDefault: false }));
  await assert.rejects(
    cats.setArchived('cat_entertainment', null, T),
    (e: unknown) => e instanceof DomainError && e.code === 'CATEGORY_RESTORE_CONFLICT',
  );
});

/** Dữ liệu mẫu F02 §8: đi chơi ở 4 giao dịch (1 đã xóa mềm), đi làm 1, du lịch 1, ăn_vặt và 100% không gắn. */
async function seedTags() {
  const s = await setup();
  const tag = (id: string, name: string) => ({ id, name, nameKey: name });
  const mk = (id: string, deletedAt: IsoTimestamp | null = null) => makeTx({ id, deletedAt });
  await s.txs.create(mk('t1'), [tag('g_choi', 'đi chơi')]);
  await s.txs.create(mk('t2'), [tag('g_choi', 'đi chơi'), tag('g_lam', 'đi làm')]);
  await s.txs.create(mk('t3'), [tag('g_choi', 'đi chơi'), tag('g_dl', 'du lịch')]);
  await s.txs.create(mk('t4', T), [tag('g_choi', 'đi chơi')]); // đã xóa mềm
  await s.txs.create(mk('t5'), [tag('g_av', 'ăn_vặt'), tag('g_pct', '100%')]);
  await s.db.runAsync("DELETE FROM transaction_tags WHERE tag_id IN ('g_av', 'g_pct')");
  return s;
}
const view = (l: { name: string; usageCount: number }[]) =>
  l.map((t) => `${t.name}=${t.usageCount}`).sort();

test('F02-SQL-04: listWithCount chỉ đếm giao dịch chưa xóa mềm', async () => {
  const { tags } = await seedTags();
  assert.deepEqual(view(await tags.listWithCount()), ['100%=0', 'du lịch=1', 'đi chơi=3', 'đi làm=1', 'ăn_vặt=0'].sort());
});

test('F02-SQL-05: searchWithCount khớp chứa chuỗi; % và _ được thoát', async () => {
  const { tags } = await seedTags();
  assert.deepEqual(view(await tags.searchWithCount('đi')), ['đi chơi=3', 'đi làm=1']);
  assert.deepEqual(view(await tags.searchWithCount('100%')), ['100%=0']);
  assert.deepEqual(view(await tags.searchWithCount('ăn_')), ['ăn_vặt=0']);
  assert.equal((await tags.searchWithCount('%')).length, 1); // không khớp mọi thẻ
  assert.equal(escapeLike('a_b%c\\d'), 'a\\_b\\%c\\\\d');
});

test('F02-SQL-06: countActiveUsage = 3 cho đi chơi', async () => {
  const { tags } = await seedTags();
  assert.equal(await tags.countActiveUsage('g_choi'), 3);
  assert.equal(await tags.countActiveUsage('g_av'), 0);
});

test('F02-SQL-07: remove thẻ xóa liên kết, giao dịch giữ nguyên', async () => {
  const { tags, db } = await seedTags();
  const txBefore = (await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM transactions'))!.n;
  assert.equal(await tags.remove('g_choi'), true);
  assert.equal((await db.getFirstAsync<{ n: number }>("SELECT count(*) AS n FROM transaction_tags WHERE tag_id = 'g_choi'"))!.n, 0);
  assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM transactions'))!.n, txBefore);
  assert.equal(await tags.remove('g_choi'), false);
});

test('F02-SQL-08: rename đổi name và name_key; trùng thẻ khác → DomainError TAG_NAME_TAKEN; findByNameKey', async () => {
  const { tags } = await seedTags();
  assert.equal(await tags.rename('g_choi', 'Đi chơi', 'đi chơi'), true);
  assert.equal((await tags.findById('g_choi'))?.name, 'Đi chơi');
  assert.equal((await tags.findByNameKey('đi chơi'))?.id, 'g_choi');
  await assert.rejects(
    tags.rename('g_lam', 'Đi chơi', 'đi chơi'),
    (e: unknown) => e instanceof DomainError && e.code === 'TAG_NAME_TAKEN',
  );
  assert.equal(await tags.rename('khong_co', 'x', 'x'), false);
});

test('F02-SQL-09: updateCategory chỉ đổi category_id và updated_at, giữ thẻ; dòng đã xóa → false', async () => {
  const { txs, db } = await seedTags();
  const later = '2026-11-27T00:00:00.000Z' as IsoTimestamp;
  assert.equal(await txs.updateCategory('t2', 'cat_transport', later), true);
  const t = await txs.findById('t2');
  assert.equal(t?.categoryId, 'cat_transport');
  assert.equal(t?.updatedAt, later);
  assert.equal(t?.amount, 50000);
  assert.equal((await db.getFirstAsync<{ n: number }>("SELECT count(*) AS n FROM transaction_tags WHERE transaction_id = 't2'"))!.n, 2);
  assert.equal(await txs.updateCategory('t4', 'cat_transport', later), false);
  await assert.rejects(txs.updateCategory('t2', 'cat_salary', later), /CATEGORY_KIND_MISMATCH/); // trigger DB
});

test('F02-SQL-10: tạo thẻ gắn giao dịch và đổi tên thẻ cập nhật updated_at + dirty cho đồng bộ LWW', async () => {
  const { tags, txs, db } = await seedTags();
  const tx1 = (await txs.findById('t1'))!;
  const tagRowBefore = await db.getFirstAsync<{ created_at: string; updated_at: string }>(
    'SELECT created_at, updated_at FROM tags WHERE id = ?',
    ['g_choi'],
  );
  const linkRow = await db.getFirstAsync<{ updated_at: string }>(
    "SELECT updated_at FROM transaction_tags WHERE transaction_id = 't1' AND tag_id = 'g_choi'",
  );
  assert.equal(tagRowBefore?.updated_at, tx1.createdAt);
  assert.equal(tagRowBefore?.created_at, tx1.createdAt);
  assert.equal(linkRow?.updated_at, tx1.createdAt);

  const later = '2026-11-29T06:00:00.000Z' as IsoTimestamp;
  await db.runAsync('UPDATE tags SET dirty = 0 WHERE id = ?', ['g_choi']);
  assert.equal(await tags.rename('g_choi', 'Đi chơi cuối tuần', 'đi chơi cuối tuần', later), true);
  const tagRowAfter = await db.getFirstAsync<{ name: string; updated_at: string; dirty: number }>(
    'SELECT name, updated_at, dirty FROM tags WHERE id = ?',
    ['g_choi'],
  );
  assert.equal(tagRowAfter?.name, 'Đi chơi cuối tuần');
  assert.equal(tagRowAfter?.updated_at, later);
  assert.equal(tagRowAfter?.dirty, 1);
});

// Kiểm SQL của transactionRepo bằng SQLite thật chạy migration thật (20 §3).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openMigratedMemoryDb } from '@/test-support/sqlite';
import { makeTx } from '@/test-support/fakes';
import { createTransactionRepo } from './transactionRepo';
import type { IsoDate, IsoTimestamp, Vnd } from '@/core/types';
import type { TransactionFilter } from '../types';

const ts = (s: string) => `2026-11-${s}.000Z` as IsoTimestamp;
const day = (d: number) => `2026-11-${String(d).padStart(2, '0')}` as IsoDate;

async function setup() {
  const db = await openMigratedMemoryDb();
  // Ví là dữ liệu của module wallets; test SQL của data không import module khác nên chèn thẳng.
  const w = "INSERT INTO wallets (id, name, name_key, type, sort_order, created_at, updated_at) VALUES (?, ?, ?, 'cash', ?, ?, ?)";
  await db.runAsync(w, ['w_cash', 'Tiền mặt', 'tiền mặt', 1, ts('01T00:00:00'), ts('01T00:00:00')]);
  await db.runAsync(w, ['w1', 'Ví mặc định của makeTx', 'ví mặc định của maketx', 3, ts('01T00:00:00'), ts('01T00:00:00')]);
  await db.runAsync(w, ['w_mb', 'MB Bank', 'mb bank', 2, ts('01T00:00:00'), ts('01T00:00:00')]);
  return { db, repo: createTransactionRepo(db) };
}

/** Dữ liệu mẫu của F01 §8: a, c (chuyển), b, d; e đã xóa mềm. */
async function seedSpecData() {
  const s = await setup();
  const { repo } = s;
  const base = { createdAt: ts('26T03:00:00'), updatedAt: ts('26T03:00:00') };
  await repo.create(makeTx({ id: 'a', walletId: 'w_cash', categoryId: 'cat_food', occurredOn: day(26), ...base }), []);
  await repo.create(makeTx({ id: 'b', kind: 'income', walletId: 'w_mb', categoryId: 'cat_salary', occurredOn: day(25), createdAt: ts('25T01:00:00'), updatedAt: ts('25T01:00:00') }), []);
  const c = { categoryId: null, transferPairId: 'p1', amount: 1_000_000 as Vnd, occurredOn: day(25), createdAt: ts('25T02:00:00'), updatedAt: ts('25T02:00:00') };
  await repo.create(makeTx({ id: 'c_out', kind: 'transfer_out', walletId: 'w_mb', ...c }), []);
  await repo.create(makeTx({ id: 'c_in', kind: 'transfer_in', walletId: 'w_cash', ...c }), []);
  await repo.create(makeTx({ id: 'd', walletId: 'w_mb', categoryId: 'cat_transport', occurredOn: day(24), createdAt: ts('24T01:00:00'), updatedAt: ts('24T01:00:00') }), [
    { id: 'tag_1', name: 'đi chơi', nameKey: 'đi chơi' },
  ]);
  await repo.create(makeTx({ id: 'e', walletId: 'w_mb', occurredOn: day(24), createdAt: ts('24T00:00:00'), updatedAt: ts('24T00:00:00'), deletedAt: ts('24T05:00:00') }), []);
  return s;
}
const ids = async (repo: ReturnType<typeof createTransactionRepo>, f: TransactionFilter = {}, limit = 100) =>
  (await repo.list(f, null, limit)).map((r) => r.transaction.id);

test('TC-SQL-01: DELETE một giao dịch bị trigger chặn', async () => {
  const { db, repo } = await setup();
  await repo.create(makeTx({ id: 't1' }), []);
  await assert.rejects(db.runAsync("DELETE FROM transactions WHERE id = 't1'"), /HARD_DELETE_FORBIDDEN/);
  assert.notEqual(await repo.findById('t1'), null);
});

test('TC-SQL-02: chi với hạng mục loại thu bị trigger chặn', async () => {
  const { repo } = await setup();
  await assert.rejects(repo.create(makeTx({ id: 't1', kind: 'expense', categoryId: 'cat_salary' }), []), /CATEGORY_KIND_MISMATCH/);
});

test('F01-SQL-01: create ghi dòng và thẻ; tìm lại đúng dữ liệu; thẻ có sẵn được dùng lại', async () => {
  const { db, repo } = await setup();
  const row = makeTx({ id: 't1', note: 'ăn phở' });
  assert.equal(await repo.create(row, [{ id: 'g1', name: 'Đi chơi', nameKey: 'đi chơi' }]), 'created');
  assert.deepEqual(await repo.findById('t1'), row);
  assert.equal(await repo.create(makeTx({ id: 't2' }), [{ id: 'g2', name: 'đi chơi', nameKey: 'đi chơi' }]), 'created');
  assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM tags'))!.n, 1);
  assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM transaction_tags'))!.n, 2);
  assert.deepEqual((await repo.getTagNames(['t1', 't2'])).get('t2'), ['Đi chơi']);
});

test('F01-SQL-02: create trùng id trả duplicate, quay lui hoàn toàn (không để lại thẻ mới), đúng một dòng', async () => {
  const { db, repo } = await setup();
  await repo.create(makeTx({ id: 't1' }), []);
  assert.equal(await repo.create(makeTx({ id: 't1' }), [{ id: 'g1', name: 'mới', nameKey: 'mới' }]), 'duplicate');
  assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM transactions'))!.n, 1);
  assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM tags'))!.n, 0);
});

test('F01-SQL-03: create lỗi CHECK (amount = 0) vẫn ném lỗi, không để lại thẻ dở dang', async () => {
  const { db, repo } = await setup();
  await assert.rejects(repo.create(makeTx({ id: 't1', amount: 0 as Vnd }), [{ id: 'g1', name: 'x', nameKey: 'x' }]), /CHECK/);
  assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM tags'))!.n, 0);
});

test('F01-SQL-04: update đổi trường, thay thẻ; dòng đã xóa hoặc không có → false', async () => {
  const { repo } = await setup();
  await repo.create(makeTx({ id: 't1' }), [{ id: 'g1', name: 'a', nameKey: 'a' }]);
  const patch = { kind: 'expense' as const, walletId: 'w_cash', categoryId: 'cat_transport', amount: 55000 as Vnd, occurredOn: day(25), note: 'x' };
  assert.equal(await repo.update('t1', patch, [{ id: 'g2', name: 'b', nameKey: 'b' }], ts('27T00:00:00')), true);
  const t = await repo.findById('t1');
  assert.equal(t?.amount, 55000);
  assert.equal(t?.updatedAt, ts('27T00:00:00'));
  assert.equal(t?.createdAt, makeTx({ id: 't1' }).createdAt);
  assert.deepEqual((await repo.getTagNames(['t1'])).get('t1'), ['b']);
  // Đổi loại giao dịch expense → income với danh mục thu hợp lệ
  assert.equal(await repo.update('t1', { ...patch, kind: 'income', categoryId: 'cat_salary' }, [], ts('27T00:30:00')), true);
  assert.equal((await repo.findById('t1'))?.kind, 'income');
  assert.equal((await repo.findById('t1'))?.categoryId, 'cat_salary');
  // Trigger trg_tx_category_kind_upd vẫn chặn khi kind lệch loại danh mục
  await assert.rejects(
    repo.update('t1', { ...patch, kind: 'income', categoryId: 'cat_food' }, [], ts('27T00:40:00')),
    /CATEGORY_KIND_MISMATCH/,
  );
  assert.equal(await repo.update('khong_co', patch, [], ts('27T00:00:00')), false);
  await repo.setDeleted(['t1'], ts('27T01:00:00'), ts('27T01:00:00'));
  assert.equal(await repo.update('t1', patch, [], ts('27T02:00:00')), false);
});

test('F01-SQL-05: setDeleted xóa chỉ dòng đang sống, hoàn tác chỉ dòng đang bị xóa; đếm số dòng đổi', async () => {
  const { repo } = await setup();
  await repo.create(makeTx({ id: 't1' }), []);
  await repo.create(makeTx({ id: 't2' }), []);
  assert.equal(await repo.setDeleted(['t1', 't2'], ts('27T01:00:00'), ts('27T01:00:00')), 2);
  assert.equal(await repo.setDeleted(['t1'], ts('27T02:00:00'), ts('27T02:00:00')), 0); // đã xóa
  assert.equal((await repo.findById('t1'))?.deletedAt, ts('27T01:00:00')); // giữ mốc cũ
  assert.equal(await repo.setDeleted(['t1', 't2'], null, ts('27T03:00:00')), 2);
  assert.equal(await repo.setDeleted(['t1'], null, ts('27T04:00:00')), 0); // không còn bị xóa
  assert.equal(await repo.setDeleted([], null, ts('27T04:00:00')), 0);
  assert.equal((await repo.findById('t1'))?.deletedAt, null);
});

test('F01-SQL-06: list theo bảng kiểm tra F01 §8', async () => {
  const { repo, db } = await seedSpecData();
  const tag = (await db.getFirstAsync<{ id: string }>("SELECT id FROM tags WHERE name_key = 'đi chơi'"))!.id;
  assert.deepEqual(await ids(repo), ['a', 'c_out', 'b', 'd']);
  assert.deepEqual(await ids(repo, { walletId: 'w_cash' }), ['a', 'c_out']);
  assert.deepEqual(await ids(repo, { walletId: 'w_mb' }), ['c_out', 'b', 'd']);
  assert.deepEqual(await ids(repo, { kinds: ['transfer'] }), ['c_out']);
  assert.deepEqual(await ids(repo, { kinds: ['expense'] }), ['a', 'd']);
  assert.deepEqual(await ids(repo, { tagId: tag }), ['d']);
  assert.deepEqual(await ids(repo, { categoryId: 'cat_food' }), ['a']);
  assert.deepEqual(await ids(repo, { from: day(25), to: day(25) }), ['c_out', 'b']);
});

test('F01-SQL-07: list trả transferToWalletId cho chuyển ví; phân trang bằng con trỏ: a,c rồi b,d', async () => {
  const { repo } = await seedSpecData();
  const p1 = await repo.list({}, null, 2);
  assert.deepEqual(p1.map((r) => r.transaction.id), ['a', 'c_out']);
  assert.equal(p1[0].transferToWalletId, null);
  assert.equal(p1[1].transferToWalletId, 'w_cash');
  const last = p1[1].transaction;
  const p2 = await repo.list({}, { occurredOn: last.occurredOn, createdAt: last.createdAt, id: last.id }, 2);
  assert.deepEqual(p2.map((r) => r.transaction.id), ['b', 'd']);
});

test('F01-SQL-08: findPair trả transfer_out trước, kể cả đã xóa', async () => {
  const { repo } = await seedSpecData();
  assert.deepEqual((await repo.findPair('p1')).map((r) => r.id), ['c_out', 'c_in']);
  assert.deepEqual(await repo.findPair('khong_co'), []);
});

test('F01-SQL-09: getLastUsed lấy theo created_at giảm dần, bỏ qua dòng đã xóa và chuyển ví', async () => {
  const { repo } = await seedSpecData();
  const last = await repo.getLastUsed();
  assert.equal(last.expenseCategoryId, 'cat_food'); // a (26/11 03:00) mới hơn d; e đã xóa
  assert.equal(last.incomeCategoryId, 'cat_salary');
  assert.equal(last.walletId, 'w_cash'); // a
  const { repo: empty } = await setup();
  assert.deepEqual(await empty.getLastUsed(), { expenseCategoryId: null, incomeCategoryId: null, walletId: null });
});

test('F01-SQL-10: getTagNames với danh sách rỗng trả Map rỗng', async () => {
  const { repo } = await setup();
  assert.equal((await repo.getTagNames([])).size, 0);
});

test('TC-SQL-05: xóa ví có giao dịch khi foreign_keys = ON bị ràng buộc chặn', async () => {
  const { db, repo } = await setup();
  await repo.create(makeTx({ id: 't1', walletId: 'w_cash' }), []);
  await assert.rejects(db.runAsync("DELETE FROM wallets WHERE id = 'w_cash'"), /FOREIGN KEY constraint failed/);
  // ví không có giao dịch thì xóa được (kiểm chứng ràng buộc là thứ chặn, không phải lỗi khác)
  await db.runAsync("INSERT INTO wallets (id, name, name_key, type, sort_order, created_at, updated_at) VALUES ('w_tmp', 'Tạm', 'tạm', 'cash', 9, ?, ?)", [ts('01T00:00:00'), ts('01T00:00:00')]);
  await db.runAsync("DELETE FROM wallets WHERE id = 'w_tmp'");
});

test('F08-SQL-01: lưu source = "chat" giữ dirty = 1 và getCategoryStats bỏ qua xóa mềm & chuyển ví', async () => {
  const { db, repo } = await setup();
  await repo.create(makeTx({ id: 't_chat_1', source: 'chat', amount: 40_000 as Vnd, categoryId: 'cat_food' }), []);
  await repo.create(makeTx({ id: 't_chat_2', source: 'chat', amount: 60_000 as Vnd, categoryId: 'cat_food' }), []);
  await repo.create(makeTx({ id: 't_chat_3', source: 'manual', amount: 50_000 as Vnd, categoryId: 'cat_food' }), []);
  await repo.create(makeTx({ id: 't_del', source: 'chat', amount: 900_000 as Vnd, categoryId: 'cat_food', deletedAt: ts('26T05:00:00') }), []);
  const saved = await db.getFirstAsync<{ source: string; dirty: number }>('SELECT source, dirty FROM transactions WHERE id = ?', ['t_chat_1']);
  assert.deepEqual({ source: saved?.source, dirty: saved?.dirty }, { source: 'chat', dirty: 1 });
  const stats = await repo.getCategoryStats('cat_food');
  assert.deepEqual(stats, { categoryId: 'cat_food', count: 3, totalAmount: 150_000, avgAmount: 50_000 });
  const emptyStats = await repo.getCategoryStats('cat_transport');
  assert.deepEqual(emptyStats, { categoryId: 'cat_transport', count: 0, totalAmount: 0, avgAmount: 0 });
});

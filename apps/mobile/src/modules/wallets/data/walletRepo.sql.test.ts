// Kiểm SQL của walletRepo bằng SQLite thật chạy migration thật (20 §3). Không phải TC trong spec,
// nên dùng mã WALLET-SQL-nn.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DomainError } from '@/core/errors';
import { openMigratedMemoryDb } from '@/test-support/sqlite';
import { makeWallet } from '@/test-support/fakes';
import { createWalletRepo } from './walletRepo';
import type { IsoTimestamp, Vnd } from '@/core/types';

const T = '2026-11-26T03:00:00.000Z' as IsoTimestamp;
const cash = () => makeWallet({ id: 'w_cash', name: 'Tiền mặt', nameKey: 'tiền mặt', sortOrder: 1, initialBalance: 1_000_000 as Vnd });
const mb = () => makeWallet({ id: 'w_mb', name: 'MB Bank', nameKey: 'mb bank', sortOrder: 2, type: 'bank', color: '#1976D2' });

async function setup() {
  const db = await openMigratedMemoryDb();
  return { db, repo: createWalletRepo(db) };
}
const strip = ({ nameKey: _k, ...w }: ReturnType<typeof cash>) => w;

test('WALLET-SQL-01: insert rồi findById trả đúng dữ liệu; id trùng → duplicate', async () => {
  const { repo } = await setup();
  assert.equal(await repo.insert(cash()), 'created');
  assert.deepEqual(await repo.findById('w_cash'), strip(cash()));
  assert.equal(await repo.insert(cash()), 'duplicate');
  assert.equal(await repo.findById('khong_co'), null);
});

test('WALLET-SQL-02: list sắp theo sort_order; includeArchived; countActive; maxSortOrder kể cả ví lưu trữ', async () => {
  const { repo } = await setup();
  assert.equal(await repo.maxSortOrder(), 0);
  await repo.insert(mb());
  await repo.insert(cash());
  await repo.insert(makeWallet({ id: 'w_old', name: 'Ví cũ', nameKey: 'ví cũ', sortOrder: 7, archivedAt: T }));
  assert.deepEqual((await repo.list(false)).map((w) => w.id), ['w_cash', 'w_mb']);
  assert.deepEqual((await repo.list(true)).map((w) => w.id), ['w_cash', 'w_mb', 'w_old']);
  assert.equal(await repo.countActive(), 2);
  assert.equal(await repo.maxSortOrder(), 7);
});

test('WALLET-SQL-03: findActiveByNameKey bỏ qua ví đã lưu trữ', async () => {
  const { repo } = await setup();
  await repo.insert(cash());
  await repo.insert(makeWallet({ id: 'w_old', name: 'Ví cũ', nameKey: 'ví cũ', sortOrder: 7, archivedAt: T }));
  assert.equal((await repo.findActiveByNameKey('tiền mặt'))?.id, 'w_cash');
  assert.equal(await repo.findActiveByNameKey('ví cũ'), null);
});

test('WALLET-SQL-04: update đổi trường và updated_at; không có id → false; trùng tên → DomainError', async () => {
  const { repo } = await setup();
  await repo.insert(cash());
  await repo.insert(mb());
  const later = '2026-11-27T03:00:00.000Z' as IsoTimestamp;
  const patch = { name: 'Tiền mặt', nameKey: 'tiền mặt', type: 'cash' as const, initialBalance: 1_500_000 as Vnd, color: '#2E7D32' };
  assert.equal(await repo.update('w_cash', patch, later), true);
  const w = await repo.findById('w_cash');
  assert.equal(w?.initialBalance, 1_500_000);
  assert.equal(w?.updatedAt, later);
  assert.equal(w?.createdAt, T);
  assert.equal(await repo.update('khong_co', patch, later), false);
  await assert.rejects(
    repo.update('w_cash', { ...patch, name: 'MB Bank', nameKey: 'mb bank' }, later),
    (e: unknown) => e instanceof DomainError && e.code === 'WALLET_NAME_TAKEN',
  );
});

test('WALLET-SQL-05: setArchived lưu trữ rồi khôi phục; khôi phục trùng tên → WALLET_RESTORE_CONFLICT', async () => {
  const { repo } = await setup();
  await repo.insert(cash());
  await repo.insert(mb());
  assert.equal(await repo.setArchived('w_mb', T, T), true);
  assert.equal((await repo.findById('w_mb'))?.archivedAt, T);
  // tạo ví mới cùng tên khi ví cũ đã lưu trữ: chỉ mục duy nhất chỉ áp dụng cho ví đang dùng
  await repo.insert(makeWallet({ id: 'w_mb2', name: 'mb bank', nameKey: 'mb bank', sortOrder: 3 }));
  await assert.rejects(
    repo.setArchived('w_mb', null, T),
    (e: unknown) => e instanceof DomainError && e.code === 'WALLET_RESTORE_CONFLICT',
  );
  assert.equal(await repo.setArchived('khong_co', T, T), false);
});

test('WALLET-SQL-06: chỉ mục chặn hai ví đang dùng cùng name_key khi insert → DomainError WALLET_NAME_TAKEN', async () => {
  const { repo } = await setup();
  await repo.insert(cash());
  await assert.rejects(
    repo.insert(makeWallet({ id: 'w_other', name: 'TIỀN MẶT', nameKey: 'tiền mặt', sortOrder: 2 })),
    (e: unknown) => e instanceof DomainError && e.code === 'WALLET_NAME_TAKEN',
  );
});

test('WALLET-SQL-07: hai yêu cầu lưu trữ đồng thời vẫn còn một ví đang dùng', async () => {
  const { db, repo } = await setup();
  await repo.insert(cash());
  await repo.insert(mb());
  const results = await Promise.allSettled([repo.setArchived('w_cash', T, T), repo.setArchived('w_mb', T, T)]);
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  const failure = results.find((r) => r.status === 'rejected');
  assert.ok(failure?.status === 'rejected' && failure.reason instanceof DomainError);
  assert.equal(failure.reason.code, 'WALLET_LAST_ACTIVE');
  assert.equal(await repo.countActive(), 1);
  db.raw.close();
});

test('WALLET-SQL-08: CRUD ví đã đồng bộ cập nhật thời gian và đánh dấu dirty', async () => {
  const { db, repo } = await setup();
  await repo.insert(cash());
  await repo.insert(mb());
  const syncedAt = '2026-11-26T04:00:00.000Z';
  const later = '2026-11-27T03:00:00.000Z' as IsoTimestamp;
  const markSynced = () => db.runAsync('UPDATE wallets SET dirty = 0, synced_at = ? WHERE id = ?', [syncedAt, 'w_mb']);
  const assertDirty = async () => {
    const row = await db.getFirstAsync<{ dirty: number; updated_at: string }>('SELECT dirty, updated_at FROM wallets WHERE id = ?', ['w_mb']);
    assert.equal(row?.dirty, 1);
    assert.equal(row?.updated_at, later);
  };
  await markSynced();
  await repo.update('w_mb', { name: 'MB mới', nameKey: 'mb mới', type: 'bank', initialBalance: 100 as Vnd, color: '#1976D2' }, later);
  await assertDirty();
  await markSynced();
  await repo.setArchived('w_mb', later, later);
  await assertDirty();
  await markSynced();
  await repo.setArchived('w_mb', null, later);
  await assertDirty();
  db.raw.close();
});

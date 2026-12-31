import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWalletRepo } from '@/modules/wallets/data/walletRepo';
import { createWalletService } from '@/modules/wallets/logic/walletService';
import { FakeSettings, fixedClock, FIXED_NOW } from '@/test-support/fakes';
import { openMigratedMemoryDb } from '@/test-support/sqlite';

async function setup() {
  const db = await openMigratedMemoryDb();
  const settings = new FakeSettings();
  const svc = createWalletService({ repo: createWalletRepo(db), settings, clock: fixedClock });
  for (const [id, name] of [['w1', 'Tiền mặt'], ['w2', 'Ví nhầm']] as const) {
    const r = await svc.create({ id, name, type: 'cash', initialBalance: 0, color: '#2E7D32' });
    assert.ok(r.ok);
  }
  const addTx = (walletId: string, deletedAt: string | null) =>
    db.runAsync(
      "INSERT INTO transactions (id, kind, amount, wallet_id, category_id, occurred_on, created_at, updated_at, deleted_at) VALUES ('t1', 'expense', 1000, ?, 'cat_food', '2026-11-26', ?, ?, ?)",
      [walletId, FIXED_NOW, FIXED_NOW, deletedAt],
    );
  return { db, svc, settings, addTx };
}

test('WALLET-DEL-01: ví chưa có giao dịch xóa được, ghi tombstone và bỏ ví mặc định', async () => {
  const { db, svc, settings } = await setup();
  await svc.setDefault('w2');
  assert.equal(await svc.canDelete('w2'), true);
  assert.ok((await svc.remove('w2')).ok);
  assert.equal(await svc.getWallet('w2'), null);
  assert.equal(await settings.get('default_wallet_id'), '');
  const tomb = await db.getFirstAsync<{ row_id: string }>("SELECT row_id FROM sync_tombstones WHERE table_name = 'wallets'");
  assert.equal(tomb?.row_id, 'w2');
});

test('WALLET-DEL-02: ví có giao dịch (kể cả đã xóa mềm) không xóa được', async () => {
  const { svc, addTx } = await setup();
  await addTx('w2', FIXED_NOW);
  assert.equal(await svc.canDelete('w2'), false);
  const r = await svc.remove('w2');
  assert.equal(!r.ok && r.error.code, 'WALLET_IN_USE');
  assert.ok(await svc.getWallet('w2'));
});

test('WALLET-DEL-03: không xóa ví đang dùng cuối cùng', async () => {
  const { svc } = await setup();
  assert.ok((await svc.remove('w2')).ok);
  assert.equal(await svc.canDelete('w1'), false);
  const r = await svc.remove('w1');
  assert.equal(!r.ok && r.error.code, 'WALLET_LAST_ACTIVE');
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { IsoDate, Vnd } from '@/core/types';
import { composeApp } from '@/config/composition';
import { fixedClock } from '@/test-support/fakes';
import { openMigratedMemoryDb } from '@/test-support/sqlite';
import type { NewDraftInput } from '@/modules/drafts';

const TODAY = '2026-11-26' as IsoDate;

async function setup() {
  const db = await openMigratedMemoryDb();
  let n = 0;
  const app = composeApp({ db, clock: fixedClock, ids: { next: () => `id${++n}` } });
  const wallet = await app.wallets.create({ id: 'w1', name: 'Tiền mặt', type: 'cash', initialBalance: 1_000_000, color: '#2E7D32' });
  const bank = await app.wallets.create({ id: 'w2', name: 'VCB', type: 'bank', initialBalance: 5_000_000, color: '#1976D2' });
  assert.ok(wallet.ok && bank.ok);
  const count = async () => (await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM transactions'))!.n;
  return { db, app, count };
}

const input = (p: Partial<NewDraftInput> = {}): NewDraftInput => ({
  id: 'd1',
  transactionId: 'tx1',
  origin: 'chat',
  kind: 'expense',
  amount: 45_000 as Vnd,
  occurredOn: TODAY,
  walletId: 'w1',
  categoryId: 'cat_food',
  note: 'ăn trưa',
  ...p,
});

test('TC-DRF-01: thêm bản nháp không tạo giao dịch và không đổi số dư', async () => {
  const { app, count } = await setup();
  const added = await app.drafts.add(input());
  assert.ok(added.ok);
  assert.equal(await count(), 0);
  assert.equal(await app.drafts.countPending(), 1);
  const balances = await app.balances.getWalletBalances();
  assert.equal(balances.items.find((i) => i.walletId === 'w1')!.balance, 1_000_000);
});

test('TC-DRF-02: xác nhận nhiều lần chỉ tạo một giao dịch, nguồn theo nơi nhập', async () => {
  const { app, count } = await setup();
  await app.drafts.add(input({ origin: 'receipt' }));
  const [a, b] = await Promise.all([app.drafts.confirm('d1'), app.drafts.confirm('d1')]);
  assert.ok(a.ok && b.ok);
  assert.equal(await count(), 1);
  const tx = await app.transactions.get('tx1');
  assert.ok(tx.ok);
  if (tx.ok) assert.equal(tx.value.transaction.source, 'ocr');
  assert.equal(await app.drafts.countPending(), 0);
});

test('TC-DRF-03: bỏ rồi khôi phục; khoản đã bỏ không xác nhận được', async () => {
  const { app, count } = await setup();
  await app.drafts.add(input());
  assert.ok((await app.drafts.reject('d1')).ok);
  const denied = await app.drafts.confirm('d1');
  assert.equal(denied.ok, false);
  assert.equal(await count(), 0);
  assert.ok((await app.drafts.restore('d1')).ok);
  assert.equal(await app.drafts.countPending(), 1);
});

test('TC-DRF-04: chi vượt số dư ví bị chặn, bản nháp vẫn còn chờ', async () => {
  const { app, count } = await setup();
  await app.drafts.add(input({ amount: 2_000_000 as Vnd }));
  const r = await app.drafts.confirm('d1');
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.error.fields?.walletId?.code, 'DRAFT_INSUFFICIENT_BALANCE');
  assert.equal(await count(), 0);
  assert.equal(await app.drafts.countPending(), 1);
});

test('TC-DRF-05: khoản nghi chuyển ví chỉ thành chuyển ví khi người dùng chọn', async () => {
  const { app, count } = await setup();
  await app.drafts.add(input({ transfer: { fromWalletId: 'w2', toWalletId: 'w1' }, walletId: 'w2' }));
  assert.equal(await count(), 0);
  assert.ok((await app.drafts.confirm('d1', { asTransfer: true })).ok);
  assert.equal(await count(), 2);
  const pair = await app.transfers.get('tx1');
  assert.ok(pair.ok);
});

test('TC-DRF-06: cảnh báo trùng với bản nháp trước và với giao dịch đã lưu', async () => {
  const { app } = await setup();
  await app.drafts.add(input());
  await app.drafts.add(input({ id: 'd2', transactionId: 'tx2' }));
  const second = await app.drafts.warningsOf('d2');
  assert.equal(second.duplicate?.isDraft, true);
  assert.equal((await app.drafts.warningsOf('d1')).duplicate, null);
  await app.drafts.confirm('d1');
  assert.equal((await app.drafts.warningsOf('d2')).duplicate?.isDraft, false);
});

test('TC-DRF-07: xác nhận tất cả bỏ qua khoản có cảnh báo', async () => {
  const { app, count } = await setup();
  await app.drafts.add(input());
  await app.drafts.add(input({ id: 'd2', transactionId: 'tx2' }));
  await app.drafts.add(input({ id: 'd3', transactionId: 'tx3', amount: 30_000 as Vnd, note: 'cà phê' }));
  await app.drafts.add(input({ id: 'd4', transactionId: 'tx4', amount: 70_000 as Vnd, transfer: { fromWalletId: 'w2', toWalletId: 'w1' } }));
  const result = await app.drafts.confirmClean();
  assert.deepEqual(result, { saved: 2, skipped: 2 });
  assert.equal(await count(), 2);
});

test('TC-DRF-08: bảo trì đóng bản nháp đã có giao dịch (lưu từ biểu mẫu ảnh)', async () => {
  const { app, count } = await setup();
  await app.drafts.add(input({ origin: 'receipt' }));
  const saved = await app.transactions.create({
    id: 'tx1', kind: 'expense', amount: 45_000, categoryId: 'cat_food', walletId: 'w1',
    occurredOn: TODAY, note: null, tagNames: [], source: 'ocr',
  });
  assert.ok(saved.ok);
  await app.drafts.maintain();
  const d = await app.drafts.get('d1');
  assert.ok(d.ok);
  if (d.ok) assert.equal(d.value.status, 'confirmed');
  assert.equal(await count(), 1);
});

test('TC-DRF-09: sửa bản nháp chặn số tiền và ngày không hợp lệ', async () => {
  const { app } = await setup();
  await app.drafts.add(input());
  const badAmount = await app.drafts.update('d1', { amount: 0 as Vnd });
  const badDate = await app.drafts.update('d1', { occurredOn: '2026-12-31' as IsoDate });
  assert.equal(badAmount.ok, false);
  assert.equal(badDate.ok, false);
  const ok = await app.drafts.update('d1', { amount: 50_000 as Vnd, note: '  bún bò ' });
  assert.ok(ok.ok);
  if (ok.ok) assert.equal(ok.value.note, 'bún bò');
});

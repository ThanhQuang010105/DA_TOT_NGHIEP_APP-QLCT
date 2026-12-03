import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { createTransactionsApi } from './transactionsApi';
import { FIXED_NOW, FakeTransactionRepo, FakeWalletRepo, fixedClock, makeTx, makeWallet } from '@/test-support/fakes';
import { cat } from '@/test-support/reportData';
import type { RecurringDraft, TransactionChangeEvent } from '../types';
import type { IdGenerator, IsoDate, Vnd } from '@/core/types';

const cats = [cat('cat_ent', 'Giải trí', 'expense'), cat('cat_salary', 'Lương', 'income')];
function setup(opts: { existing?: ReturnType<typeof makeTx>[]; onChanged?: (e: TransactionChangeEvent) => void } = {}) {
  const repo = new FakeTransactionRepo(opts.existing ?? []);
  const wrepo = new FakeWalletRepo([makeWallet({ id: 'w_cash', name: 'Tiền mặt' })]);
  const events: TransactionChangeEvent[] = [];
  let n = 0;
  const newId: IdGenerator = { next: () => `n${++n}` };
  const api = createTransactionsApi({
    repo,
    categories: { findById: async (id) => cats.find((c) => c.id === id) ?? null, list: async (k) => cats.filter((c) => c.kind === k) },
    wallets: { getWallet: (id) => wrepo.findById(id) },
    clock: fixedClock,
    newId,
    onChanged: opts.onChanged ?? ((e) => void events.push(e)),
  });
  return { api, repo, events };
}
const draft = (dueOn: string, over: Partial<RecurringDraft> = {}): RecurringDraft => ({
  ruleId: 'r1', dueOn: dueOn as IsoDate, occurredOn: dueOn as IsoDate, kind: 'expense', walletId: 'w_cash',
  categoryId: 'cat_ent', amount: 260_000 as Vnd, note: null, ...over,
});

test('F06-API-01: createRecurringBatch tạo giao dịch source recurring, id từ IdGenerator, dấu thời gian = đồng hồ', async () => {
  const { api, repo } = setup();
  const r = await api.createRecurringBatch([draft('2026-09-30'), draft('2026-10-31')]);
  assert.deepEqual(r, { createdIds: ['n1', 'n2'], skipped: 0 });
  const row = repo.batchCalls[0][0];
  assert.deepEqual(
    { source: row.source, rule: row.recurringRuleId, due: row.recurringDueOn, on: row.occurredOn, created: row.createdAt, upd: row.updatedAt, del: row.deletedAt, pair: row.transferPairId },
    { source: 'recurring', rule: 'r1', due: '2026-09-30', on: '2026-09-30', created: FIXED_NOW, upd: FIXED_NOW, del: null, pair: null },
  );
});
test('F06-API-02: phát onChanged (create) cho TỪNG giao dịch được tạo, không phát cho kỳ bị bỏ qua', async () => {
  const dup = makeTx({ id: 'old', recurringRuleId: 'r1', recurringDueOn: '2026-10-31' as IsoDate, source: 'recurring' });
  const { api, events } = setup({ existing: [dup] });
  const r = await api.createRecurringBatch([draft('2026-09-30'), draft('2026-10-31')]);
  assert.equal(r.skipped, 1);
  assert.equal(r.createdIds.length, 1);
  assert.equal(events.length, 1);
  assert.deepEqual(events[0], {
    action: 'create', before: null,
    after: { kind: 'expense', categoryId: 'cat_ent', walletId: 'w_cash', occurredOn: '2026-09-30', amount: 260_000 },
  });
});
test('F06-API-03: ví không tồn tại hoặc hạng mục sai loại → ném lỗi, không ghi gì', async () => {
  const { api, repo } = setup();
  await assert.rejects(api.createRecurringBatch([draft('2026-10-31', { walletId: 'khong_co' })]), /INTERNAL_ERROR/);
  await assert.rejects(api.createRecurringBatch([draft('2026-10-31', { categoryId: 'cat_salary' })]), /INTERNAL_ERROR/);
  await assert.rejects(api.createRecurringBatch([draft('2026-10-31', { categoryId: 'khong_co' })]), /INTERNAL_ERROR/);
  assert.equal(repo.batchCalls.length, 0);
});
test('F06-API-04: lô rỗng không gọi repo; onChanged ném lỗi không làm hỏng lô', async () => {
  const warn = mock.method(console, 'warn', () => {});
  const { api, repo } = setup({ onChanged: () => { throw new Error('boom'); } });
  assert.deepEqual(await api.createRecurringBatch([]), { createdIds: [], skipped: 0 });
  assert.equal(repo.batchCalls.length, 0);
  const r = await api.createRecurringBatch([draft('2026-10-31')]);
  assert.equal(r.createdIds.length, 1);
  warn.mock.restore();
});
test('F06-API-05: getCategory và listCategories chuyển tiếp xuống categories repo', async () => {
  const { api } = setup();
  assert.equal((await api.getCategory('cat_ent'))?.name, 'Giải trí');
  assert.equal(await api.getCategory('khong_co'), null);
  assert.deepEqual((await api.listCategories('income')).map((c) => c.id), ['cat_salary']);
});

import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { createTransactionService } from './createTransactionService';
import {
  FIXED_NOW, FakeSettings, FakeTransactionRepo, FakeWalletRepo, fixedClock, makeTx, makeWallet,
} from '@/test-support/fakes';
import type { Category, CreateTransactionInput, TransactionChangeEvent, TransactionListRow } from '../types';
import type { AppError, IdGenerator, Result } from '@/core/types';

const cat = (id: string, kind: 'expense' | 'income', archived = false): Category => ({
  id, code: null, name: id, kind, icon: 'ellipsis', color: '#616161', isDefault: true, sortOrder: 1,
  archivedAt: archived ? FIXED_NOW : null, createdAt: FIXED_NOW, updatedAt: FIXED_NOW,
});

function setup(rows = [makeTx({ id: 't1' })], opts: { walletMissing?: boolean; onChanged?: (e: TransactionChangeEvent) => void } = {}) {
  const repo = new FakeTransactionRepo(rows);
  const wrepo = new FakeWalletRepo(opts.walletMissing ? [] : [makeWallet({ id: 'w1', name: 'W1' })]);
  const cats = [cat('cat_food', 'expense'), cat('cat_transport', 'expense'), cat('cat_salary', 'income'), cat('cat_old', 'expense', true)];
  const events: TransactionChangeEvent[] = [];
  let n = 0;
  const newId: IdGenerator = { next: () => `tag${++n}` };
  const svc = createTransactionService({
    repo,
    categories: { findById: async (id) => cats.find((c) => c.id === id) ?? null, firstActive: async () => null },
    wallets: { getWallet: (id) => wrepo.findById(id), listActiveWallets: () => wrepo.list(false) },
    settings: new FakeSettings(),
    clock: fixedClock,
    newId,
    onChanged: opts.onChanged ?? ((e) => void events.push(e)),
  });
  return { repo, svc, events };
}
const create = (p: Partial<CreateTransactionInput> = {}): CreateTransactionInput => ({
  id: 'n1', kind: 'expense', amount: 50000, categoryId: 'cat_food', walletId: 'w1',
  occurredOn: '2026-11-26', note: null, tagNames: [], ...p,
});
const errOf = <T,>(r: Result<T>): AppError => {
  assert.equal(r.ok, false);
  return (r as { ok: false; error: AppError }).error;
};
const valOf = <T,>(r: Result<T>): T => {
  assert.equal(r.ok, true, JSON.stringify(r));
  return (r as { ok: true; value: T }).value;
};
const upd = { kind: 'expense' as const, amount: 55000, categoryId: 'cat_food', walletId: 'w1', occurredOn: '2026-11-26', note: null, tagNames: [] };

test('TC-F01-58: create hợp lệ ghi đúng dòng và phát onChanged một lần', async () => {
  const { svc, repo, events } = setup([]);
  valOf(await svc.create(create({ note: '  ăn phở  ' })));
  assert.equal(repo.createCalls.length, 1);
  assert.deepEqual(repo.createCalls[0].row, {
    id: 'n1', kind: 'expense', walletId: 'w1', categoryId: 'cat_food', amount: 50000, occurredOn: '2026-11-26',
    note: 'ăn phở', transferPairId: null, source: 'manual', recurringRuleId: null, recurringDueOn: null,
    createdAt: FIXED_NOW, updatedAt: FIXED_NOW, deletedAt: null,
  });
  assert.deepEqual(events, [
    { action: 'create', before: null, after: { kind: 'expense', categoryId: 'cat_food', walletId: 'w1', occurredOn: '2026-11-26', amount: 50000 } },
  ]);
});
test('TC-F01-59: note toàn khoảng trắng → null', async () => {
  const { svc, repo } = setup([]);
  valOf(await svc.create(create({ note: '   ' })));
  assert.equal(repo.createCalls[0].row.note, null);
});
test('TC-F01-60: thẻ trùng gộp, giữ cách viết đầu', async () => {
  const { svc, repo } = setup([]);
  valOf(await svc.create(create({ tagNames: ['Đi chơi', 'đi chơi', '#Du lịch'] })));
  assert.deepEqual(
    repo.createCalls[0].tags.map(({ name, nameKey }) => ({ name, nameKey })),
    [{ name: 'Đi chơi', nameKey: 'đi chơi' }, { name: 'Du lịch', nameKey: 'du lịch' }],
  );
});
test("TC-F01-61: repo trả 'duplicate' → ok với bản đã có, không phát onChanged", async () => {
  const { svc, events } = setup([makeTx({ id: 'n1', amount: 12345 as never })]);
  assert.equal(valOf(await svc.create(create())).amount, 12345);
  assert.equal(events.length, 0);
});
test('TC-F01-62: thu nhưng hạng mục chi → CATEGORY_KIND_MISMATCH, repo không gọi', async () => {
  const { svc, repo } = setup([]);
  const e = errOf(await svc.create(create({ kind: 'income' })));
  assert.equal(e.code, 'VALIDATION_FAILED');
  assert.equal(e.fields?.categoryId.code, 'CATEGORY_KIND_MISMATCH');
  assert.equal(repo.createCalls.length, 0);
});
test('TC-F01-63: getWallet trả null → WALLET_NOT_FOUND', async () => {
  const { svc } = setup([], { walletMissing: true });
  assert.equal(errOf(await svc.create(create())).fields?.walletId.code, 'WALLET_NOT_FOUND');
});
test('TC-F01-64: ngày tương lai và amount null cùng lỗi', async () => {
  const { svc } = setup([]);
  const e = errOf(await svc.create(create({ occurredOn: '2026-11-27', amount: null })));
  assert.equal(e.fields?.occurredOn.code, 'DATE_IN_FUTURE');
  assert.equal(e.fields?.amount.code, 'AMOUNT_REQUIRED');
});
test('TC-F01-65: onChanged ném lỗi vẫn ok', async () => {
  const warn = mock.method(console, 'warn', () => {});
  const { svc } = setup([], { onChanged: () => { throw new Error('boom'); } });
  assert.equal((await svc.create(create())).ok, true);
  warn.mock.restore();
});

test('TC-F01-66: update 50000 → 55000, updated_at đổi, created_at/kind/source giữ', async () => {
  const { svc, repo, events } = setup();
  const r = valOf(await svc.update('t1', upd));
  assert.equal(r.amount, 55000);
  assert.equal(r.updatedAt, FIXED_NOW);
  assert.equal(r.createdAt, '2026-11-20T00:00:00.000Z');
  assert.equal(r.kind, 'expense');
  assert.equal(r.source, 'manual');
  assert.equal(repo.updateCalls[0].updatedAt, FIXED_NOW);
  assert.equal(events[0].action, 'update');
  assert.equal(events[0].before?.amount, 50000);
  assert.equal(events[0].after?.amount, 55000);
});
test('TC-F01-67: update dòng transfer_out → USE_TRANSFER_UPDATE', async () => {
  const { svc } = setup([makeTx({ id: 'o1', kind: 'transfer_out', categoryId: null, transferPairId: 'p1' })]);
  const e = errOf(await svc.update('o1', upd));
  assert.equal(e.code, 'USE_TRANSFER_UPDATE');
  assert.equal(e.message, 'Chuyển ví cần sửa ở màn hình chuyển tiền.');
});
test('TC-F01-68: update id không có hoặc đã xóa → TRANSACTION_NOT_FOUND', async () => {
  const { svc } = setup([makeTx({ id: 'd1', deletedAt: FIXED_NOW })]);
  assert.equal(errOf(await svc.update('khong_co', upd)).code, 'TRANSACTION_NOT_FOUND');
  const e = errOf(await svc.update('d1', upd));
  assert.equal(e.code, 'TRANSACTION_NOT_FOUND');
  assert.equal(e.message, 'Không tìm thấy giao dịch.');
});
test('TC-F01-69: update giữ nguyên hạng mục đã lưu trữ → ok; đổi sang hạng mục lưu trữ khác → lỗi', async () => {
  const { svc } = setup([makeTx({ id: 't1', categoryId: 'cat_old' })]);
  assert.equal((await svc.update('t1', { ...upd, categoryId: 'cat_old' })).ok, true);
  const { svc: svc2 } = setup();
  assert.equal(errOf(await svc2.update('t1', { ...upd, categoryId: 'cat_old' })).fields?.categoryId.code, 'CATEGORY_ARCHIVED');
});
test('TC-F01-69b: update đổi kind expense → income với danh mục thu hợp lệ và phát before/after kind', async () => {
  const { svc, events } = setup();
  const bad = errOf(await svc.update('t1', { ...upd, kind: 'income', categoryId: 'cat_food' }));
  assert.equal(bad.fields?.categoryId.code, 'CATEGORY_KIND_MISMATCH');
  const r = valOf(await svc.update('t1', { ...upd, kind: 'income', categoryId: 'cat_salary' }));
  assert.equal(r.kind, 'income');
  assert.equal(r.categoryId, 'cat_salary');
  assert.equal(events[0].action, 'update');
  assert.equal(events[0].before?.kind, 'expense');
  assert.equal(events[0].after?.kind, 'income');
});

test('TC-F01-70: remove giao dịch chi', async () => {
  const { svc, repo, events } = setup();
  assert.deepEqual(valOf(await svc.remove('t1')), { removedIds: ['t1'] });
  assert.deepEqual(repo.setDeletedCalls, [{ ids: ['t1'], deletedAt: FIXED_NOW, updatedAt: FIXED_NOW }]);
  assert.equal(events[0].action, 'remove');
  assert.equal(events[0].before?.amount, 50000);
  assert.equal(events[0].after, null);
});
const pair = () => [
  makeTx({ id: 'o1', kind: 'transfer_out', categoryId: null, transferPairId: 'p1', walletId: 'w_mb' }),
  makeTx({ id: 'i1', kind: 'transfer_in', categoryId: null, transferPairId: 'p1', walletId: 'w_cash' }),
];
test('TC-F01-71: remove dòng transfer_out → xóa cả cặp, một lần setDeleted', async () => {
  const { svc, repo, events } = setup(pair());
  assert.deepEqual(valOf(await svc.remove('o1')), { removedIds: ['o1', 'i1'] });
  assert.equal(repo.setDeletedCalls.length, 1);
  assert.deepEqual(repo.setDeletedCalls[0].ids, ['o1', 'i1']);
  assert.equal(events.length, 1);
  assert.equal(events[0].before?.kind, 'transfer_out');
});
test('TC-F01-72: remove id không có hoặc đã xóa → TRANSACTION_NOT_FOUND', async () => {
  const { svc } = setup([makeTx({ id: 'd1', deletedAt: FIXED_NOW })]);
  assert.equal(errOf(await svc.remove('khong_co')).code, 'TRANSACTION_NOT_FOUND');
  assert.equal(errOf(await svc.remove('d1')).code, 'TRANSACTION_NOT_FOUND');
});
test('TC-F01-73: restore cả cặp → setDeleted(ids, null, now)', async () => {
  const { svc, repo, events } = setup(pair().map((r) => ({ ...r, deletedAt: FIXED_NOW })));
  valOf(await svc.restore(['o1', 'i1']));
  assert.deepEqual(repo.setDeletedCalls, [{ ids: ['o1', 'i1'], deletedAt: null, updatedAt: FIXED_NOW }]);
  assert.equal(events.length, 1); // một sự kiện cho cả cặp
  assert.equal(events[0].action, 'restore');
  assert.equal(events[0].before, null);
});
test('TC-F01-74: restore id không ở trạng thái đã xóa → ok, không phát sự kiện', async () => {
  const { svc, events } = setup();
  assert.equal((await svc.restore(['t1', 'khong_co'])).ok, true);
  assert.equal(events.length, 0);
});

const many = (n: number): TransactionListRow[] =>
  Array.from({ length: n }, (_, i) => ({
    transaction: makeTx({ id: `r${String(i).padStart(3, '0')}`, createdAt: `2026-11-20T00:00:${String(i % 60).padStart(2, '0')}.000Z` as never }),
    transferToWalletId: null,
  }));
test('TC-F01-75: pageSize 30, repo có 31 dòng → 30 dòng + nextCursor, repo gọi limit 31', async () => {
  const { svc, repo } = setup();
  repo.listRows = many(31);
  const page = valOf(await svc.list({}, null, 30));
  assert.equal(page.items.length, 30);
  const last = repo.listRows[29].transaction;
  assert.deepEqual(page.nextCursor, { occurredOn: last.occurredOn, createdAt: last.createdAt, id: last.id });
  assert.equal(repo.listCalls[0].limit, 31);
});
test('TC-F01-76: repo có 5 dòng → nextCursor null', async () => {
  const { svc, repo } = setup();
  repo.listRows = many(5);
  const page = valOf(await svc.list({}, null));
  assert.equal(page.items.length, 5);
  assert.equal(page.nextCursor, null);
});
test('TC-F01-77: pageSize 500 → limit 101', async () => {
  const { svc, repo } = setup();
  valOf(await svc.list({}, null, 500));
  assert.equal(repo.listCalls[0].limit, 101);
});
test('TC-F01-78: pageSize 0 → limit 2', async () => {
  const { svc, repo } = setup();
  valOf(await svc.list({}, null, 0));
  assert.equal(repo.listCalls[0].limit, 2);
});
test('TC-F01-79: from > to → INVALID_FILTER', async () => {
  const { svc } = setup();
  const e = errOf(await svc.list({ from: '2026-11-30' as never, to: '2026-11-01' as never }, null));
  assert.equal(e.code, 'INVALID_FILTER');
  assert.equal(e.message, 'Khoảng ngày không hợp lệ.');
});

test('F01-EXTRA-06: get trả chi tiết; id đã xóa → TRANSACTION_NOT_FOUND', async () => {
  const { svc } = setup([makeTx({ id: 't1' }), makeTx({ id: 'd1', deletedAt: FIXED_NOW })]);
  assert.equal(valOf(await svc.get('t1')).transaction.id, 't1');
  assert.equal(errOf(await svc.get('d1')).code, 'TRANSACTION_NOT_FOUND');
});
test('F01-EXTRA-07: list báo INVALID_FILTER khi ngày sai định dạng', async () => {
  const { svc } = setup();
  assert.equal(errOf(await svc.list({ from: '26/11/2026' as never }, null)).code, 'INVALID_FILTER');
});

// --- F02 12.5: changeCategory ---------------------------------------------------
function setupCc(extra: ReturnType<typeof makeTx>[] = []) {
  return setup([
    makeTx({ id: 't1', occurredOn: '2026-11-25' as never }),
    makeTx({ id: 'o1', kind: 'transfer_out', categoryId: null, transferPairId: 'p1' }),
    ...extra,
  ]);
}
test('TC-F02-52: changeCategory đổi category_id và updated_at, phát onChanged update', async () => {
  const { svc, repo, events } = setupCc();
  const r = await svc.changeCategory('t1', 'cat_transport');
  const v = valOf(r);
  assert.equal(v.categoryId, 'cat_transport');
  assert.equal(v.updatedAt, FIXED_NOW);
  assert.deepEqual(repo.updateCategoryCalls, [{ id: 't1', categoryId: 'cat_transport', updatedAt: FIXED_NOW }]);
  assert.equal(repo.updateCalls.length, 0);
  assert.equal(events[0].action, 'update');
  assert.equal(events[0].before?.categoryId, 'cat_food');
  assert.equal(events[0].after?.categoryId, 'cat_transport');
});
test('TC-F02-53: changeCategory không đổi → ok, repo không ghi, không phát sự kiện', async () => {
  const { svc, repo, events } = setupCc();
  assert.equal((await svc.changeCategory('t1', 'cat_food')).ok, true);
  assert.equal(repo.updateCategoryCalls.length, 0);
  assert.equal(events.length, 0);
});
test('TC-F02-54: changeCategory dòng chuyển ví → TRANSFER_HAS_NO_CATEGORY', async () => {
  const { svc } = setupCc();
  const e = errOf(await svc.changeCategory('o1', 'cat_food'));
  assert.equal(e.code, 'TRANSFER_HAS_NO_CATEGORY');
  assert.equal(e.message, 'Chuyển ví không có danh mục.');
});
test('TC-F02-55: changeCategory sang hạng mục thu → CATEGORY_KIND_MISMATCH', async () => {
  const { svc } = setupCc();
  assert.equal(errOf(await svc.changeCategory('t1', 'cat_salary')).code, 'CATEGORY_KIND_MISMATCH');
});
test('TC-F02-56: changeCategory sang hạng mục đã lưu trữ → CATEGORY_ARCHIVED', async () => {
  const { svc } = setupCc();
  assert.equal(errOf(await svc.changeCategory('t1', 'cat_old')).code, 'CATEGORY_ARCHIVED');
});
test('TC-F02-57: changeCategory sang hạng mục không có → CATEGORY_NOT_FOUND', async () => {
  const { svc } = setupCc();
  assert.equal(errOf(await svc.changeCategory('t1', 'khong_co')).code, 'CATEGORY_NOT_FOUND');
});
test('TC-F02-58: changeCategory giao dịch không có → TRANSACTION_NOT_FOUND', async () => {
  const { svc } = setupCc();
  assert.equal(errOf(await svc.changeCategory('khong_co', 'cat_food')).code, 'TRANSACTION_NOT_FOUND');
});

test('F01-CAPTURE-01: create ghi đúng source = "ocr" khi truyền từ luồng quét ảnh (mặc định "manual")', async () => {
  const { svc } = setup();
  const r = valOf(await svc.create(create({ id: 't_ocr', source: 'ocr' })));
  assert.equal(r.source, 'ocr');
});

test('F08-TX-01: create ghi đúng source = "chat" và phát onChanged', async () => {
  const { svc, events } = setup();
  const r = valOf(await svc.create(create({ id: 't_chat', source: 'chat', amount: 45_000 })));
  assert.equal(r.source, 'chat');
  assert.equal(events.length, 1);
  assert.equal(events[0].action, 'create');
  assert.equal(events[0].after?.amount, 45_000);
});

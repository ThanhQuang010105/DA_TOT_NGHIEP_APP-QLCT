import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { createTransferService } from './transferService';
import {
  FIXED_NOW, FakeTransactionRepo, FakeWalletRepo, fixedClock, makeTx, makeWallet,
} from '@/test-support/fakes';
import type { FlowTotals, TransactionChangeEvent, CreateTransferInput } from '../types';
import type { AppError, IdGenerator, IsoTimestamp, Result, Vnd } from '@/core/types';

const wallets = () =>
  new FakeWalletRepo([
    makeWallet({ id: 'w_cash', name: 'Tiền mặt', sortOrder: 1, initialBalance: 1_000_000 as Vnd }),
    makeWallet({ id: 'w_mb', name: 'MB Bank', sortOrder: 2, initialBalance: 5_000_000 as Vnd }),
    makeWallet({ id: 'w_old', name: 'Ví cũ', sortOrder: 3, archivedAt: FIXED_NOW }),
  ]);

function pairRows(pairId = 'p1', from = 'w_mb', to = 'w_cash', deleted = false) {
  const common = {
    categoryId: null, amount: 1_000_000 as Vnd, occurredOn: '2026-11-12' as never, transferPairId: pairId,
    deletedAt: deleted ? FIXED_NOW : null,
  };
  return [
    makeTx({ id: `o_${pairId}`, kind: 'transfer_out', walletId: from, ...common }),
    makeTx({ id: `i_${pairId}`, kind: 'transfer_in', walletId: to, ...common }),
  ];
}

function setup(rows = pairRows(), opts: { onChanged?: (e: TransactionChangeEvent) => void; walletMissing?: string } = {}) {
  const repo = new FakeTransactionRepo(rows);
  const wrepo = wallets();
  const events: TransactionChangeEvent[] = [];
  const ids = ['o1', 'i1', 'o2', 'i2'];
  const newId: IdGenerator = { next: () => ids.shift()! };
  const svc = createTransferService({
    repo,
    wallets: { getWallet: async (id) => (id === opts.walletMissing ? null : wrepo.findById(id)) },
    clock: fixedClock,
    newId,
    onChanged: opts.onChanged ?? ((e) => void events.push(e)),
  });
  return { repo, svc, events };
}
const errOf = <T,>(r: Result<T>): AppError => {
  assert.equal(r.ok, false);
  return (r as { ok: false; error: AppError }).error;
};
const valOf = <T,>(r: Result<T>): T => {
  assert.equal(r.ok, true, JSON.stringify(r));
  return (r as { ok: true; value: T }).value;
};
const input = (p: Partial<CreateTransferInput> = {}): CreateTransferInput => ({
  id: 'p1', fromWalletId: 'w_mb', toWalletId: 'w_cash', amount: 1_000_000, occurredOn: '2026-11-12', note: '  rút tiền ', ...p,
});
const upd = { fromWalletId: 'w_mb', toWalletId: 'w_cash', amount: 1_500_000, occurredOn: '2026-11-13', note: null };

test('TC-F03-62: create ghi hai dòng đúng thuộc tính trong một lần gọi repo', async () => {
  const { svc, repo } = setup([]);
  valOf(await svc.create(input()));
  assert.equal(repo.pairCalls.length, 1);
  const { out, inn } = repo.pairCalls[0];
  const shared = {
    categoryId: null, amount: 1_000_000, occurredOn: '2026-11-12', note: 'rút tiền', transferPairId: 'p1',
    source: 'manual', recurringRuleId: null, recurringDueOn: null, createdAt: FIXED_NOW, updatedAt: FIXED_NOW, deletedAt: null,
  };
  assert.deepEqual(out, { id: 'o1', kind: 'transfer_out', walletId: 'w_mb', ...shared });
  assert.deepEqual(inn, { id: 'i1', kind: 'transfer_in', walletId: 'w_cash', ...shared });
});
test('TC-F03-63: create phát onChanged một lần cho dòng transfer_out', async () => {
  const { svc, events } = setup([]);
  valOf(await svc.create(input()));
  assert.deepEqual(events, [
    { action: 'create', before: null, after: { kind: 'transfer_out', categoryId: null, walletId: 'w_mb', occurredOn: '2026-11-12', amount: 1_000_000 } },
  ]);
});
test('TC-F03-64: hai ví cùng w_mb → TRANSFER_SAME_WALLET, repo không gọi', async () => {
  const { svc, repo } = setup([]);
  const e = errOf(await svc.create(input({ toWalletId: 'w_mb' })));
  assert.equal(e.fields?.toWalletId.code, 'TRANSFER_SAME_WALLET');
  assert.equal(repo.pairCalls.length, 0);
});
test('TC-F03-65: cả hai ví null → WALLET_REQUIRED cả hai', async () => {
  const { svc } = setup([]);
  const e = errOf(await svc.create(input({ fromWalletId: null, toWalletId: null })));
  assert.equal(e.fields?.fromWalletId.code, 'WALLET_REQUIRED');
  assert.equal(e.fields?.toWalletId.code, 'WALLET_REQUIRED');
});
test('TC-F03-66: ví đích w_old đã lưu trữ → WALLET_ARCHIVED', async () => {
  const { svc } = setup([]);
  assert.equal(errOf(await svc.create(input({ toWalletId: 'w_old' }))).fields?.toWalletId.code, 'WALLET_ARCHIVED');
});
test('TC-F03-67: getWallet w_mb trả null → WALLET_NOT_FOUND', async () => {
  const { svc } = setup([], { walletMissing: 'w_mb' });
  assert.equal(errOf(await svc.create(input())).fields?.fromWalletId.code, 'WALLET_NOT_FOUND');
});
test('TC-F03-68: amount 0 và ngày tương lai cùng lỗi', async () => {
  const { svc } = setup([]);
  const e = errOf(await svc.create(input({ amount: 0, occurredOn: '2026-11-27' })));
  assert.equal(e.fields?.amount.code, 'AMOUNT_NOT_POSITIVE');
  assert.equal(e.fields?.occurredOn.code, 'DATE_IN_FUTURE');
});
test("TC-F03-69: repo trả 'duplicate' → ok với bản đã có, không phát onChanged", async () => {
  const { svc, events } = setup(pairRows('p1')); // cặp p1 đã có sẵn
  const d = valOf(await svc.create(input()));
  assert.equal(d.outId, 'o_p1');
  assert.equal(events.length, 0);
});
test('F03: xung đột khi cặp đã xóa không báo lưu thành công', async () => {
  const { svc, events } = setup(pairRows('p1', 'w_mb', 'w_cash', true));
  assert.equal(errOf(await svc.create(input())).code, 'TRANSFER_SAVE_CONFLICT');
  assert.equal(events.length, 0);
});

test('TC-F03-70: onChanged ném lỗi vẫn ok', async () => {
  const warn = mock.method(console, 'warn', () => {});
  const { svc } = setup([], { onChanged: () => { throw new Error('boom'); } });
  assert.equal((await svc.create(input())).ok, true);
  warn.mock.restore();
});

test('TC-F03-71: get cặp đầy đủ', async () => {
  const { svc } = setup(pairRows('p1'));
  const d = valOf(await svc.get('p1'));
  assert.deepEqual(
    { out: d.outId, in: d.inId, from: d.fromWalletId, to: d.toWalletId, amount: d.amount },
    { out: 'o_p1', in: 'i_p1', from: 'w_mb', to: 'w_cash', amount: 1_000_000 },
  );
});
test('TC-F03-72: get id không có → TRANSFER_NOT_FOUND', async () => {
  const { svc } = setup();
  const e = errOf(await svc.get('khong_co'));
  assert.equal(e.code, 'TRANSFER_NOT_FOUND');
  assert.equal(e.message, 'Lần chuyển ví không còn tồn tại.');
});
test('TC-F03-73: get cặp đã xóa mềm → TRANSFER_NOT_FOUND', async () => {
  const { svc } = setup(pairRows('p1', 'w_mb', 'w_cash', true));
  assert.equal(errOf(await svc.get('p1')).code, 'TRANSFER_NOT_FOUND');
});
test('TC-F03-74: update đúng patch, updatedAt, onChanged before/after', async () => {
  const { svc, repo, events } = setup();
  repo.updatePairResult = true;
  valOf(await svc.update('p1', upd));
  assert.deepEqual(repo.updatePairCalls, [
    { pairId: 'p1', patch: { fromWalletId: 'w_mb', toWalletId: 'w_cash', amount: 1_500_000, occurredOn: '2026-11-13', note: null }, updatedAt: FIXED_NOW },
  ]);
  assert.equal(events[0].action, 'update');
  assert.equal(events[0].before?.amount, 1_000_000);
  assert.equal(events[0].before?.occurredOn, '2026-11-12');
});
test('TC-F03-75: update id không có → TRANSFER_NOT_FOUND', async () => {
  const { svc } = setup();
  assert.equal(errOf(await svc.update('khong_co', upd)).code, 'TRANSFER_NOT_FOUND');
});
test('TC-F03-76: update cặp từ ví đã lưu trữ, chỉ đổi số tiền → ok', async () => {
  const { svc } = setup(pairRows('p2', 'w_old', 'w_cash'));
  assert.equal((await svc.update('p2', { ...upd, fromWalletId: 'w_old', toWalletId: 'w_cash' })).ok, true);
});
test('TC-F03-77: update đổi ví đích sang w_old → WALLET_ARCHIVED', async () => {
  const { svc } = setup();
  assert.equal(errOf(await svc.update('p1', { ...upd, toWalletId: 'w_old' })).fields?.toWalletId.code, 'WALLET_ARCHIVED');
});
test('TC-F03-78: update hai ví cùng nhau → TRANSFER_SAME_WALLET', async () => {
  const { svc } = setup();
  assert.equal(errOf(await svc.update('p1', { ...upd, toWalletId: 'w_mb' })).fields?.toWalletId.code, 'TRANSFER_SAME_WALLET');
});
test('TC-F03-79: updateTransferPair trả false → TRANSFER_NOT_FOUND, không phát onChanged', async () => {
  const { svc, repo, events } = setup();
  repo.updatePairResult = false;
  assert.equal(errOf(await svc.update('p1', upd)).code, 'TRANSFER_NOT_FOUND');
  assert.equal(events.length, 0);
});

// --- checkSourceBalance (fixture 8.3): w_mb = 5.000.000 + thu 8.000.000 - chuyển ra 1.000.000 ---
const flows = (exclude?: string | null): FlowTotals[] => {
  const p1 = exclude === 'p1';
  return [
    { walletId: 'w_cash', income: 0, expense: 50_000, transferIn: p1 ? 0 : 1_000_000, transferOut: 0 },
    { walletId: 'w_mb', income: 8_000_000, expense: 0, transferIn: 0, transferOut: p1 ? 0 : 1_000_000 },
  ];
};
const check = async (p: { fromWalletId: string; amount: number; excludePairId?: string }) => {
  const { svc, repo } = setup();
  repo.flowResult = flows;
  const r = await svc.checkSourceBalance(p);
  return { r, repo };
};
test('TC-F03-80: w_mb chuyển 12.000.000 → 0, không âm', async () =>
  assert.deepEqual(valOf((await check({ fromWalletId: 'w_mb', amount: 12_000_000 })).r), { balanceBefore: 12_000_000, balanceAfter: 0, negative: false }));
test('TC-F03-81: w_mb chuyển 12.000.001 → -1, âm', async () =>
  assert.deepEqual(valOf((await check({ fromWalletId: 'w_mb', amount: 12_000_001 })).r), { balanceBefore: 12_000_000, balanceAfter: -1, negative: true }));
test("TC-F03-82: loại cặp p1 → balanceBefore 13.000.000; repo nhận 'p1'", async () => {
  const { r, repo } = await check({ fromWalletId: 'w_mb', amount: 13_000_000, excludePairId: 'p1' });
  assert.deepEqual(valOf(r), { balanceBefore: 13_000_000, balanceAfter: 0, negative: false });
  assert.deepEqual(repo.flowCalls, ['p1']);
});
test('TC-F03-83: không loại cặp, 13.000.000 → âm 1.000.000', async () =>
  assert.deepEqual(valOf((await check({ fromWalletId: 'w_mb', amount: 13_000_000 })).r), { balanceBefore: 12_000_000, balanceAfter: -1_000_000, negative: true }));
test('TC-F03-84: w_cash 1.950.000, chuyển 2.000.000 → -50.000', async () =>
  assert.deepEqual(valOf((await check({ fromWalletId: 'w_cash', amount: 2_000_000 })).r), { balanceBefore: 1_950_000, balanceAfter: -50_000, negative: true }));
test('TC-F03-85: ví không có → WALLET_NOT_FOUND', async () =>
  assert.equal(errOf((await check({ fromWalletId: 'khong_co', amount: 1 })).r).code, 'WALLET_NOT_FOUND'));

test('F03-EXTRA-01: updatedAt trong dữ liệu mẫu dùng kiểu IsoTimestamp (kiểm kiểu)', () => {
  const t: IsoTimestamp = FIXED_NOW;
  assert.equal(t, '2026-11-26T03:00:00.000Z');
});

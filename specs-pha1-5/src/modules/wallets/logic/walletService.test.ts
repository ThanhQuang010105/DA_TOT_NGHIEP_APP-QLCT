import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DomainError } from '@/core/errors';
import { createWalletService } from './walletService';
import { FIXED_NOW, FakeSettings, FakeWalletRepo, baseWallets, fixedClock, makeWallet } from '@/test-support/fakes';
import type { Result } from '@/core/types';
import type { CreateWalletInput } from '../types';

function setup(opts: { extra?: ReturnType<typeof makeWallet>[]; defaultId?: string } = {}) {
  const repo = new FakeWalletRepo([...baseWallets(), ...(opts.extra ?? [])]);
  const settings = new FakeSettings({ default_wallet_id: opts.defaultId ?? 'w_mb' });
  const svc = createWalletService({ repo, settings, clock: fixedClock });
  return { repo, settings, svc };
}
const input = (p: Partial<CreateWalletInput> = {}): CreateWalletInput => ({
  id: 'w_vi', name: ' Ví  MoMo ', type: 'e_wallet', initialBalance: 200_000, color: '#C2185B', ...p,
});
const errOf = <T,>(r: Result<T>) => {
  assert.equal(r.ok, false);
  return (r as { ok: false; error: import('@/core/types').AppError }).error;
};
const valueOf = <T,>(r: Result<T>) => {
  assert.equal(r.ok, true, JSON.stringify(r));
  return (r as { ok: true; value: T }).value;
};
const old = () => makeWallet({ id: 'w_old', name: 'Ví cũ', nameKey: 'ví cũ', sortOrder: 7, archivedAt: FIXED_NOW });

test('TC-F03-37: create chuẩn hóa tên, sort_order = 3, dấu thời gian = đồng hồ', async () => {
  const { svc, repo } = setup();
  const w = valueOf(await svc.create(input()));
  assert.equal(w.name, 'Ví MoMo');
  assert.equal(w.sortOrder, 3);
  assert.equal(w.archivedAt, null);
  assert.equal(w.createdAt, FIXED_NOW);
  assert.equal(w.updatedAt, FIXED_NOW);
  assert.equal(repo.insertCalls[0].nameKey, 'ví momo');
});
test('TC-F03-38: create tên trùng → WALLET_NAME_TAKEN, insert không gọi', async () => {
  const { svc, repo } = setup();
  const e = errOf(await svc.create(input({ name: 'TIỀN MẶT' })));
  assert.equal(e.code, 'VALIDATION_FAILED');
  assert.equal(e.fields?.name.code, 'WALLET_NAME_TAKEN');
  assert.equal(e.fields?.name.message, 'Đã có ví tên này.');
  assert.equal(repo.insertCalls.length, 0);
});
test('TC-F03-39: create khi đã có 20 ví → WALLET_LIMIT', async () => {
  const { svc, repo } = setup();
  repo.countActiveOverride = 20;
  const e = errOf(await svc.create(input()));
  assert.equal(e.code, 'WALLET_LIMIT');
  assert.equal(e.message, 'Tối đa 20 ví đang dùng. Hãy lưu trữ bớt ví không dùng.');
});
test("TC-F03-40: create khi repo insert trả 'duplicate' → ok với bản đã có", async () => {
  const { svc, repo } = setup();
  repo.forceDuplicate = true;
  const w = valueOf(await svc.create(input()));
  assert.equal(w.id, 'w_vi');
  // và khi id đã có thật trong repo (bấm lưu hai lần): không báo trùng tên với chính nó
  const { svc: svc2 } = setup();
  valueOf(await svc2.create(input()));
  assert.equal((await svc2.create(input())).ok, true);
});
test('TC-F03-41: create name rỗng và type sai → fields có cả name và type', async () => {
  const { svc } = setup();
  const e = errOf(await svc.create(input({ name: '', type: 'x' as never })));
  assert.deepEqual(Object.keys(e.fields!).sort(), ['name', 'type']);
});
test('TC-F03-42: sort_order lớn nhất (đã lưu trữ) là 7 → ví mới 8', async () => {
  const { svc } = setup({ extra: [old()] });
  assert.equal(valueOf(await svc.create(input())).sortOrder, 8);
});

const upd = { name: 'Tiền mặt', type: 'cash' as const, initialBalance: 1_000_000, color: '#2E7D32' };
test("TC-F03-43: update đổi 'tiền mặt' (trùng chính nó) → ok", async () => {
  const { svc } = setup();
  assert.equal((await svc.update('w_cash', { ...upd, name: 'tiền mặt' })).ok, true);
});
test('TC-F03-44: update trùng tên ví khác → WALLET_NAME_TAKEN', async () => {
  const { svc } = setup();
  const e = errOf(await svc.update('w_cash', { ...upd, name: 'MB Bank' }));
  assert.equal(e.fields?.name.code, 'WALLET_NAME_TAKEN');
});
test('TC-F03-45: update số dư ban đầu → repo nhận 1500000 và updatedAt', async () => {
  const { svc, repo } = setup();
  assert.equal((await svc.update('w_cash', { ...upd, initialBalance: 1_500_000 })).ok, true);
  assert.equal(repo.updateCalls[0].patch.initialBalance, 1_500_000);
  assert.equal(repo.updateCalls[0].updatedAt, FIXED_NOW);
});
test('TC-F03-46: update ví đã lưu trữ → WALLET_ARCHIVED_READONLY', async () => {
  const { svc } = setup({ extra: [old()] });
  const e = errOf(await svc.update('w_old', upd));
  assert.equal(e.code, 'WALLET_ARCHIVED_READONLY');
  assert.equal(e.message, 'Hãy khôi phục ví trước khi sửa.');
});
test('TC-F03-47: update ví không có → WALLET_NOT_FOUND', async () => {
  const { svc } = setup();
  const e = errOf(await svc.update('khong_co', upd));
  assert.equal(e.code, 'WALLET_NOT_FOUND');
  assert.equal(e.message, 'Ví không còn tồn tại.');
});

test('TC-F03-48: archive w_cash → ok, settings.set không gọi', async () => {
  const { svc, settings } = setup();
  assert.equal(valueOf(await svc.archive('w_cash')).archivedAt, FIXED_NOW);
  assert.equal(settings.setCalls.length, 0);
});
test("TC-F03-49: archive ví mặc định → set('default_wallet_id', '') một lần", async () => {
  const { svc, settings } = setup();
  valueOf(await svc.archive('w_mb'));
  assert.deepEqual(settings.setCalls, [{ key: 'default_wallet_id', value: '' }]);
});
test('TC-F03-50: archive ví đang dùng cuối cùng → WALLET_LAST_ACTIVE', async () => {
  const { svc } = setup({ extra: [old()] });
  valueOf(await svc.archive('w_mb'));
  const e = errOf(await svc.archive('w_cash'));
  assert.equal(e.code, 'WALLET_LAST_ACTIVE');
  assert.equal(e.message, 'Cần giữ ít nhất một ví đang dùng.');
});
test('TC-F03-51: archive ví đã lưu trữ → ok, archived_at giữ giá trị cũ', async () => {
  const { svc } = setup({ extra: [{ ...old(), archivedAt: '2026-01-01T00:00:00.000Z' as never }] });
  assert.equal(valueOf(await svc.archive('w_old')).archivedAt, '2026-01-01T00:00:00.000Z');
});

test('TC-F03-52: restore khi có ví đang dùng trùng tên → WALLET_RESTORE_CONFLICT', async () => {
  const { svc } = setup({ extra: [makeWallet({ id: 'w_x', name: 'MB Bank', nameKey: 'mb bank', sortOrder: 9, archivedAt: FIXED_NOW })] });
  assert.equal(errOf(await svc.restore('w_x')).code, 'WALLET_RESTORE_CONFLICT');
});
test('TC-F03-53: restore bình thường → archived_at = null', async () => {
  const { svc } = setup({ extra: [old()] });
  assert.equal(valueOf(await svc.restore('w_old')).archivedAt, null);
});
test('TC-F03-54: restore khi đã có 20 ví đang dùng → ok', async () => {
  const { svc, repo } = setup({ extra: [old()] });
  repo.countActiveOverride = 20;
  assert.equal((await svc.restore('w_old')).ok, true);
});

test("TC-F03-55: setDefault('w_cash') → ok và ghi settings", async () => {
  const { svc, settings } = setup();
  assert.equal((await svc.setDefault('w_cash')).ok, true);
  assert.deepEqual(settings.setCalls, [{ key: 'default_wallet_id', value: 'w_cash' }]);
});
test('TC-F03-56: setDefault ví đã lưu trữ → WALLET_ARCHIVED', async () => {
  const { svc } = setup({ extra: [old()] });
  const e = errOf(await svc.setDefault('w_old'));
  assert.equal(e.code, 'WALLET_ARCHIVED');
  assert.equal(e.message, 'Ví này đã được lưu trữ.');
});
test('TC-F03-57: setDefault ví không có → WALLET_NOT_FOUND', async () => {
  const { svc } = setup();
  assert.equal(errOf(await svc.setDefault('khong_co')).code, 'WALLET_NOT_FOUND');
});
test("TC-F03-58: getDefaultWalletId khi setting là 'w_mb'", async () => {
  const { svc } = setup();
  assert.equal(await svc.getDefaultWalletId(), 'w_mb');
});
test("TC-F03-59: getDefaultWalletId khi setting là '' → w_cash", async () => {
  const { svc } = setup({ defaultId: '' });
  assert.equal(await svc.getDefaultWalletId(), 'w_cash');
});
test('TC-F03-60: getDefaultWalletId khi setting trỏ ví đã lưu trữ → w_cash', async () => {
  const { svc } = setup({ extra: [old()], defaultId: 'w_old' });
  assert.equal(await svc.getDefaultWalletId(), 'w_cash');
});
test('TC-F03-61: listActiveWallets / listAllWallets', async () => {
  const { svc } = setup({ extra: [old()] });
  assert.deepEqual((await svc.listActiveWallets()).map((w) => w.id), ['w_cash', 'w_mb']);
  assert.deepEqual((await svc.listAllWallets()).map((w) => w.id), ['w_cash', 'w_mb', 'w_old']);
});

test('WALLET-EXTRA-01: getDefaultWalletId trả null khi không còn ví nào đang dùng', async () => {
  const repo = new FakeWalletRepo([old()]);
  const svc = createWalletService({ repo, settings: new FakeSettings(), clock: fixedClock });
  assert.equal(await svc.getDefaultWalletId(), null);
});

test('WALLET-EXTRA-02: update ánh xạ lỗi trùng tên phát sinh sau bước kiểm tra', async () => {
  const { svc, repo } = setup();
  repo.update = async () => { throw new DomainError('WALLET_NAME_TAKEN'); };
  const error = errOf(await svc.update('w_cash', upd));
  assert.equal(error.code, 'VALIDATION_FAILED');
  assert.equal(error.fields?.name.code, 'WALLET_NAME_TAKEN');
});

test('WALLET-EXTRA-03: archive bị DB chặn ví cuối cùng giữ nguyên ví mặc định', async () => {
  const { svc, repo, settings } = setup();
  repo.setArchived = async () => { throw new DomainError('WALLET_LAST_ACTIVE'); };
  assert.equal(errOf(await svc.archive('w_mb')).code, 'WALLET_LAST_ACTIVE');
  assert.equal(await settings.get('default_wallet_id'), 'w_mb');
  assert.equal(settings.setCalls.length, 0);
});

test('WALLET-EXTRA-04: archive hoặc restore ví mất trong lúc xử lý trả WALLET_NOT_FOUND', async () => {
  const { svc, repo, settings } = setup({ extra: [old()] });
  repo.setArchived = async () => false;
  assert.equal(errOf(await svc.archive('w_mb')).code, 'WALLET_NOT_FOUND');
  assert.equal(errOf(await svc.restore('w_old')).code, 'WALLET_NOT_FOUND');
  assert.equal(settings.setCalls.length, 0);
});

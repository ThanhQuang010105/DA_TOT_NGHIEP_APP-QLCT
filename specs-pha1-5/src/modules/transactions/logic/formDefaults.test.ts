import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getFormDefaults } from './formDefaults';
import { FIXED_NOW, FakeSettings, FakeWalletRepo, fixedClock, makeWallet } from '@/test-support/fakes';
import type { Category, FormDefaultsDeps, LastUsed } from '../types';
import type { CategoryKind } from '@/core/types';

const cat = (id: string, kind: CategoryKind, sortOrder: number, archived = false): Category => ({
  id, code: null, name: id, kind, icon: 'ellipsis', color: '#616161', isDefault: true, sortOrder,
  archivedAt: archived ? FIXED_NOW : null, createdAt: FIXED_NOW, updatedAt: FIXED_NOW,
});

interface Opts {
  last?: Partial<LastUsed>;
  defaultWallet?: string;
  archivedWallets?: string[];
  archivedCats?: string[];
  noWallets?: boolean;
}
function deps(o: Opts = {}): FormDefaultsDeps {
  const arch = o.archivedWallets ?? [];
  const wrepo = new FakeWalletRepo(
    o.noWallets
      ? []
      : [
          makeWallet({ id: 'W1', name: 'W1', sortOrder: 0, archivedAt: arch.includes('W1') ? FIXED_NOW : null }),
          makeWallet({ id: 'W2', name: 'W2', sortOrder: 1, archivedAt: arch.includes('W2') ? FIXED_NOW : null }),
        ],
  );
  const cats = [
    cat('cat_food', 'expense', 1, o.archivedCats?.includes('cat_food')),
    cat('cat_transport', 'expense', 2, o.archivedCats?.includes('cat_transport')),
    cat('cat_salary', 'income', 1),
  ];
  const last: LastUsed = { expenseCategoryId: null, incomeCategoryId: null, walletId: null, ...o.last };
  return {
    repo: { getLastUsed: async () => last },
    categories: {
      findById: async (id) => cats.find((c) => c.id === id) ?? null,
      firstActive: async (kind) => cats.filter((c) => c.kind === kind && !c.archivedAt)[0] ?? null,
    },
    wallets: { getWallet: (id) => wrepo.findById(id), listActiveWallets: () => wrepo.list(false) },
    settings: new FakeSettings(o.defaultWallet ? { default_wallet_id: o.defaultWallet } : {}),
    clock: fixedClock,
  };
}
const pick = async (o: Opts, kind: 'expense' | 'income') => {
  const r = await getFormDefaults(deps(o), kind);
  return { walletId: r.walletId, categoryId: r.categoryId };
};

test('TC-F01-49: chưa có giao dịch, chưa có default_wallet_id, chi', async () =>
  assert.deepEqual(await pick({}, 'expense'), { walletId: 'W1', categoryId: 'cat_food' }));
test('TC-F01-50: như trên, thu', async () =>
  assert.deepEqual(await pick({}, 'income'), { walletId: 'W1', categoryId: 'cat_salary' }));
test('TC-F01-51: default_wallet_id = W2', async () =>
  assert.deepEqual(await pick({ defaultWallet: 'W2' }, 'expense'), { walletId: 'W2', categoryId: 'cat_food' }));
test('TC-F01-52: chi gần nhất ví W2, cat_transport', async () =>
  assert.deepEqual(
    await pick({ last: { walletId: 'W2', expenseCategoryId: 'cat_transport' } }, 'expense'),
    { walletId: 'W2', categoryId: 'cat_transport' },
  ));
test('TC-F01-53: như trên, mở biểu mẫu thu → ví W2, hạng mục cat_salary', async () =>
  assert.deepEqual(
    await pick({ last: { walletId: 'W2', expenseCategoryId: 'cat_transport' } }, 'income'),
    { walletId: 'W2', categoryId: 'cat_salary' },
  ));
test('TC-F01-54: ví gần nhất W2 đã lưu trữ, default W1 → W1, giữ cat_transport', async () =>
  assert.deepEqual(
    await pick(
      { last: { walletId: 'W2', expenseCategoryId: 'cat_transport' }, archivedWallets: ['W2'], defaultWallet: 'W1' },
      'expense',
    ),
    { walletId: 'W1', categoryId: 'cat_transport' },
  ));
test('TC-F01-55: hạng mục chi gần nhất đã lưu trữ → cat_food', async () =>
  assert.equal(
    (await pick({ last: { expenseCategoryId: 'cat_transport' }, archivedCats: ['cat_transport'] }, 'expense')).categoryId,
    'cat_food',
  ));
test('TC-F01-56: không có ví chưa lưu trữ → walletId null', async () =>
  assert.equal((await pick({ noWallets: true }, 'expense')).walletId, null));
test('TC-F01-57: occurredOn = Clock.today()', async () => {
  for (const kind of ['expense', 'income'] as const) {
    assert.equal((await getFormDefaults(deps(), kind)).occurredOn, '2026-11-26');
  }
});

test('F01-EXTRA-04: default_wallet_id trỏ ví đã lưu trữ thì bỏ qua, dùng ví đầu tiên', async () =>
  assert.equal(
    (await pick({ defaultWallet: 'W2', archivedWallets: ['W2'] }, 'expense')).walletId,
    'W1',
  ));
test('F01-EXTRA-05: hạng mục gần nhất sai loại (dữ liệu hỏng) thì bỏ qua', async () =>
  assert.equal((await pick({ last: { expenseCategoryId: 'cat_salary' } }, 'expense')).categoryId, 'cat_food'));

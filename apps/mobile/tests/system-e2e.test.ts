import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Clock, IdGenerator, IsoDate, IsoTimestamp, Result } from '@/core/types';
import { composeApp, type AppServices } from '@/config/composition';
import { createAuthService, type SupabaseClientLike } from '@/infra/auth';
import {
  compareTimestamps,
  createSyncService,
  type SupabaseQueryErrorLike,
  type SyncSupabaseClient,
} from '@/infra/sync';
import type { BudgetNotice } from '@/modules/budgets';
import type { ReminderPlan } from '@/modules/recurring';
import { openMigratedMemoryDb } from '@/test-support/sqlite';

const D = (s: string) => s as IsoDate;
const valOf = <T,>(r: Result<T>): T => {
  assert.equal(r.ok, true, JSON.stringify(r));
  return (r as { ok: true; value: T }).value;
};

function createStepClock(startIso = '2026-11-26T03:00:00.000Z'): Clock & {
  setIso(iso: string): void;
  advanceMs(ms: number): IsoTimestamp;
} {
  let currentMs = Date.parse(startIso);
  return {
    now: () => new Date(currentMs).toISOString() as IsoTimestamp,
    today: () => new Date(currentMs + 7 * 3600_000).toISOString().slice(0, 10) as IsoDate,
    setIso(iso: string) {
      currentMs = Date.parse(iso);
    },
    advanceMs(ms: number) {
      currentMs += ms;
      return new Date(currentMs).toISOString() as IsoTimestamp;
    },
  };
}

class FakeSupabaseBackend implements SyncSupabaseClient {
  readonly tables = new Map<string, Record<string, unknown>[]>();
  serverClock = createStepClock('2027-01-01T10:00:00.000Z');

  private checkUniqueViolation(
    table: string,
    incoming: Record<string, unknown>,
    existingList: Record<string, unknown>[],
    conflictCols: string[],
  ): SupabaseQueryErrorLike | null {
    const isSamePk = (row: Record<string, unknown>) => conflictCols.every((c) => row[c] === incoming[c]);
    const others = existingList.filter((r) => !isSamePk(r) && r.user_id === incoming.user_id);

    if (table === 'wallets' && incoming.archived_at == null) {
      if (others.some((r) => r.archived_at == null && r.name_key === incoming.name_key)) {
        return { message: 'duplicate key value violates unique constraint "ux_wallets_user_name_key"', code: '23505' };
      }
    }
    if (table === 'categories') {
      if (incoming.code != null && others.some((r) => r.code === incoming.code)) {
        return { message: 'duplicate key value violates unique constraint "ux_categories_user_code"', code: '23505' };
      }
      if (
        incoming.archived_at == null &&
        others.some((r) => r.archived_at == null && r.kind === incoming.kind && r.name_key === incoming.name_key)
      ) {
        return { message: 'duplicate key value violates unique constraint "ux_categories_user_kind_name"', code: '23505' };
      }
    }
    if (table === 'tags') {
      if (others.some((r) => r.name_key === incoming.name_key)) {
        return { message: 'duplicate key value violates unique constraint "tags_user_id_name_key_key"', code: '23505' };
      }
    }
    if (table === 'budgets') {
      if (others.some((r) => r.category_id === incoming.category_id && r.period === incoming.period)) {
        return {
          message: 'duplicate key value violates unique constraint "budgets_user_id_category_id_period_key"',
          code: '23505',
        };
      }
    }
    if (table === 'transactions') {
      if (
        incoming.transfer_pair_id != null &&
        others.some((r) => r.transfer_pair_id === incoming.transfer_pair_id && r.kind === incoming.kind)
      ) {
        return {
          message: 'duplicate key value violates unique constraint "ux_transactions_user_transfer_pair"',
          code: '23505',
        };
      }
      if (
        incoming.recurring_rule_id != null &&
        others.some((r) => r.recurring_rule_id === incoming.recurring_rule_id && r.recurring_due_on === incoming.recurring_due_on)
      ) {
        return {
          message: 'duplicate key value violates unique constraint "ux_transactions_user_recurring_occurrence"',
          code: '23505',
        };
      }
    }
    return null;
  }

  rpc(fn: string) {
    const self = this;
    const exec = (async () => {
      if (fn === 'get_server_sync_cursor') {
        return { data: self.serverClock.now(), error: null };
      }
      return { data: null, error: { message: `unknown rpc ${fn}` } };
    })();
    return {
      then<TResult1 = { data: unknown; error: SupabaseQueryErrorLike | null }, TResult2 = never>(
        onfulfilled?: ((value: { data: unknown; error: SupabaseQueryErrorLike | null }) => TResult1 | PromiseLike<TResult1>) | null,
        onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
      ): PromiseLike<TResult1 | TResult2> {
        return exec.then(onfulfilled, onrejected);
      },
    };
  }

  from(table: string) {
    const self = this;
    return {
      select(_columns: string) {
        const filters: Record<string, string> = {};
        let gteColumn: string | undefined;
        let gteValue: string | undefined;
        let orderCol = 'server_updated_at';
        let ascending = true;
        let rangeFrom = 0;
        let rangeTo = Infinity;

        const builder = {
          eq(col: string, val: string) {
            filters[col] = val;
            return builder;
          },
          gte(col: string, val: string) {
            gteColumn = col;
            gteValue = val;
            return builder;
          },
          order(col: string, opts?: { ascending?: boolean }) {
            orderCol = col;
            ascending = opts?.ascending ?? true;
            return builder;
          },
          range(from: number, to: number) {
            rangeFrom = from;
            rangeTo = to;
            return builder;
          },
          then<TResult1 = { data: Record<string, unknown>[] | null; error: SupabaseQueryErrorLike | null }, TResult2 = never>(
            onfulfilled?:
              | ((value: { data: Record<string, unknown>[] | null; error: SupabaseQueryErrorLike | null }) => TResult1 | PromiseLike<TResult1>)
              | null,
            onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
          ): PromiseLike<TResult1 | TResult2> {
            return (async () => {
              const rows = (self.tables.get(table) ?? [])
                .filter((row) => Object.entries(filters).every(([k, v]) => row[k] === v))
                .filter((row) => {
                  if (gteColumn === undefined || gteValue === undefined) return true;
                  return compareTimestamps(String(row[gteColumn] ?? ''), gteValue) >= 0;
                })
                .sort((a, b) => {
                  const cmp = compareTimestamps(String(a[orderCol] ?? ''), String(b[orderCol] ?? ''));
                  return ascending ? cmp : -cmp;
                })
                .slice(rangeFrom, rangeTo === Infinity ? undefined : rangeTo + 1)
                .map((r) => ({ ...r }));
              return { data: rows, error: null };
            })().then(onfulfilled, onrejected);
          },
        };
        return builder;
      },

      upsert(values: Record<string, unknown> | Record<string, unknown>[], options?: { onConflict?: string }) {
        const rows = Array.isArray(values) ? values : [values];
        const conflictCols = (options?.onConflict ?? 'user_id,id').split(',').map((s) => s.trim());

        const exec = (async () => {
          const list = [...(self.tables.get(table) ?? [])];
          for (const incoming of rows) {
            if (table !== 'sync_tombstones') {
              const uniqueErr = self.checkUniqueViolation(table, incoming, list, conflictCols);
              if (uniqueErr) return { error: uniqueErr };
            }
            const idx = list.findIndex((existing) => conflictCols.every((c) => existing[c] === incoming[c]));
            const serverTs = self.serverClock.now();
            if (idx >= 0) {
              const existing = list[idx];
              const tsCol = table === 'sync_tombstones' ? 'deleted_at' : 'updated_at';
              if (compareTimestamps(String(incoming[tsCol] ?? ''), String(existing[tsCol] ?? '')) < 0) {
                continue;
              }
              list[idx] = { ...existing, ...incoming, server_updated_at: serverTs };
            } else {
              list.push({ ...incoming, server_updated_at: serverTs });
            }
          }
          self.tables.set(table, list);
          return { error: null };
        })();

        return {
          then<TResult1 = { error: SupabaseQueryErrorLike | null }, TResult2 = never>(
            onfulfilled?: ((value: { error: SupabaseQueryErrorLike | null }) => TResult1 | PromiseLike<TResult1>) | null,
            onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
          ): PromiseLike<TResult1 | TResult2> {
            return exec.then(onfulfilled, onrejected);
          },
        };
      },

      delete() {
        const filters: Record<string, string> = {};
        const lteFilters: Record<string, string> = {};
        const ltFilters: Record<string, string> = {};
        const builder = {
          eq(col: string, val: string) {
            filters[col] = val;
            return builder;
          },
          lte(col: string, val: string) {
            lteFilters[col] = val;
            return builder;
          },
          lt(col: string, val: string) {
            ltFilters[col] = val;
            return builder;
          },
          then<TResult1 = { error: SupabaseQueryErrorLike | null }, TResult2 = never>(
            onfulfilled?: ((value: { error: SupabaseQueryErrorLike | null }) => TResult1 | PromiseLike<TResult1>) | null,
            onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
          ): PromiseLike<TResult1 | TResult2> {
            return (async () => {
              const list = self.tables.get(table) ?? [];
              self.tables.set(
                table,
                list.filter((row) => {
                  const eqMatch = Object.entries(filters).every(([k, v]) => row[k] === v);
                  const lteMatch = Object.entries(lteFilters).every(
                    ([k, v]) => compareTimestamps(String(row[k] ?? ''), v) <= 0,
                  );
                  const ltMatch = Object.entries(ltFilters).every(
                    ([k, v]) => compareTimestamps(String(row[k] ?? ''), v) < 0,
                  );
                  return !(eqMatch && lteMatch && ltMatch);
                }),
              );
              return { error: null };
            })().then(onfulfilled, onrejected);
          },
        };
        return builder;
      },
    };
  }
}

function createFakeAuthClient(userId: string): SupabaseClientLike {
  const session = {
    access_token: 'tok-access',
    refresh_token: 'tok-refresh',
    user: { id: userId, email: `${userId}@example.com`, app_metadata: { provider: 'email' } },
  };
  return {
    auth: {
      async getSession() {
        return { data: { session }, error: null };
      },
      onAuthStateChange() {
        return { data: { subscription: { unsubscribe() {} } } };
      },
      async signUp() {
        return { data: { user: session.user, session }, error: null };
      },
      async signInWithPassword() {
        return { data: { user: session.user, session }, error: null };
      },
      async signInWithOAuth() {
        return { data: { provider: 'google', url: 'https://example.com' }, error: null };
      },
      async setSession() {
        return { data: { user: session.user, session }, error: null };
      },
      async exchangeCodeForSession() {
        return { data: { user: session.user, session }, error: null };
      },
      async signOut() {
        return { error: null };
      },
    },
  };
}

async function setupApp(startIso = '2026-11-26T03:00:00.000Z') {
  const db = await openMigratedMemoryDb();
  const clock = createStepClock(startIso);
  let seq = 0;
  const ids: IdGenerator = { next: () => `e2e_${++seq}` };
  const notices: BudgetNotice[] = [];
  const plans: ReminderPlan[][] = [];
  const app: AppServices = composeApp({
    db,
    clock,
    ids,
    budgetNotifier: { notifyBudget: async (n) => void notices.push(n) },
    reminderScheduler: { replaceAll: async (p) => void plans.push(p) },
  });
  valOf(await app.wallets.create({ id: 'w_cash', name: 'Tiền mặt', type: 'cash', initialBalance: 2_000_000, color: '#2E7D32' }));
  valOf(await app.wallets.create({ id: 'w_mb', name: 'MB Bank', type: 'bank', initialBalance: 10_000_000, color: '#1976D2' }));
  return { db, clock, app, notices, plans };
}

test('E2E-01 AC-F06-18: chạy bù định kỳ auto ghi giao dịch và kích hoạt cảnh báo ngân sách warn rồi over qua onChanged', async () => {
  const { clock, app, notices } = await setupApp('2026-11-01T03:00:00.000Z');

  valOf(await app.budgets.create({ id: 'b_food', categoryId: 'cat_food', period: 'month', limitAmount: 1_000_000 }));
  valOf(
    await app.recurring.create({
      id: 'r_lunch',
      name: 'Cơm trưa tuần',
      kind: 'expense',
      walletId: 'w_cash',
      categoryId: 'cat_food',
      amount: 400_000,
      note: null,
      frequency: 'weekly',
      startOn: '2026-11-05',
      endOn: null,
      mode: 'auto',
      remindDaysBefore: 1,
    }),
  );
  assert.equal(notices.length, 0);

  // Đến ngày 15/11: 2 kỳ (05/11, 12/11) = 800.000đ = 80% -> cảnh báo warn
  clock.setIso('2026-11-15T03:00:00.000Z');
  await app.runStartupTasks();

  assert.deepEqual(
    notices.map((n) => ({ level: n.level, percent: n.percent, spent: n.spent })),
    [{ level: 'warn', percent: 80, spent: 800_000 }],
  );
  const bWarn = valOf(await app.budgets.get('b_food'));
  assert.equal(bWarn.spent, 800_000);
  assert.equal(bWarn.level, 'warn');

  // Đến ngày 26/11: thêm 2 kỳ (19/11, 26/11) = 1.600.000đ = 160% -> cảnh báo over
  clock.setIso('2026-11-26T03:00:00.000Z');
  await app.runStartupTasks();

  assert.deepEqual(
    notices.map((n) => n.level),
    ['warn', 'over'],
  );
  const bOver = valOf(await app.budgets.get('b_food'));
  assert.equal(bOver.spent, 1_600_000);
  assert.equal(bOver.percent, 160);
  assert.equal(bOver.level, 'over');
});

test('E2E-02 AC-F06-11: lưu trữ ví của quy tắc auto -> processDue gắn rulesNeedFix = 1 không tiến con trỏ -> sửa ví tự chạy bù kỳ quá hạn', async () => {
  const { clock, app } = await setupApp('2026-10-15T03:00:00.000Z');

  valOf(
    await app.recurring.create({
      id: 'r_cloud',
      name: 'Cloud Storage',
      kind: 'expense',
      walletId: 'w_mb',
      categoryId: 'cat_utilities',
      amount: 150_000,
      note: null,
      frequency: 'monthly',
      startOn: '2026-11-10',
      endOn: null,
      mode: 'auto',
      remindDaysBefore: 1,
    }),
  );

  // Lưu trữ ví w_mb trước khi đến hạn 10/11
  valOf(await app.wallets.archive('w_mb'));

  clock.setIso('2026-11-26T03:00:00.000Z');
  const summary = await app.recurring.processDue();
  assert.equal(summary.createdCount, 0);
  assert.equal(summary.rulesNeedFix, 1);

  const flagged = valOf(await app.recurring.get('r_cloud'));
  assert.equal(flagged.needsFix, true);
  assert.equal(flagged.rule.nextDueOn, '2026-11-10');
  assert.equal(valOf(await app.transactions.list({}, null)).items.length, 0);

  // Đổi sang ví w_cash đang hoạt động -> update tự động chạy bù kỳ 10/11
  const updated = valOf(
    await app.recurring.update('r_cloud', {
      name: 'Cloud Storage',
      walletId: 'w_cash',
      categoryId: 'cat_utilities',
      amount: 150_000,
      note: null,
      frequency: 'monthly',
      startOn: '2026-11-10',
      endOn: null,
      mode: 'auto',
      remindDaysBefore: 1,
    }),
  );
  assert.equal(updated.needsFix, false);
  assert.equal(updated.rule.nextDueOn, '2026-12-10');

  const txs = valOf(await app.transactions.list({}, null)).items;
  assert.equal(txs.length, 1);
  assert.equal(txs[0].transaction.walletId, 'w_cash');
  assert.equal(txs[0].transaction.occurredOn, '2026-11-10');
  assert.equal(txs[0].transaction.source, 'recurring');

  // Lần khởi động tiếp theo không sinh trùng
  await app.runStartupTasks();
  assert.equal(valOf(await app.transactions.list({}, null)).items.length, 1);
});

test('E2E-03 AC-F06-14 & AC-F06-13: xóa giao dịch tự sinh không tái sinh; xóa quy tắc giữ nguyên giao dịch đã sinh', async () => {
  const { app } = await setupApp('2026-11-26T03:00:00.000Z');

  valOf(
    await app.recurring.create({
      id: 'r_sub',
      name: 'Gói nhạc',
      kind: 'expense',
      walletId: 'w_cash',
      categoryId: 'cat_entertainment',
      amount: 100_000,
      note: null,
      frequency: 'monthly',
      startOn: '2026-09-15',
      endOn: null,
      mode: 'auto',
      remindDaysBefore: 1,
    }),
  );

  // Đã sinh 3 kỳ: 09-15, 10-15, 11-15
  const initialPage = valOf(await app.transactions.list({}, null));
  assert.equal(initialPage.items.length, 3);
  const octItem = initialPage.items.find((i) => i.transaction.occurredOn === '2026-10-15')!;
  assert.ok(octItem);

  // AC-F06-14: Xóa mềm giao dịch kỳ 10-15 -> runStartupTasks() không tạo lại
  valOf(await app.transactions.remove(octItem.transaction.id));
  await app.runStartupTasks();

  const afterRemovePage = valOf(await app.transactions.list({}, null));
  assert.deepEqual(
    afterRemovePage.items.map((i) => i.transaction.occurredOn).sort(),
    ['2026-09-15', '2026-11-15'],
  );

  // AC-F06-13: Xóa mềm quy tắc -> quy tắc biến mất khỏi list(), 2 giao dịch còn lại vẫn giữ nguyên
  valOf(await app.recurring.remove('r_sub'));
  assert.equal((await app.recurring.list()).length, 0);
  const afterRuleDeletePage = valOf(await app.transactions.list({}, null));
  assert.equal(afterRuleDeletePage.items.length, 2);
});

test('E2E-04: Offline-First Cloud Sync F01–F07 từ Thiết bị A sang Thiết bị B khớp hoàn toàn số dư, ngân sách, mục tiêu, báo cáo & định kỳ', async () => {
  const backend = new FakeSupabaseBackend();
  const clockA = createStepClock('2026-11-26T03:00:00.000Z');
  const dbA = await openMigratedMemoryDb();
  let seqA = 0;
  const appA = composeApp({
    db: dbA,
    clock: clockA,
    ids: { next: () => `devA_${++seqA}` },
  });

  // F03: Tạo ví + chuyển tiền
  valOf(await appA.wallets.create({ id: 'w_cash', name: 'Tiền mặt', type: 'cash', initialBalance: 2_000_000, color: '#2E7D32' }));
  valOf(await appA.wallets.create({ id: 'w_vcb', name: 'Vietcombank', type: 'bank', initialBalance: 10_000_000, color: '#1976D2' }));
  valOf(
    await appA.transfers.create({
      id: 'p_sync1',
      fromWalletId: 'w_vcb',
      toWalletId: 'w_cash',
      amount: 1_500_000,
      occurredOn: '2026-11-10',
      note: 'Rút tiền mặt',
    }),
  );

  // F04: Tạo ngân sách + F01/F02 giao dịch kèm thẻ kích hoạt warn/over
  valOf(await appA.budgets.create({ id: 'b_food', categoryId: 'cat_food', period: 'month', limitAmount: 1_000_000 }));
  valOf(
    await appA.transactions.create({
      id: 'tx_inc',
      kind: 'income',
      amount: 15_000_000,
      categoryId: 'cat_salary',
      walletId: 'w_vcb',
      occurredOn: '2026-11-05',
      note: 'Lương tháng 11',
      tagNames: ['Thu nhập'],
    }),
  );
  valOf(
    await appA.transactions.create({
      id: 'tx_food',
      kind: 'expense',
      amount: 850_000,
      categoryId: 'cat_food',
      walletId: 'w_cash',
      occurredOn: '2026-11-18',
      note: 'Ăn tối',
      tagNames: ['Bạn bè'],
    }),
  );

  // F07: Mục tiêu + nạp tiền
  valOf(
    await appA.goals.create({
      id: 'g_phone',
      name: 'Đổi điện thoại',
      targetAmount: 12_000_000,
      startOn: '2026-11-26',
      deadlineOn: '2027-04-01',
      period: 'month',
    }),
  );
  valOf(
    await appA.goals.addContribution({
      id: 'gc_1',
      goalId: 'g_phone',
      kind: 'deposit',
      amount: 3_000_000,
      contributedOn: '2026-11-15',
      note: 'Tiết kiệm tháng 11',
    }),
  );

  // F06: Quy tắc auto (chạy bù) + quy tắc remind (confirmPaid)
  valOf(
    await appA.recurring.create({
      id: 'r_auto',
      name: 'Internet',
      kind: 'expense',
      walletId: 'w_vcb',
      categoryId: 'cat_utilities',
      amount: 250_000,
      note: null,
      frequency: 'monthly',
      startOn: '2026-10-20',
      endOn: null,
      mode: 'auto',
      remindDaysBefore: 1,
    }),
  );
  valOf(
    await appA.recurring.create({
      id: 'r_remind',
      name: 'Tiền nhà',
      kind: 'expense',
      walletId: 'w_vcb',
      categoryId: 'cat_housing',
      amount: 3_000_000,
      note: null,
      frequency: 'monthly',
      startOn: '2026-11-27',
      endOn: null,
      mode: 'remind',
      remindDaysBefore: 2,
    }),
  );
  valOf(await appA.recurring.confirmPaid('r_remind'));

  // Đăng nhập & đồng bộ Thiết bị A lên Cloud
  const authA = createAuthService({ supabase: createFakeAuthClient('user-e2e'), db: dbA, clock: clockA });
  assert.equal((await authA.signInWithEmail('e2e@example.com', '123456')).ok, true);
  const syncA = createSyncService({
    db: dbA,
    supabase: backend,
    getSession: () => authA.getSession(),
    clock: clockA,
  });
  clockA.advanceMs(1000);
  const resA = await syncA.syncNow();
  assert.equal(resA.ok, true, JSON.stringify(resA));
  assert.equal((await syncA.getStatus()).pendingCount, 0);

  // Thiết bị B mới tinh đăng nhập cùng tài khoản và kéo dữ liệu về
  const clockB = createStepClock('2026-11-26T03:00:00.000Z');
  clockB.advanceMs(2000);
  backend.serverClock.advanceMs(2000);
  const dbB = await openMigratedMemoryDb();
  let seqB = 0;
  const appB = composeApp({
    db: dbB,
    clock: clockB,
    ids: { next: () => `devB_${++seqB}` },
  });
  const syncB = createSyncService({
    db: dbB,
    supabase: backend,
    getSession: async () => ({ userId: 'user-e2e' }),
    clock: clockB,
  });
  const resB = await syncB.syncNow();
  assert.equal(resB.ok, true, JSON.stringify(resB));
  assert.equal((await syncB.getStatus()).pendingCount, 0);

  // Thiết bị B chạy runStartupTasks() không được sinh trùng giao dịch auto
  await appB.runStartupTasks();

  // Đối chiếu toàn bộ kết quả tính toán giữa A và B
  assert.deepEqual(await appB.balances.getWalletBalances(), await appA.balances.getWalletBalances());
  assert.deepEqual(await appB.budgets.list(), await appA.budgets.list());
  assert.deepEqual(await appB.goals.list(), await appA.goals.list());
  assert.deepEqual(
    valOf(await appB.goals.listContributions('g_phone')),
    valOf(await appA.goals.listContributions('g_phone')),
  );
  assert.deepEqual(
    valOf(await appB.reports.getReport({ period: 'month', anchor: D('2026-11-26') })),
    valOf(await appA.reports.getReport({ period: 'month', anchor: D('2026-11-26') })),
  );
  assert.deepEqual(await appB.recurring.list(), await appA.recurring.list());
  assert.deepEqual(await appB.recurring.listDue(), await appA.recurring.listDue());
  assert.deepEqual(await appB.recurring.listUpcoming(7), await appA.recurring.listUpcoming(7));

  const txA = valOf(await appA.transactions.list({}, null)).items;
  const txB = valOf(await appB.transactions.list({}, null)).items;
  assert.equal(txB.length, txA.length);
  assert.deepEqual(
    txB.map((i) => ({
      id: i.transaction.id,
      kind: i.transaction.kind,
      amount: i.transaction.amount,
      occurredOn: i.transaction.occurredOn,
      tags: i.tagNames,
    })),
    txA.map((i) => ({
      id: i.transaction.id,
      kind: i.transaction.kind,
      amount: i.transaction.amount,
      occurredOn: i.transaction.occurredOn,
      tags: i.tagNames,
    })),
  );
});

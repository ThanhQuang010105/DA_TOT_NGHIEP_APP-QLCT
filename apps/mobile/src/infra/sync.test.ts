import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Clock, IsoDate, IsoTimestamp } from '@/core/types';
import { createAuthService, type SupabaseClientLike } from '@/infra/auth';
import {
  compareTimestamps,
  createSyncService,
  LAST_SERVER_CURSOR_KEY,
  LAST_SYNC_AT_KEY,
  SYNC_TABLES_TOPOLOGICAL,
  TOMBSTONE_TABLES_REVERSE,
  type SupabaseQueryErrorLike,
  type SyncSession,
  type SyncStatus,
  type SyncSupabaseClient,
} from '@/infra/sync';
import { openMigratedMemoryDb, type TestDb } from '@/test-support/sqlite';

function createStepClock(startIso = '2026-11-26T10:00:00.000Z'): Clock & { advanceMs(ms: number): IsoTimestamp } {
  let currentMs = Date.parse(startIso);
  return {
    now: () => new Date(currentMs).toISOString() as IsoTimestamp,
    today: () => new Date(currentMs + 7 * 3600_000).toISOString().slice(0, 10) as IsoDate,
    advanceMs(ms: number) {
      currentMs += ms;
      return new Date(currentMs).toISOString() as IsoTimestamp;
    },
  };
}

class FakeSupabaseBackend implements SyncSupabaseClient {
  readonly tables = new Map<string, Record<string, unknown>[]>();
  readonly upsertCalls: { table: string; count: number }[] = [];
  readonly deleteCalls: {
    table: string;
    filters: Record<string, string>;
    lteFilters: Record<string, string>;
    ltFilters: Record<string, string>;
  }[] = [];
  readonly selectCalls: {
    table: string;
    filters: Record<string, string>;
    gteColumn?: string;
    gteValue?: string;
  }[] = [];
  readonly rpcCalls: string[] = [];

  serverClock = createStepClock('2027-01-01T10:00:00.000Z');
  enableRpc = true;
  enforceUniqueConstraints = true;
  enforceForeignKeys = false;
  failWith: { error?: SupabaseQueryErrorLike; throwError?: Error; onOp?: 'upsert' | 'delete' | 'select' | 'rpc' } | null = null;
  delayMs = 0;

  private async maybePauseAndFail(op: 'upsert' | 'delete' | 'select' | 'rpc'): Promise<SupabaseQueryErrorLike | null> {
    if (this.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    }
    if (this.failWith && (!this.failWith.onOp || this.failWith.onOp === op)) {
      if (this.failWith.throwError) throw this.failWith.throwError;
      if (this.failWith.error) return this.failWith.error;
    }
    return null;
  }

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
      if (incoming.archived_at == null && others.some((r) => r.archived_at == null && r.kind === incoming.kind && r.name_key === incoming.name_key)) {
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
        return { message: 'duplicate key value violates unique constraint "budgets_user_id_category_id_period_key"', code: '23505' };
      }
    }
    if (table === 'transactions') {
      if (incoming.transfer_pair_id != null && others.some((r) => r.transfer_pair_id === incoming.transfer_pair_id && r.kind === incoming.kind)) {
        return { message: 'duplicate key value violates unique constraint "ux_transactions_user_transfer_pair"', code: '23505' };
      }
      if (incoming.recurring_rule_id != null && others.some((r) => r.recurring_rule_id === incoming.recurring_rule_id && r.recurring_due_on === incoming.recurring_due_on)) {
        return { message: 'duplicate key value violates unique constraint "ux_transactions_user_recurring_occurrence"', code: '23505' };
      }
    }
    return null;
  }

  private checkForeignKeyViolation(
    table: string,
    incoming: Record<string, unknown>,
  ): SupabaseQueryErrorLike | null {
    const fkSpecs: Record<string, { col: string; parent: string }[]> = {
      recurring_rules: [
        { col: 'wallet_id', parent: 'wallets' },
        { col: 'category_id', parent: 'categories' },
      ],
      transactions: [
        { col: 'wallet_id', parent: 'wallets' },
        { col: 'category_id', parent: 'categories' },
        { col: 'recurring_rule_id', parent: 'recurring_rules' },
      ],
      transaction_tags: [
        { col: 'transaction_id', parent: 'transactions' },
        { col: 'tag_id', parent: 'tags' },
      ],
      budgets: [{ col: 'category_id', parent: 'categories' }],
      budget_alerts: [{ col: 'budget_id', parent: 'budgets' }],
      goal_contributions: [{ col: 'goal_id', parent: 'goals' }],
    };
    for (const fk of fkSpecs[table] ?? []) {
      const val = incoming[fk.col];
      if (val == null) continue;
      const parents = this.tables.get(fk.parent) ?? [];
      if (!parents.some((p) => p.user_id === incoming.user_id && p.id === val)) {
        return {
          message: `insert or update on table "${table}" violates foreign key constraint "${table}_${fk.col}_fkey"`,
          code: '23503',
        };
      }
    }
    return null;
  }

  seedRow(table: string, row: Record<string, unknown>): void {
    const list = this.tables.get(table) ?? [];
    list.push({
      ...row,
      server_updated_at: row.server_updated_at ?? this.serverClock.now(),
    });
    this.tables.set(table, list);
  }

  getRows(table: string): Record<string, unknown>[] {
    return (this.tables.get(table) ?? []).map((r) => ({ ...r }));
  }

  rpc(fn: string) {
    const self = this;
    const exec = (async () => {
      const err = await self.maybePauseAndFail('rpc');
      if (err) return { data: null, error: err };
      self.rpcCalls.push(fn);
      if (!self.enableRpc) {
        return { data: null, error: { message: 'function not found', code: 'PGRST202' } };
      }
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
            onfulfilled?: ((value: { data: Record<string, unknown>[] | null; error: SupabaseQueryErrorLike | null }) => TResult1 | PromiseLike<TResult1>) | null,
            onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
          ): PromiseLike<TResult1 | TResult2> {
            return (async () => {
              const err = await self.maybePauseAndFail('select');
              if (err) return { data: null, error: err };
              self.selectCalls.push({ table, filters: { ...filters }, gteColumn, gteValue });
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
          const err = await self.maybePauseAndFail('upsert');
          if (err) return { error: err };
          self.upsertCalls.push({ table, count: rows.length });
          const list = [...(self.tables.get(table) ?? [])];
          for (const incoming of rows) {
            if (self.enforceUniqueConstraints && table !== 'sync_tombstones') {
              const uniqueErr = self.checkUniqueViolation(table, incoming, list, conflictCols);
              if (uniqueErr) return { error: uniqueErr };
            }
            if (self.enforceForeignKeys && table !== 'sync_tombstones') {
              const fkErr = self.checkForeignKeyViolation(table, incoming);
              if (fkErr) return { error: fkErr };
            }
            const idx = list.findIndex((existing) =>
              conflictCols.every((c) => existing[c] === incoming[c]),
            );
            const serverTs = self.serverClock.now();
            if (idx >= 0) {
              const existing = list[idx];
              // Mô phỏng trigger trg_sync_lww_guard / trg_sync_tombstones_lww_and_server_ts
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
              const err = await self.maybePauseAndFail('delete');
              if (err) return { error: err };
              self.deleteCalls.push({
                table,
                filters: { ...filters },
                lteFilters: { ...lteFilters },
                ltFilters: { ...ltFilters },
              });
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

async function seedAllTablesOffline(db: TestDb, ts: string): Promise<void> {
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['w1', 'Tiền mặt', 'tiền mặt', 'cash', 1_000_000, '#2E7D32', 1, ts, ts],
  );
  await db.runAsync(
    "INSERT INTO tags (id, name, name_key, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
    ['tag1', 'Cafe', 'cafe', ts, ts],
  );
  await db.runAsync(
    "INSERT INTO recurring_rules (id, name, kind, wallet_id, category_id, amount, frequency, start_on, mode, remind_days_before, next_due_on, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['rec1', 'Tiền nhà', 'expense', 'w1', 'cat_housing', 3_000_000, 'monthly', '2026-11-01', 'remind', 1, '2026-12-01', ts, ts],
  );
  await db.runAsync(
    "INSERT INTO transactions (id, kind, wallet_id, category_id, amount, occurred_on, note, source, recurring_rule_id, recurring_due_on, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['tx1', 'expense', 'w1', 'cat_food', 50_000, '2026-11-26', 'Phở bò', 'manual', null, null, ts, ts],
  );
  await db.runAsync(
    "INSERT INTO transaction_tags (transaction_id, tag_id, updated_at) VALUES (?, ?, ?)",
    ['tx1', 'tag1', ts],
  );
  await db.runAsync(
    "INSERT INTO budgets (id, category_id, period, limit_amount, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
    ['b1', 'cat_food', 'month', 2_000_000, ts, ts],
  );
  await db.runAsync(
    "INSERT INTO budget_alerts (budget_id, period_start, level, notified_at, updated_at) VALUES (?, ?, ?, ?, ?)",
    ['b1', '2026-11-01', 'warn', ts, ts],
  );
  await db.runAsync(
    "INSERT INTO goals (id, name, target_amount, start_on, deadline_on, period, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ['g1', 'Mua laptop', 20_000_000, '2026-11-01', '2027-06-01', 'month', ts, ts],
  );
  await db.runAsync(
    "INSERT INTO goal_contributions (id, goal_id, kind, amount, contributed_on, note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ['gc1', 'g1', 'deposit', 1_000_000, '2026-11-26', 'Lần 1', ts, ts],
  );
  await db.runAsync(
    "INSERT INTO drafts (id, transaction_id, status, origin, kind, amount, occurred_on, image_uri, created_at, updated_at) VALUES ('dr1', 'tx_dr1', 'pending', 'receipt', 'expense', 45000, '2026-11-26', 'file:///anh.jpg', ?, ?)",
    [ts, ts],
  );
}

test('SYNC-01: chưa đăng nhập trả về unauthenticated và giữ nguyên dirty rows', async () => {
  const db = await openMigratedMemoryDb();
  const backend = new FakeSupabaseBackend();
  const clock = createStepClock();
  const sync = createSyncService({
    db,
    supabase: backend,
    getSession: async () => null,
    clock,
  });

  const res = await sync.syncNow();
  assert.deepEqual(res, { ok: false, reason: 'unauthenticated' });

  const status = await sync.getStatus();
  assert.equal(status.state, 'unauthenticated');
  assert.equal(status.lastSyncAt, null);
  assert.ok(status.pendingCount >= 16);
  assert.equal(backend.upsertCalls.length, 0);
});

test('SYNC-02: tạo dữ liệu offline -> đăng nhập claim -> push -> thiết bị mới trống pull khôi phục 100% dữ liệu', async () => {
  const clock = createStepClock('2026-11-26T10:00:00.000Z');
  const backend = new FakeSupabaseBackend();

  const dbA = await openMigratedMemoryDb();
  await seedAllTablesOffline(dbA, clock.now());

  const authA = createAuthService({
    supabase: createFakeAuthClient('user-1'),
    db: dbA,
    clock,
  });
  const loginRes = await authA.signInWithEmail('user1@example.com', '123456');
  assert.equal(loginRes.ok, true);

  const syncEventsA: { pushed: number; pulled: number }[] = [];
  const syncA = createSyncService({
    db: dbA,
    supabase: backend,
    getSession: () => authA.getSession(),
    clock,
    onSynced: (info) => syncEventsA.push(info),
  });

  clock.advanceMs(1000);
  const pushRes = await syncA.syncNow();
  assert.equal(pushRes.ok, true);
  if (pushRes.ok) {
    assert.equal(pushRes.pushed, 16 + 10);
  }
  assert.equal(syncEventsA.length, 1);

  assert.deepEqual(
    backend.upsertCalls.map((c) => c.table),
    [...SYNC_TABLES_TOPOLOGICAL],
  );

  const statusA = await syncA.getStatus();
  assert.equal(statusA.state, 'idle');
  assert.equal(statusA.pendingCount, 0);
  assert.equal(statusA.lastSyncAt, clock.now());

  const dbB = await openMigratedMemoryDb();
  const sessionB: SyncSession = { userId: 'user-1' };
  const syncEventsB: { pushed: number; pulled: number }[] = [];
  const syncB = createSyncService({
    db: dbB,
    supabase: backend,
    getSession: async () => sessionB,
    clock,
    onSynced: (info) => syncEventsB.push(info),
  });

  clock.advanceMs(1000);
  backend.serverClock.advanceMs(5000);
  const pullRes = await syncB.syncNow();
  assert.equal(pullRes.ok, true);
  if (pullRes.ok) {
    assert.ok(pullRes.pulled >= 9);
  }
  assert.equal(syncEventsB.length, 1);

  assert.equal((await dbB.getFirstAsync<{ name: string }>('SELECT name FROM wallets WHERE id = ?', ['w1']))?.name, 'Tiền mặt');
  assert.equal((await dbB.getFirstAsync<{ amount: number }>('SELECT amount FROM transactions WHERE id = ?', ['tx1']))?.amount, 50_000);
  assert.equal((await dbB.getFirstAsync<{ tag_id: string }>('SELECT tag_id FROM transaction_tags WHERE transaction_id = ?', ['tx1']))?.tag_id, 'tag1');
  assert.equal((await dbB.getFirstAsync<{ limit_amount: number }>('SELECT limit_amount FROM budgets WHERE id = ?', ['b1']))?.limit_amount, 2_000_000);
  assert.equal((await dbB.getFirstAsync<{ level: string }>('SELECT level FROM budget_alerts WHERE budget_id = ?', ['b1']))?.level, 'warn');
  assert.equal((await dbB.getFirstAsync<{ name: string }>('SELECT name FROM goals WHERE id = ?', ['g1']))?.name, 'Mua laptop');
  assert.equal((await dbB.getFirstAsync<{ amount: number }>('SELECT amount FROM goal_contributions WHERE id = ?', ['gc1']))?.amount, 1_000_000);
  assert.equal((await dbB.getFirstAsync<{ name: string }>('SELECT name FROM recurring_rules WHERE id = ?', ['rec1']))?.name, 'Tiền nhà');

  const statusB = await syncB.getStatus();
  assert.equal(statusB.pendingCount, 0);
  assert.equal(statusB.state, 'idle');
});

test('SYNC-03: lỗi mạng trả về offline, bảo toàn dirty = 1 và tombstones để lần sau đồng bộ lại', async () => {
  const clock = createStepClock();
  const db = await openMigratedMemoryDb();
  const backend = new FakeSupabaseBackend();
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['w1', 'Ví chính', 'ví chính', 'cash', 500_000, '#2E7D32', 1, clock.now(), clock.now(), 'user-1'],
  );

  backend.failWith = { throwError: new TypeError('Failed to fetch'), onOp: 'upsert' };

  const statuses: SyncStatus[] = [];
  const sync = createSyncService({
    db,
    supabase: backend,
    getSession: async () => ({ userId: 'user-1' }),
    clock,
  });
  const unsub = sync.subscribe((s) => statuses.push(s));

  const failRes = await sync.syncNow();
  assert.equal(failRes.ok, false);
  if (!failRes.ok) assert.equal(failRes.reason, 'offline');

  const dirtyWallet = await db.getFirstAsync<{ dirty: number }>('SELECT dirty FROM wallets WHERE id = ?', ['w1']);
  assert.equal(dirtyWallet?.dirty, 1);
  assert.equal((await sync.getStatus()).state, 'offline');
  assert.deepEqual(statuses.map((s) => s.state), ['syncing', 'offline']);

  backend.failWith = null;
  clock.advanceMs(1000);
  const okRes = await sync.syncNow();
  assert.equal(okRes.ok, true);
  assert.equal((await db.getFirstAsync<{ dirty: number }>('SELECT dirty FROM wallets WHERE id = ?', ['w1']))?.dirty, 0);
  assert.equal((await sync.getStatus()).state, 'idle');
  unsub();
});

test('SYNC-04: Last-Write-Wins (LWW) cùng id theo cả hai chiều (local dirty mới hơn vs remote mới hơn)', async () => {
  const clock = createStepClock('2027-01-01T10:00:00.000Z');
  const db = await openMigratedMemoryDb();
  const backend = new FakeSupabaseBackend();

  const t0 = clock.now();
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['w_keep_local', 'Ví 1', 'ví 1', 'cash', 100_000, '#2E7D32', 1, t0, t0, 'user-1'],
  );
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['w_take_remote_dirty', 'Ví 2', 'ví 2', 'bank', 200_000, '#1976D2', 2, t0, t0, 'user-1'],
  );
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['w_take_remote_clean', 'Ví 3', 'ví 3', 'e_wallet', 300_000, '#0288D1', 3, t0, t0, 'user-1'],
  );

  const sync = createSyncService({
    db,
    supabase: backend,
    getSession: async () => ({ userId: 'user-1' }),
    clock,
  });
  assert.equal((await sync.syncNow()).ok, true);

  const t1 = '2027-01-01T10:01:00.000Z';
  const t2 = '2027-01-01T10:02:00.000Z';
  const t3 = '2027-01-01T10:03:00.000Z';

  await db.runAsync(
    "UPDATE wallets SET name = 'Ví 1 Local Mới', name_key = 'ví 1 local mới', updated_at = ? WHERE id = ?",
    [t2, 'w_keep_local'],
  );
  await db.runAsync(
    "UPDATE wallets SET name = 'Ví 2 Local Cũ', name_key = 'ví 2 local cũ', updated_at = ? WHERE id = ?",
    [t1, 'w_take_remote_dirty'],
  );

  backend.serverClock.advanceMs(5000);
  const srv = backend.serverClock.now();
  backend.tables.set('wallets', [
    {
      user_id: 'user-1', id: 'w_keep_local', name: 'Ví 1 Remote Cũ', name_key: 'ví 1 remote cũ',
      type: 'cash', initial_balance: 100_000, color: '#2E7D32', sort_order: 1, archived_at: null, created_at: t0, updated_at: t1, server_updated_at: srv,
    },
    {
      user_id: 'user-1', id: 'w_take_remote_dirty', name: 'Ví 2 Remote Mới', name_key: 'ví 2 remote mới',
      type: 'bank', initial_balance: 999_000, color: '#1976D2', sort_order: 2, archived_at: null, created_at: t0, updated_at: t3, server_updated_at: srv,
    },
    {
      user_id: 'user-1', id: 'w_take_remote_clean', name: 'Ví 3 Remote Mới', name_key: 'ví 3 remote mới',
      type: 'e_wallet', initial_balance: 888_000, color: '#0288D1', sort_order: 3, archived_at: null, created_at: t0, updated_at: t3, server_updated_at: srv,
    },
  ]);

  clock.advanceMs(240_000);
  const res2 = await sync.syncNow();
  assert.equal(res2.ok, true);

  const localKeep = await db.getFirstAsync<{ name: string; dirty: number }>('SELECT name, dirty FROM wallets WHERE id = ?', ['w_keep_local']);
  const localTakeDirty = await db.getFirstAsync<{ name: string; dirty: number }>('SELECT name, dirty FROM wallets WHERE id = ?', ['w_take_remote_dirty']);
  const localTakeClean = await db.getFirstAsync<{ name: string; dirty: number }>('SELECT name, dirty FROM wallets WHERE id = ?', ['w_take_remote_clean']);
  assert.equal(localKeep?.name, 'Ví 1 Local Mới');
  assert.equal(localKeep?.dirty, 0);
  assert.equal(localTakeDirty?.name, 'Ví 2 Remote Mới');
  assert.equal(localTakeDirty?.dirty, 0);
  assert.equal(localTakeClean?.name, 'Ví 3 Remote Mới');
  assert.equal(localTakeClean?.dirty, 0);

  const remoteKeep = backend.getRows('wallets').find((r) => r.id === 'w_keep_local');
  assert.equal(remoteKeep?.name, 'Ví 1 Local Mới');
});

test('SYNC-05: đồng bộ xóa cứng qua sync_tombstones theo thứ tự con-trước với .lte(updated_at), đẩy cloud tombstones và xóa mềm transactions', async () => {
  const clock = createStepClock();
  const db = await openMigratedMemoryDb();
  const backend = new FakeSupabaseBackend();
  await seedAllTablesOffline(db, clock.now());

  const sync = createSyncService({
    db,
    supabase: backend,
    getSession: async () => ({ userId: 'user-1' }),
    clock,
  });

  assert.equal((await sync.syncNow()).ok, true);

  clock.advanceMs(1000);
  await db.runAsync('DELETE FROM goal_contributions WHERE id = ?', ['gc1']);
  await db.runAsync('DELETE FROM budgets WHERE id = ?', ['b1']);
  await db.runAsync('DELETE FROM tags WHERE id = ?', ['tag1']);
  await db.runAsync('UPDATE transactions SET deleted_at = ?, updated_at = ? WHERE id = ?', [
    clock.now(),
    clock.now(),
    'tx1',
  ]);

  const tombsBefore = await db.getAllAsync<{ table_name: string; deleted_at: string }>('SELECT table_name, deleted_at FROM sync_tombstones');
  assert.equal(tombsBefore.length, 5);

  clock.advanceMs(1000);
  backend.serverClock.advanceMs(2000);
  const res = await sync.syncNow();
  assert.equal(res.ok, true);

  assert.deepEqual(
    backend.deleteCalls.filter((d) => d.table !== 'sync_tombstones').map((d) => d.table),
    TOMBSTONE_TABLES_REVERSE.filter((t) => t !== 'wallets'), // kịch bản này không xóa ví
  );
  assert.ok(
    backend.deleteCalls
      .filter((d) => d.table !== 'sync_tombstones')
      .every((d) => typeof d.lteFilters.updated_at === 'string'),
  );
  assert.equal(backend.getRows('budgets').length, 0);
  assert.equal(backend.getRows('budget_alerts').length, 0);
  assert.equal(backend.getRows('tags').length, 0);
  assert.equal(backend.getRows('transaction_tags').length, 0);
  assert.equal(backend.getRows('goal_contributions').length, 0);
  assert.equal(backend.getRows('sync_tombstones').length, 5);
  assert.equal((await db.getAllAsync('SELECT * FROM sync_tombstones')).length, 0);

  const remoteTx = backend.getRows('transactions').find((r) => r.id === 'tx1');
  assert.ok(remoteTx?.deleted_at);
  await assert.rejects(db.runAsync('DELETE FROM transactions WHERE id = ?', ['tx1']), /HARD_DELETE_FORBIDDEN/);
});

test('SYNC-06: hàng đợi nối đuôi (trailing queue) khi gọi syncNow lúc inFlight không làm mất chỉnh sửa 0ms', async () => {
  const clock = createStepClock('2027-01-01T10:00:00.000Z');
  const db = await openMigratedMemoryDb();
  const backend = new FakeSupabaseBackend();
  backend.delayMs = 20;

  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['w1', 'Ví A', 'ví a', 'cash', 100_000, '#2E7D32', 1, clock.now(), clock.now()],
  );

  const sync = createSyncService({
    db,
    supabase: backend,
    getSession: async () => ({ userId: 'user-1' }),
    clock,
  });

  const p1 = sync.syncNow();
  clock.advanceMs(500);
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['w2', 'Ví B 0ms', 'ví b 0ms', 'bank', 200_000, '#1976D2', 2, clock.now(), clock.now()],
  );
  const p2 = sync.syncNow();
  const p3 = sync.syncNow();
  assert.equal(p2, p3, 'các lời gọi đến trong lúc inFlight phải dùng chung 1 trailing promise');

  const [r1, r2, r3] = await Promise.all([p1, p2, p3]);
  assert.equal(r1.ok, true);
  assert.equal(r2.ok, true);
  assert.deepEqual(r2, r3);

  const remoteWallets = backend.getRows('wallets').map((w) => w.id).sort();
  assert.deepEqual(remoteWallets, ['w1', 'w2']);
  assert.equal((await sync.getStatus()).pendingCount, 0);
});

test('SYNC-07: xung đột UNIQUE khác id ở wallets, categories (code + name_key), tags và đồng hồ cố định (fixedClock)', async () => {
  const fixedNow = '2027-01-01T10:00:00.000Z' as IsoTimestamp;
  const fixed: Clock = { now: () => fixedNow, today: () => '2027-01-01' as IsoDate };

  const db = await openMigratedMemoryDb();
  const backend = new FakeSupabaseBackend();

  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['w_local', 'Tiền mặt', 'tiền mặt', 'cash', 0, '#2E7D32', 1, '2026-12-31T10:00:00.000Z', '2026-12-31T10:00:00.000Z', 'user-1', 1],
  );
  await db.runAsync(
    "INSERT INTO categories (id, code, name, name_key, kind, icon, color, is_default, sort_order, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['c_local', 'coffee_code', 'Cà phê', 'cà phê', 'expense', 'coffee', '#F57C00', 0, 20, '2026-12-31T10:00:00.000Z', '2026-12-31T10:00:00.000Z', 'user-1', 1],
  );
  await db.runAsync(
    "INSERT INTO tags (id, name, name_key, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ['t_local', 'Du lịch', 'du lịch', '2026-12-31T10:00:00.000Z', '2026-12-31T10:00:00.000Z', 'user-1', 1],
  );

  backend.seedRow('wallets', {
    user_id: 'user-1', id: 'w_remote', name: 'Tiền mặt', name_key: 'tiền mặt',
    type: 'cash', initial_balance: 500_000, color: '#2E7D32', sort_order: 2, archived_at: null, created_at: fixedNow, updated_at: fixedNow,
  });
  backend.seedRow('categories', {
    user_id: 'user-1', id: 'c_remote', code: 'coffee_code', name: 'Cà phê', name_key: 'cà phê',
    kind: 'expense', icon: 'coffee', color: '#F57C00', is_default: 0, sort_order: 21, archived_at: null, created_at: fixedNow, updated_at: fixedNow,
  });
  backend.seedRow('tags', {
    user_id: 'user-1', id: 't_remote', name: 'Du lịch', name_key: 'du lịch',
    created_at: fixedNow, updated_at: fixedNow, deleted_at: null,
  });

  const sync = createSyncService({
    db,
    supabase: backend,
    getSession: async () => ({ userId: 'user-1' }),
    clock: fixed,
  });

  assert.equal((await sync.syncNow()).ok, true);
  assert.equal((await sync.syncNow()).ok, true);

  const remoteWallets = backend.getRows('wallets');
  assert.equal(remoteWallets.length, 2);
  assert.ok(remoteWallets.some((w) => w.id === 'w_local' && w.name === 'Tiền mặt (ocal)'));

  const remoteCats = backend.getRows('categories');
  const cLocalRemote = remoteCats.find((c) => c.id === 'c_local');
  assert.equal(cLocalRemote?.code, null);
  assert.equal(cLocalRemote?.name, 'Cà phê (ocal)');

  const remoteTags = backend.getRows('tags');
  assert.equal(remoteTags.length, 2);
  assert.ok(remoteTags.some((t) => t.id === 't_local' && t.name === 'Du lịch (ocal)'));

  assert.equal((await sync.getStatus()).pendingCount, 0);
});

test('SYNC-08: phân trang pull (>1000 dòng) và xử lý dữ liệu tạo mới sau khi đã đăng nhập (user_id IS NULL)', async () => {
  const clock = createStepClock('2027-01-01T10:00:00.000Z');
  const db = await openMigratedMemoryDb();
  const backend = new FakeSupabaseBackend();

  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['w_post_login', 'Ví mới', 'ví mới', 'bank', 10_000, '#1976D2', 1, clock.now(), clock.now()],
  );

  for (let i = 1; i <= 1050; i++) {
    backend.seedRow('transactions', {
      user_id: 'user-1',
      id: `tx_p_${i}`,
      kind: 'expense',
      wallet_id: 'w_post_login',
      category_id: 'cat_food',
      amount: 1000 + i,
      occurred_on: '2027-01-01',
      note: null,
      transfer_pair_id: null,
      source: 'manual',
      recurring_rule_id: null,
      recurring_due_on: null,
      created_at: clock.now(),
      updated_at: clock.now(),
      deleted_at: null,
    });
  }

  const sync = createSyncService({
    db,
    supabase: backend,
    getSession: async () => ({ userId: 'user-1' }),
    clock,
  });

  const res = await sync.syncNow();
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.pushed, 17);
    assert.equal(res.pulled, 1050);
  }
  const wallet = await db.getFirstAsync<{ user_id: string; dirty: number }>('SELECT user_id, dirty FROM wallets WHERE id = ?', ['w_post_login']);
  assert.equal(wallet?.user_id, 'user-1');
  assert.equal(wallet?.dirty, 0);

  const txCount = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM transactions');
  assert.equal(txCount?.n, 1050);
});

test('SYNC-09: lỗi máy chủ không phải mạng trả về reason=error và đồng bộ gia tăng theo server_updated_at', async () => {
  const clock = createStepClock('2027-01-01T10:00:00.000Z');
  const db = await openMigratedMemoryDb();
  const backend = new FakeSupabaseBackend();

  const sync = createSyncService({
    db,
    supabase: backend,
    getSession: async () => ({ userId: 'user-1' }),
    clock,
  });

  backend.failWith = {
    error: { message: 'new row violates row-level security policy', code: '42501', status: 403 },
    onOp: 'upsert',
  };
  const errRes = await sync.syncNow();
  assert.equal(errRes.ok, false);
  if (!errRes.ok) assert.equal(errRes.reason, 'error');
  assert.equal((await sync.getStatus()).state, 'error');

  backend.failWith = null;
  assert.equal((await sync.syncNow()).ok, true);
  const cursorAfterFirst = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM sync_state WHERE key = ?',
    [LAST_SERVER_CURSOR_KEY],
  );
  assert.ok(cursorAfterFirst?.value);

  backend.serverClock.advanceMs(5000);
  const t1 = clock.advanceMs(5000);
  backend.seedRow('wallets', {
    user_id: 'user-1',
    id: 'w_inc',
    name: 'Ví từ máy khác',
    name_key: 'ví từ máy khác',
    type: 'e_wallet',
    initial_balance: 250_000,
    color: '#0288D1',
    sort_order: 3,
    archived_at: null,
    created_at: t1,
    updated_at: t1,
  });

  backend.selectCalls.length = 0;
  clock.advanceMs(1000);
  const incRes = await sync.syncNow();
  assert.equal(incRes.ok, true);
  if (incRes.ok) assert.equal(incRes.pulled, 1);

  assert.ok(
    backend.selectCalls.every(
      (c) => c.gteColumn === 'server_updated_at' && c.gteValue === cursorAfterFirst.value,
    ),
  );
  const pulledWallet = await db.getFirstAsync<{ name: string; dirty: number }>(
    'SELECT name, dirty FROM wallets WHERE id = ?',
    ['w_inc'],
  );
  assert.equal(pulledWallet?.name, 'Ví từ máy khác');
  assert.equal(pulledWallet?.dirty, 0);
});

test('SYNC-10: xung đột budgets UNIQUE(category_id, period) giữa 2 thiết bị offline ở cả 2 chiều', async () => {
  const clock = createStepClock('2027-01-01T10:00:00.000Z');

  const db1 = await openMigratedMemoryDb();
  const backend1 = new FakeSupabaseBackend();
  const t0 = clock.now();
  await db1.runAsync(
    "INSERT INTO budgets (id, category_id, period, limit_amount, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ['b_old', 'cat_food', 'month', 1_000_000, t0, t0, 'user-1', 0],
  );
  const t1 = clock.advanceMs(2000);
  backend1.seedRow('budgets', {
    user_id: 'user-1', id: 'b_new', category_id: 'cat_food', period: 'month',
    limit_amount: 2_500_000, created_at: t1, updated_at: t1, deleted_at: null,
  });

  const sync1 = createSyncService({ db: db1, supabase: backend1, getSession: async () => ({ userId: 'user-1' }), clock });
  assert.equal((await sync1.syncNow()).ok, true);
  const rows1 = await db1.getAllAsync<{ id: string; limit_amount: number; dirty: number }>('SELECT id, limit_amount, dirty FROM budgets');
  assert.deepEqual(rows1.map((b) => ({ ...b })), [{ id: 'b_new', limit_amount: 2_500_000, dirty: 0 }]);
  assert.equal((await db1.getAllAsync('SELECT * FROM sync_tombstones')).length, 0);

  const db2 = await openMigratedMemoryDb();
  const backend2 = new FakeSupabaseBackend();
  const t2 = clock.advanceMs(2000);
  await db2.runAsync(
    "INSERT INTO budgets (id, category_id, period, limit_amount, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ['b_local_newer', 'cat_food', 'month', 5_000_000, t2, t2, 'user-1', 1],
  );
  backend2.seedRow('budgets', {
    user_id: 'user-1', id: 'b_remote_older', category_id: 'cat_food', period: 'month',
    limit_amount: 1_500_000, created_at: t1, updated_at: t1, deleted_at: null,
  });

  const sync2 = createSyncService({ db: db2, supabase: backend2, getSession: async () => ({ userId: 'user-1' }), clock });
  const res2 = await sync2.syncNow();
  assert.equal(res2.ok, true);

  const localBudgets = await db2.getAllAsync<{ id: string; limit_amount: number; dirty: number }>('SELECT id, limit_amount, dirty FROM budgets');
  assert.deepEqual(localBudgets.map((b) => ({ ...b })), [{ id: 'b_local_newer', limit_amount: 5_000_000, dirty: 0 }]);
  const remoteBudgets = backend2.getRows('budgets');
  assert.equal(remoteBudgets.length, 1);
  assert.equal(remoteBudgets[0].id, 'b_local_newer');
  assert.equal(remoteBudgets[0].limit_amount, 5_000_000);
  // Tombstone cho b_remote_older cũng phải được ghi lên cloud để thiết bị khác dọn bản cũ
  assert.ok(backend2.getRows('sync_tombstones').some((t) => t.table_name === 'budgets' && t.row_id === 'b_remote_older'));
});

test('SYNC-11: xung đột transactions trùng kỳ định kỳ / cặp chuyển ví khác id từ 2 thiết bị offline', async () => {
  const clock = createStepClock('2027-01-01T10:00:00.000Z');
  const db = await openMigratedMemoryDb();
  const backend = new FakeSupabaseBackend();
  const t0 = clock.now();

  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['w1', 'Tiền mặt', 'tiền mặt', 'cash', 1_000_000, '#2E7D32', 1, t0, t0, 'user-1', 0],
  );
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['w2', 'MB Bank', 'mb bank', 'bank', 2_000_000, '#1976D2', 2, t0, t0, 'user-1', 0],
  );
  await db.runAsync(
    "INSERT INTO recurring_rules (id, name, kind, wallet_id, category_id, amount, frequency, start_on, mode, remind_days_before, next_due_on, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['rec1', 'Internet', 'expense', 'w1', 'cat_utilities', 250_000, 'monthly', '2027-01-01', 'auto', 1, '2027-02-01', t0, t0, 'user-1', 0],
  );

  await db.runAsync(
    "INSERT INTO transactions (id, kind, wallet_id, category_id, amount, occurred_on, note, transfer_pair_id, source, recurring_rule_id, recurring_due_on, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['tx_rec_local', 'expense', 'w1', 'cat_utilities', 250_000, '2027-01-01', null, null, 'recurring', 'rec1', '2027-01-01', t0, t0, 'user-1', 1],
  );
  await db.runAsync(
    "INSERT INTO transactions (id, kind, wallet_id, category_id, amount, occurred_on, note, transfer_pair_id, source, recurring_rule_id, recurring_due_on, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['tx_tr_local', 'transfer_out', 'w1', null, 100_000, '2027-01-01', null, 'pair_1', 'manual', null, null, t0, t0, 'user-1', 1],
  );

  const t1 = clock.advanceMs(1000);
  backend.seedRow('wallets', {
    user_id: 'user-1', id: 'w1', name: 'Tiền mặt', name_key: 'tiền mặt', type: 'cash', initial_balance: 1_000_000, color: '#2E7D32', sort_order: 1, archived_at: null, created_at: t0, updated_at: t0,
  });
  backend.seedRow('wallets', {
    user_id: 'user-1', id: 'w2', name: 'MB Bank', name_key: 'mb bank', type: 'bank', initial_balance: 2_000_000, color: '#1976D2', sort_order: 2, archived_at: null, created_at: t0, updated_at: t0,
  });
  backend.seedRow('recurring_rules', {
    user_id: 'user-1', id: 'rec1', name: 'Internet', kind: 'expense', wallet_id: 'w1', category_id: 'cat_utilities', amount: 250_000, note: null, frequency: 'monthly', start_on: '2027-01-01', end_on: null, mode: 'auto', remind_days_before: 1, next_due_on: '2027-02-01', paused_at: null, deleted_at: null, created_at: t0, updated_at: t0,
  });
  backend.seedRow('transactions', {
    user_id: 'user-1', id: 'tx_rec_remote', kind: 'expense', wallet_id: 'w1', category_id: 'cat_utilities', amount: 250_000, occurred_on: '2027-01-01', note: 'Từ máy khác', transfer_pair_id: null, source: 'recurring', recurring_rule_id: 'rec1', recurring_due_on: '2027-01-01', created_at: t1, updated_at: t1, deleted_at: null,
  });
  backend.seedRow('transactions', {
    user_id: 'user-1', id: 'tx_tr_remote', kind: 'transfer_out', wallet_id: 'w1', category_id: null, amount: 100_000, occurred_on: '2027-01-01', note: null, transfer_pair_id: 'pair_1', source: 'manual', recurring_rule_id: null, recurring_due_on: null, created_at: t1, updated_at: t1, deleted_at: null,
  });

  const sync = createSyncService({ db, supabase: backend, getSession: async () => ({ userId: 'user-1' }), clock });
  const res = await sync.syncNow();
  assert.equal(res.ok, true);

  const txIds = (await db.getAllAsync<{ id: string }>('SELECT id FROM transactions ORDER BY id')).map((r) => r.id);
  assert.deepEqual(txIds, ['tx_rec_remote', 'tx_tr_remote']);
  await assert.rejects(db.runAsync('DELETE FROM transactions WHERE id = ?', ['tx_rec_remote']), /HARD_DELETE_FORBIDDEN/);
});

test('SYNC-12: bảo vệ tombstone cục bộ trước bản remote mới hơn (updated_at > deleted_at) và bản remote cũ hơn (<= deleted_at)', async () => {
  const clock = createStepClock('2027-01-01T10:00:00.000Z');
  const db = await openMigratedMemoryDb();
  const backend = new FakeSupabaseBackend();
  const t0 = clock.now();

  await db.runAsync(
    "INSERT INTO tags (id, name, name_key, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ['tag_stale_tomb', 'Cũ rồi', 'cũ rồi', t0, t0, 'user-1', 0],
  );
  await db.runAsync(
    "INSERT INTO tags (id, name, name_key, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ['tag_valid_tomb', 'Xóa thật', 'xóa thật', t0, t0, 'user-1', 0],
  );

  const sync = createSyncService({ db, supabase: backend, getSession: async () => ({ userId: 'user-1' }), clock });
  assert.equal((await sync.syncNow()).ok, true);

  const tDelete = '2027-01-01T10:02:00.000Z';
  await db.runAsync('DELETE FROM tags WHERE id IN (?, ?)', ['tag_stale_tomb', 'tag_valid_tomb']);
  await db.runAsync('UPDATE sync_tombstones SET deleted_at = ?', [tDelete]);

  backend.serverClock.advanceMs(5000);
  const srv = backend.serverClock.now();
  const tNewer = '2027-01-01T10:05:00.000Z';
  backend.tables.set('tags', [
    { user_id: 'user-1', id: 'tag_stale_tomb', name: 'Hồi sinh', name_key: 'hồi sinh', created_at: t0, updated_at: tNewer, deleted_at: null, server_updated_at: srv },
    { user_id: 'user-1', id: 'tag_valid_tomb', name: 'Xóa thật', name_key: 'xóa thật', created_at: t0, updated_at: t0, deleted_at: null, server_updated_at: srv },
  ]);

  clock.advanceMs(400_000);
  const res = await sync.syncNow();
  assert.equal(res.ok, true);

  const localTags = await db.getAllAsync<{ id: string; name: string }>('SELECT id, name FROM tags');
  assert.deepEqual(localTags.map((t) => ({ ...t })), [{ id: 'tag_stale_tomb', name: 'Hồi sinh' }]);
  const remoteTags = backend.getRows('tags');
  assert.equal(remoteTags.length, 1);
  assert.equal(remoteTags[0].id, 'tag_stale_tomb');
  assert.equal((await db.getAllAsync('SELECT * FROM sync_tombstones')).length, 0);
});

test('SYNC-13: tự phục hồi lỗi 23505 nếu máy khác vừa đẩy trùng đúng khoảng giữa PULL và PUSH', async () => {
  const clock = createStepClock('2027-01-01T10:00:00.000Z');
  const db = await openMigratedMemoryDb();
  const backend = new FakeSupabaseBackend();
  const t0 = clock.now();

  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['w_race_local', 'Tiền mặt', 'tiền mặt', 'cash', 100_000, '#2E7D32', 1, t0, t0, 'user-1', 1],
  );

  const originalFrom = backend.from.bind(backend);
  let raced = false;
  const racingSupabase: SyncSupabaseClient = {
    rpc: backend.rpc.bind(backend),
    from(table: string) {
      const q = originalFrom(table);
      if (table === 'wallets' && !raced) {
        const origUpsert = q.upsert.bind(q);
        return {
          ...q,
          upsert(vals: Record<string, unknown> | Record<string, unknown>[], opts?: { onConflict?: string }) {
            if (!raced) {
              raced = true;
              backend.seedRow('wallets', {
                user_id: 'user-1', id: 'w_race_remote', name: 'Tiền mặt', name_key: 'tiền mặt',
                type: 'cash', initial_balance: 500_000, color: '#2E7D32', sort_order: 2, archived_at: null, created_at: t0, updated_at: t0,
              });
            }
            return origUpsert(vals, opts);
          },
        };
      }
      return q;
    },
  };

  const sync = createSyncService({ db, supabase: racingSupabase, getSession: async () => ({ userId: 'user-1' }), clock });
  const res = await sync.syncNow();
  assert.equal(res.ok, true);

  const remoteWallets = backend.getRows('wallets');
  assert.equal(remoteWallets.length, 2);
  assert.ok(remoteWallets.some((w) => w.id === 'w_race_local' && w.name === 'Tiền mặt (ocal)'));
  assert.equal((await sync.getStatus()).pendingCount, 0);
});

test('SYNC-14: lan truyền xóa cứng (budgets, budget_alerts, tags, transaction_tags, goal_contributions) từ Thiết bị A -> Cloud -> Thiết bị B', async () => {
  const clock = createStepClock('2026-11-26T10:00:00.000Z');
  const backend = new FakeSupabaseBackend();

  const dbA = await openMigratedMemoryDb();
  const dbB = await openMigratedMemoryDb();
  await seedAllTablesOffline(dbA, clock.now());

  const syncA = createSyncService({ db: dbA, supabase: backend, getSession: async () => ({ userId: 'user-1' }), clock });
  const syncB = createSyncService({ db: dbB, supabase: backend, getSession: async () => ({ userId: 'user-1' }), clock });

  // Đồng bộ ban đầu sang cả 2 thiết bị
  assert.equal((await syncA.syncNow()).ok, true);
  backend.serverClock.advanceMs(2000);
  assert.equal((await syncB.syncNow()).ok, true);
  assert.equal((await dbB.getAllAsync('SELECT id FROM budgets')).length, 1);
  assert.equal((await dbB.getAllAsync('SELECT id FROM tags')).length, 1);
  assert.equal((await dbB.getAllAsync('SELECT id FROM goal_contributions')).length, 1);

  // Trên thiết bị B có 1 tombstone cục bộ khác đang chờ đẩy (không liên quan đến xóa từ A)
  await dbB.runAsync(
    "INSERT INTO budgets (id, category_id, period, limit_amount, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ['b_unrelated', 'cat_transport', 'month', 500_000, clock.now(), clock.now(), 'user-1', 0],
  );
  await dbB.runAsync('DELETE FROM budgets WHERE id = ?', ['b_unrelated']);
  assert.equal((await dbB.getAllAsync('SELECT * FROM sync_tombstones')).length, 1);

  // Thiết bị A xóa cứng budget (cascade budget_alerts), tag (cascade transaction_tags), và goal_contribution
  clock.advanceMs(3000);
  backend.serverClock.advanceMs(3000);
  await dbA.runAsync('DELETE FROM budgets WHERE id = ?', ['b1']);
  await dbA.runAsync('DELETE FROM tags WHERE id = ?', ['tag1']);
  await dbA.runAsync('DELETE FROM goal_contributions WHERE id = ?', ['gc1']);

  assert.equal((await syncA.syncNow()).ok, true);
  assert.equal(backend.getRows('sync_tombstones').length, 5);

  // Thiết bị B sync -> kéo tombstone từ cloud -> xóa cục bộ sạch sẽ mà không để lại tombstone giả,
  // đồng thời vẫn đẩy tombstone b_unrelated của riêng B lên cloud rồi mới xóa b_unrelated!
  backend.serverClock.advanceMs(2000);
  const resB = await syncB.syncNow();
  assert.equal(resB.ok, true);
  if (resB.ok) {
    assert.ok(resB.pulled >= 3); // xóa b1, tag1, gc1 (+ các dòng con nếu còn)
    assert.equal(resB.pushed, 1); // 1 tombstone b_unrelated của riêng B (categories đã sạch từ lần sync đầu)
  }

  assert.equal((await dbB.getAllAsync('SELECT id FROM budgets')).length, 0);
  assert.equal((await dbB.getAllAsync('SELECT budget_id FROM budget_alerts')).length, 0);
  assert.equal((await dbB.getAllAsync('SELECT id FROM tags')).length, 0);
  assert.equal((await dbB.getAllAsync('SELECT tag_id FROM transaction_tags')).length, 0);
  assert.equal((await dbB.getAllAsync('SELECT id FROM goal_contributions')).length, 0);
  assert.equal((await dbB.getAllAsync('SELECT * FROM sync_tombstones')).length, 0);
  assert.ok(backend.getRows('sync_tombstones').some((t) => t.table_name === 'budgets' && t.row_id === 'b_unrelated'));
});

test('SYNC-15: Tombstone LWW — xóa rồi thêm lại mới hơn thắng trên cả 2 thiết bị, và sửa mới hơn thắng xóa cũ hơn', async () => {
  const clock = createStepClock('2027-01-01T10:00:00.000Z');
  const backend = new FakeSupabaseBackend();
  const dbA = await openMigratedMemoryDb();
  const dbB = await openMigratedMemoryDb();
  await seedAllTablesOffline(dbA, clock.now());

  const syncA = createSyncService({ db: dbA, supabase: backend, getSession: async () => ({ userId: 'user-1' }), clock });
  const syncB = createSyncService({ db: dbB, supabase: backend, getSession: async () => ({ userId: 'user-1' }), clock });

  assert.equal((await syncA.syncNow()).ok, true);
  backend.serverClock.advanceMs(2000);
  assert.equal((await syncB.syncNow()).ok, true);

  // Kịch bản 1: A xóa (tx1, tag1) ở T1 rồi sync -> sau đó A thêm lại (tx1, tag1) ở T2 (> T1) rồi sync
  const t1 = clock.advanceMs(5000);
  await dbA.runAsync('DELETE FROM transaction_tags WHERE transaction_id = ? AND tag_id = ?', ['tx1', 'tag1']);
  await dbA.runAsync('UPDATE sync_tombstones SET deleted_at = ?', [t1]);
  backend.serverClock.advanceMs(2000);
  assert.equal((await syncA.syncNow()).ok, true);
  assert.ok(backend.getRows('sync_tombstones').some((t) => t.row_id === 'tx1:tag1'));

  const t2 = clock.advanceMs(5000);
  await dbA.runAsync(
    "INSERT INTO transaction_tags (transaction_id, tag_id, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?)",
    ['tx1', 'tag1', t2, 'user-1', 1],
  );
  backend.serverClock.advanceMs(2000);
  assert.equal((await syncA.syncNow()).ok, true);

  // Cloud tombstone cũ hơn T2 phải bị dọn sạch
  assert.equal(backend.getRows('sync_tombstones').some((t) => t.row_id === 'tx1:tag1'), false);

  // B sync -> có lại (tx1, tag1)
  backend.serverClock.advanceMs(2000);
  assert.equal((await syncB.syncNow()).ok, true);
  assert.equal((await dbB.getAllAsync('SELECT * FROM transaction_tags WHERE transaction_id = ? AND tag_id = ?', ['tx1', 'tag1'])).length, 1);

  // Kịch bản 2: A xóa b1 ở T3, trong khi B sửa b1 (limit=9M) offline ở T4 (> T3)
  const t3 = clock.advanceMs(5000);
  await dbA.runAsync('DELETE FROM budgets WHERE id = ?', ['b1']);
  await dbA.runAsync('UPDATE sync_tombstones SET deleted_at = ?', [t3]);
  backend.serverClock.advanceMs(2000);
  assert.equal((await syncA.syncNow()).ok, true);

  const t4 = clock.advanceMs(5000);
  await dbB.runAsync('UPDATE budgets SET limit_amount = ?, updated_at = ? WHERE id = ?', [9_000_000, t4, 'b1']);
  backend.serverClock.advanceMs(2000);
  assert.equal((await syncB.syncNow()).ok, true);

  // Bản sửa của B (T4 > T3) phải thắng: b1 sống trên cloud với 9M và tombstone b1 đã bị xóa
  assert.equal(backend.getRows('budgets').find((b) => b.id === 'b1')?.limit_amount, 9_000_000);
  assert.equal(backend.getRows('sync_tombstones').some((t) => t.table_name === 'budgets' && t.row_id === 'b1'), false);

  // A sync lại -> khôi phục b1 = 9M
  backend.serverClock.advanceMs(2000);
  assert.equal((await syncA.syncNow()).ok, true);
  assert.equal((await dbA.getFirstAsync<{ limit_amount: number }>('SELECT limit_amount FROM budgets WHERE id = ?', ['b1']))?.limit_amount, 9_000_000);
});

test('SYNC-16: miễn nhiễm lệch đồng hồ thiết bị — Thiết bị A chạy nhanh +2 giờ vẫn kéo được chỉnh sửa của Thiết bị B', async () => {
  const backend = new FakeSupabaseBackend();
  // Server bắt đầu lúc 10:00:00Z
  backend.serverClock = createStepClock('2027-01-01T10:00:00.000Z');
  // Đồng hồ Thiết bị A chạy NHANH +2 giờ (12:00:00Z)
  const clockA = createStepClock('2027-01-01T12:00:00.000Z');
  // Đồng hồ Thiết bị B bình thường (10:00:00Z)
  const clockB = createStepClock('2027-01-01T10:00:00.000Z');

  const dbA = await openMigratedMemoryDb();
  const dbB = await openMigratedMemoryDb();
  const syncA = createSyncService({ db: dbA, supabase: backend, getSession: async () => ({ userId: 'user-1' }), clock: clockA });
  const syncB = createSyncService({ db: dbB, supabase: backend, getSession: async () => ({ userId: 'user-1' }), clock: clockB });

  // A sync lần 1 lúc đồng hồ A là 12:00:00Z, nhưng server là 10:00:00Z
  assert.equal((await syncA.syncNow()).ok, true);
  const lastSyncA = await dbA.getFirstAsync<{ value: string }>('SELECT value FROM sync_state WHERE key = ?', [LAST_SYNC_AT_KEY]);
  const lastCursorA = await dbA.getFirstAsync<{ value: string }>('SELECT value FROM sync_state WHERE key = ?', [LAST_SERVER_CURSOR_KEY]);
  assert.equal(lastSyncA?.value, '2027-01-01T12:00:00.000Z');
  // Con trỏ server phải là ~09:59:59Z (từ serverClock, KHÔNG được là 12:00:00Z!)
  assert.equal(lastCursorA?.value, '2027-01-01T09:59:59.000Z');

  // Thiết bị B tạo ví mới lúc 10:00:02Z (vẫn < đồng hồ A 12:00:00Z!) và đẩy lên server lúc serverClock = 10:00:02Z
  backend.serverClock.advanceMs(2000);
  const tb = clockB.advanceMs(2000);
  await dbB.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['w_from_b', 'Ví B', 'ví b', 'cash', 300_000, '#2E7D32', 1, tb, tb, 'user-1', 1],
  );
  assert.equal((await syncB.syncNow()).ok, true);

  // Thiết bị A sync lại -> kéo theo last_server_cursor (09:59:59Z), lấy được Ví B dù updated_at của Ví B (10:00:02Z) < clockA (12:00:00Z)!
  backend.serverClock.advanceMs(2000);
  const resA2 = await syncA.syncNow();
  assert.equal(resA2.ok, true);
  const pulled = await dbA.getFirstAsync<{ name: string }>('SELECT name FROM wallets WHERE id = ?', ['w_from_b']);
  assert.equal(pulled?.name, 'Ví B');
});

test('SYNC-17: chồng lấn con trỏ 1000ms khi dữ liệu không đổi trả về pulled = 0 (bỏ qua no-op)', async () => {
  const clock = createStepClock('2027-01-01T10:00:00.000Z');
  const db = await openMigratedMemoryDb();
  const backend = new FakeSupabaseBackend();

  let syncedCalls: { pushed: number; pulled: number }[] = [];
  const sync = createSyncService({
    db,
    supabase: backend,
    getSession: async () => ({ userId: 'user-1' }),
    clock,
    onSynced: (info) => syncedCalls.push(info),
  });

  // Lần 1 đẩy 16 categories mặc định
  assert.equal((await sync.syncNow()).ok, true);

  // Seed 1 ví ở server_updated_at = 10:00:01Z và sync lúc server = 10:00:01.200Z
  backend.serverClock.advanceMs(1000);
  backend.seedRow('wallets', {
    user_id: 'user-1', id: 'w1', name: 'Ví 1', name_key: 'ví 1', type: 'cash',
    initial_balance: 100_000, color: '#2E7D32', sort_order: 1, archived_at: null,
    created_at: '2027-01-01T10:00:01.000Z', updated_at: '2027-01-01T10:00:01.000Z',
  });
  backend.serverClock.advanceMs(200);
  const r2 = await sync.syncNow();
  assert.equal(r2.ok, true);
  if (r2.ok) assert.equal(r2.pulled, 1);

  // Sync lần 3 chỉ 300ms sau (trong vùng chồng lấn 1000ms -> backend vẫn trả lại w1 và categories!)
  // Nhưng vì dữ liệu y hệt và dirty=0 -> pulled PHẢI bằng 0!
  backend.serverClock.advanceMs(300);
  syncedCalls = [];
  const r3 = await sync.syncNow();
  assert.equal(r3.ok, true);
  if (r3.ok) {
    assert.equal(r3.pushed, 0);
    assert.equal(r3.pulled, 0);
  }
  assert.deepEqual(syncedCalls, [{ pushed: 0, pulled: 0 }]);
});

test('SYNC-18: compareTimestamps xử lý chuẩn định dạng Postgres +00:00, UTC Z, +07:00 và chính xác dưới mili-giây', () => {
  assert.equal(compareTimestamps('2026-12-03T10:00:00.123Z', '2026-12-03T10:00:00.123456+00:00'), -1);
  assert.equal(compareTimestamps('2026-12-03T10:00:00.123456+00:00', '2026-12-03T10:00:00.123Z'), 1);
  assert.equal(compareTimestamps('2026-12-03T10:00:00Z', '2026-12-03T10:00:00.5+00:00'), -1);
  assert.equal(compareTimestamps('2026-12-03T17:00:00.123456+07:00', '2026-12-03T10:00:00.123456+00:00'), 0);
  assert.equal(compareTimestamps('2026-12-03 10:00:00.000001+00', '2026-12-03T10:00:00.000Z'), 1);
});

test('SYNC-19: xóa rồi tạo lại tag / budget cùng khóa duy nhất không tạo bản ghi zombie trên thiết bị khác', async () => {
  const clock = createStepClock('2027-01-01T10:00:00.000Z');
  const backend = new FakeSupabaseBackend();
  const dbA = await openMigratedMemoryDb();
  const dbB = await openMigratedMemoryDb();
  const t0 = clock.now();

  await dbA.runAsync(
    "INSERT INTO tags (id, name, name_key, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ['tag1', 'Cafe', 'cafe', t0, t0, 'user-1', 1],
  );
  await dbA.runAsync(
    "INSERT INTO budgets (id, category_id, period, limit_amount, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ['b1', 'cat_food', 'month', 2_000_000, t0, t0, 'user-1', 1],
  );

  const syncA = createSyncService({ db: dbA, supabase: backend, getSession: async () => ({ userId: 'user-1' }), clock });
  const syncB = createSyncService({ db: dbB, supabase: backend, getSession: async () => ({ userId: 'user-1' }), clock });

  assert.equal((await syncA.syncNow()).ok, true);
  backend.serverClock.advanceMs(2000);
  assert.equal((await syncB.syncNow()).ok, true);
  assert.equal((await dbB.getAllAsync('SELECT id FROM tags')).length, 1);
  assert.equal((await dbB.getAllAsync('SELECT id FROM budgets')).length, 1);

  // Thiết bị A xóa tag1 và b1 ở T1, sync lên cloud
  const t1 = clock.advanceMs(2000);
  await dbA.runAsync('DELETE FROM tags WHERE id = ?', ['tag1']);
  await dbA.runAsync('DELETE FROM budgets WHERE id = ?', ['b1']);
  await dbA.runAsync('UPDATE sync_tombstones SET deleted_at = ?', [t1]);
  backend.serverClock.advanceMs(2000);
  assert.equal((await syncA.syncNow()).ok, true);

  // Thiết bị A tạo lại tag2 (cùng name='Cafe') và b2 (cùng cat_food, month) ở T2 > T1, sync lên cloud
  const t2 = clock.advanceMs(2000);
  await dbA.runAsync(
    "INSERT INTO tags (id, name, name_key, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ['tag2', 'Cafe', 'cafe', t2, t2, 'user-1', 1],
  );
  await dbA.runAsync(
    "INSERT INTO budgets (id, category_id, period, limit_amount, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ['b2', 'cat_food', 'month', 3_500_000, t2, t2, 'user-1', 1],
  );
  backend.serverClock.advanceMs(2000);
  assert.equal((await syncA.syncNow()).ok, true);

  // Thiết bị B (đang giữ tag1 & b1 đã đồng bộ) kéo về -> phải xóa tag1 & b1 TRƯỚC rồi chèn tag2 & b2, không sinh zombie!
  backend.serverClock.advanceMs(2000);
  const resB = await syncB.syncNow();
  assert.equal(resB.ok, true);
  if (resB.ok) {
    assert.equal(resB.pushed, 0);
  }

  const bTags = await dbB.getAllAsync<{ id: string; name: string }>('SELECT id, name FROM tags');
  assert.deepEqual(bTags.map((t) => ({ ...t })), [{ id: 'tag2', name: 'Cafe' }]);
  const bBudgets = await dbB.getAllAsync<{ id: string; limit_amount: number }>('SELECT id, limit_amount FROM budgets');
  assert.deepEqual(bBudgets.map((b) => ({ ...b })), [{ id: 'b2', limit_amount: 3_500_000 }]);

  assert.equal((await dbB.getAllAsync('SELECT * FROM sync_tombstones')).length, 0);
  assert.equal(backend.getRows('tags').length, 1);
  assert.equal(backend.getRows('tags')[0].id, 'tag2');
  assert.equal(backend.getRows('budgets').length, 1);
  assert.equal(backend.getRows('budgets')[0].id, 'b2');
  assert.equal((await syncB.getStatus()).pendingCount, 0);
});

test('SYNC-20: bản ghi remote bị che bởi tombstone cùng lượt kéo (deleted_at >= updated_at) bị bỏ qua không chèn lại hay đổi tên xung đột', async () => {
  const clock = createStepClock('2027-01-01T10:00:00.000Z');
  const backend = new FakeSupabaseBackend();
  const db = await openMigratedMemoryDb();
  const t1 = clock.now();
  const t2 = clock.advanceMs(2000);

  // Thiết bị cục bộ có tag_local dirty trùng tên 'Cafe' mới tạo ở T2
  await db.runAsync(
    "INSERT INTO tags (id, name, name_key, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ['tag_local', 'Cafe', 'cafe', t2, t2, 'user-1', 1],
  );

  // Mô phỏng race cùng lượt kéo: lúc SELECT tags còn tag_shadow ở T1; ngay trước lúc SELECT sync_tombstones,
  // máy khác xóa tag_shadow trên cloud và ghi tombstone deleted_at = T1 (>= T1).
  backend.seedRow('tags', {
    user_id: 'user-1',
    id: 'tag_shadow',
    name: 'Cafe',
    name_key: 'cafe',
    created_at: t1,
    updated_at: t1,
    deleted_at: null,
  });

  const originalFrom = backend.from.bind(backend);
  let racedDelete = false;
  const racingSupabase: SyncSupabaseClient = {
    rpc: backend.rpc.bind(backend),
    from(table: string) {
      if (table === 'sync_tombstones' && !racedDelete) {
        racedDelete = true;
        backend.tables.set(
          'tags',
          (backend.tables.get('tags') ?? []).filter((r) => r.id !== 'tag_shadow'),
        );
        backend.seedRow('sync_tombstones', {
          user_id: 'user-1',
          table_name: 'tags',
          row_id: 'tag_shadow',
          deleted_at: t1,
        });
      }
      return originalFrom(table);
    },
  };

  const sync = createSyncService({ db, supabase: racingSupabase, getSession: async () => ({ userId: 'user-1' }), clock });
  const res = await sync.syncNow();
  assert.equal(res.ok, true);

  // tag_shadow bị bỏ qua hoàn toàn; tag_local giữ nguyên tên 'Cafe' không bị gắn hậu tố
  const localTags = await db.getAllAsync<{ id: string; name: string; dirty: number }>('SELECT id, name, dirty FROM tags');
  assert.deepEqual(localTags.map((t) => ({ ...t })), [{ id: 'tag_local', name: 'Cafe', dirty: 0 }]);
  assert.equal(backend.getRows('tags').length, 1);
  assert.equal(backend.getRows('tags')[0].id, 'tag_local');
});

test('SYNC-21: sync đang chạy (in-flight) hủy sạch sẽ không ghi SQLite hay cursor nếu phiên chuyển sang null hoặc user khác', async () => {
  const clock = createStepClock('2027-01-01T10:00:00.000Z');
  for (const nextSession of [null, { userId: 'user-2' }] as (SyncSession | null)[]) {
    const backend = new FakeSupabaseBackend();
    const db = await openMigratedMemoryDb();
    const t0 = clock.now();

    await db.runAsync(
      "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      ['w_local_dirty', 'Ví cục bộ', 'ví cục bộ', 'cash', 100_000, '#2E7D32', 1, t0, t0, 'user-1', 1],
    );
    await db.runAsync(
      "INSERT INTO tags (id, name, name_key, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?)",
      ['tag_keep', 'Giữ nguyên', 'giữ nguyên', t0, t0, 'user-1', 0],
    );

    backend.seedRow('wallets', {
      user_id: 'user-1',
      id: 'w_remote_u1',
      name: 'Ví cloud user-1',
      name_key: 'ví cloud user-1',
      type: 'bank',
      initial_balance: 500_000,
      color: '#1976D2',
      sort_order: 2,
      archived_at: null,
      created_at: t0,
      updated_at: t0,
    });
    backend.seedRow('sync_tombstones', {
      user_id: 'user-1',
      table_name: 'tags',
      row_id: 'tag_keep',
      deleted_at: clock.advanceMs(1000),
    });

    let activeSession: SyncSession | null = { userId: 'user-1' };
    const originalFrom = backend.from.bind(backend);
    let flipped = false;
    const racingSupabase: SyncSupabaseClient = {
      rpc: backend.rpc.bind(backend),
      from(table: string) {
        if (table === 'sync_tombstones' && !flipped) {
          flipped = true;
          activeSession = nextSession;
        }
        return originalFrom(table);
      },
    };

    const sync = createSyncService({
      db,
      supabase: racingSupabase,
      getSession: async () => activeSession,
      clock,
    });

    const res = await sync.syncNow();
    assert.deepEqual(res, { ok: false, reason: 'unauthenticated' });

    assert.equal(await db.getFirstAsync('SELECT id FROM wallets WHERE id = ?', ['w_remote_u1']), null);
    assert.ok(await db.getFirstAsync('SELECT id FROM tags WHERE id = ?', ['tag_keep']));
    assert.equal(backend.getRows('wallets').some((w) => w.id === 'w_local_dirty'), false);
    assert.equal(await db.getFirstAsync('SELECT value FROM sync_state WHERE key = ?', [LAST_SERVER_CURSOR_KEY]), null);
    assert.equal(await db.getFirstAsync('SELECT value FROM sync_state WHERE key = ?', [LAST_SYNC_AT_KEY]), null);
  }
});

test('SYNC-22: tự phục hồi lỗi khóa ngoại 23503 khi bản ghi cha cùng user có dirty = 0 nhưng thiếu trên cloud (và chặn cha của user khác)', async () => {
  const clock = createStepClock('2027-01-01T10:00:00.000Z');
  const backend = new FakeSupabaseBackend();
  backend.enforceForeignKeys = true;
  const db = await openMigratedMemoryDb();
  const t0 = clock.now();

  // Toàn bộ cha của user-1 bị đánh dấu dirty = 0 dù chưa có trên cloud (mô phỏng lệch trạng thái)
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['w1', 'Tiền mặt', 'tiền mặt', 'cash', 1_000_000, '#2E7D32', 1, t0, t0, 'user-1', 0],
  );
  await db.runAsync(
    "UPDATE categories SET user_id = ?, dirty = 0 WHERE id = ?",
    ['user-1', 'cat_food'],
  );
  // Các categories mặc định khác không liên quan cứ đánh dấu sạch để chỉ test luồng tự phục hồi 23503
  await db.runAsync("UPDATE categories SET user_id = ?, dirty = 0 WHERE id != ?", ['user-1', 'cat_food']);
  await db.runAsync(
    "INSERT INTO tags (id, name, name_key, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ['tag1', 'Cafe', 'cafe', t0, t0, 'user-1', 0],
  );
  await db.runAsync(
    "INSERT INTO transactions (id, kind, wallet_id, category_id, amount, occurred_on, note, source, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['tx_parent_clean', 'expense', 'w1', 'cat_food', 45_000, '2027-01-01', 'Cà phê sáng', 'manual', t0, t0, 'user-1', 0],
  );

  // Con dirty = 1 trỏ vào các bản ghi cha trên (bao gồm tầng ông bà: transaction_tags -> transactions -> wallets/categories)
  await db.runAsync(
    "INSERT INTO transactions (id, kind, wallet_id, category_id, amount, occurred_on, note, source, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['tx_child_dirty', 'expense', 'w1', 'cat_food', 80_000, '2027-01-01', 'Ăn trưa', 'manual', t0, t0, 'user-1', 1],
  );
  await db.runAsync(
    "INSERT INTO transaction_tags (transaction_id, tag_id, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?)",
    ['tx_parent_clean', 'tag1', t0, 'user-1', 1],
  );

  const sync = createSyncService({
    db,
    supabase: backend,
    getSession: async () => ({ userId: 'user-1' }),
    clock,
  });
  const res = await sync.syncNow();
  assert.equal(res.ok, true);

  assert.ok(backend.getRows('wallets').some((w) => w.id === 'w1' && w.user_id === 'user-1'));
  assert.ok(backend.getRows('categories').some((c) => c.id === 'cat_food' && c.user_id === 'user-1'));
  assert.ok(backend.getRows('tags').some((t) => t.id === 'tag1' && t.user_id === 'user-1'));
  assert.ok(backend.getRows('transactions').some((tx) => tx.id === 'tx_parent_clean' && tx.user_id === 'user-1'));
  assert.ok(backend.getRows('transactions').some((tx) => tx.id === 'tx_child_dirty' && tx.user_id === 'user-1'));
  assert.ok(backend.getRows('transaction_tags').some((tt) => tt.transaction_id === 'tx_parent_clean' && tt.tag_id === 'tag1'));
  assert.equal((await sync.getStatus()).pendingCount, 0);

  // Bảo vệ cách ly: nếu transaction của user-1 trỏ tới wallet thuộc user-other, KHÔNG được đẩy wallet của user-other lên cloud!
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['w_foreign', 'Ví người khác', 'ví người khác', 'cash', 999_000, '#2E7D32', 2, t0, t0, 'user-other', 0],
  );
  await db.runAsync(
    "INSERT INTO transactions (id, kind, wallet_id, category_id, amount, occurred_on, note, source, created_at, updated_at, user_id, dirty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['tx_foreign_fk', 'expense', 'w_foreign', 'cat_food', 10_000, '2027-01-01', null, 'manual', t0, t0, 'user-1', 1],
  );
  const badRes = await sync.syncNow();
  assert.equal(badRes.ok, false);
  if (!badRes.ok) assert.equal(badRes.reason, 'error');
  assert.equal(backend.getRows('wallets').some((w) => w.id === 'w_foreign'), false);
});

async function walletDeleteScenario() {
  const clock = // Mốc xóa do trigger lấy giờ thật, nên đồng hồ giả phải ở quá khứ như trên máy thật.
  createStepClock('2026-01-01T10:00:00.000Z');
  const backend = new FakeSupabaseBackend();
  backend.enforceForeignKeys = true;
  const t0 = clock.now();
  const device = async () => {
    const db = await openMigratedMemoryDb();
    const sync = createSyncService({ db, supabase: backend, getSession: async () => ({ userId: 'user-1' }), clock });
    return { db, sync, run: async () => assert.equal((await sync.syncNow()).ok, true) };
  };
  const a = await device();
  const b = await device();
  await a.db.runAsync(
    "INSERT INTO wallets (id, name, name_key, created_at, updated_at, type) VALUES ('w-del', 'Ví nhầm', 'ví nhầm', ?, ?, 'cash')",
    [t0, t0],
  );
  await a.run();
  await b.run();
  const wallet = (db: TestDb) => db.getFirstAsync<{ id: string }>("SELECT id FROM wallets WHERE id = 'w-del'");
  const cloudWallet = () => (backend.tables.get('wallets') ?? []).some((w) => w.id === 'w-del');
  return { clock, a, b, wallet, cloudWallet };
}

const addExpense = (db: TestDb, at: string) =>
  db.runAsync(
    "INSERT INTO transactions (id, kind, amount, wallet_id, category_id, occurred_on, created_at, updated_at) VALUES ('tx-b', 'expense', 5000, 'w-del', 'cat_food', '2026-01-01', ?, ?)",
    [at, at],
  );

test('SYNC-WD-01: xóa ví chưa dùng lan sang cloud và thiết bị khác, không hồi sinh', async () => {
  const { clock, a, b, wallet, cloudWallet } = await walletDeleteScenario();
  clock.advanceMs(60_000);
  await a.db.runAsync("DELETE FROM wallets WHERE id = 'w-del'");
  await a.run();
  assert.equal(cloudWallet(), false);
  await b.run();
  assert.equal(await wallet(b.db), null);
  await a.run();
  assert.equal(await wallet(a.db), null);
});

test('SYNC-WD-02: thiết bị khác đã đẩy giao dịch vào ví thì lệnh xóa bị hủy, ví được giữ', async () => {
  const { clock, a, b, wallet, cloudWallet } = await walletDeleteScenario();
  clock.advanceMs(60_000);
  await addExpense(b.db, clock.now());
  await b.run();
  await a.db.runAsync("DELETE FROM wallets WHERE id = 'w-del'");
  await a.run();
  assert.equal(cloudWallet(), true);
  assert.ok(await wallet(a.db));
  assert.ok(await a.db.getFirstAsync("SELECT 1 AS x FROM transactions WHERE id = 'tx-b'"));
});

test('SYNC-WD-03: giao dịch chưa đẩy trên thiết bị khác giữ lại ví đã bị xóa ở nơi khác', async () => {
  const { clock, a, b, wallet, cloudWallet } = await walletDeleteScenario();
  clock.advanceMs(60_000);
  await addExpense(b.db, clock.now());
  await a.db.runAsync("DELETE FROM wallets WHERE id = 'w-del'");
  await a.run();
  await b.run();
  assert.ok(await wallet(b.db));
  assert.equal(cloudWallet(), true);
  await a.run();
  assert.ok(await wallet(a.db));
});

/** Máy chủ chưa chạy 0007_drafts.sql: đọc bảng drafts trả PGRST205. */
class NoDraftsBackend extends FakeSupabaseBackend {
  override from(table: string) {
    this.failWith =
      table === 'drafts'
        ? { onOp: 'select', error: { code: 'PGRST205', message: "Could not find the table 'public.drafts' in the schema cache" } }
        : null;
    return super.from(table);
  }
}

async function signedInDevice(backend: SyncSupabaseClient, clock: ReturnType<typeof createStepClock>) {
  const db = await openMigratedMemoryDb();
  await seedAllTablesOffline(db, clock.now());
  const auth = createAuthService({ supabase: createFakeAuthClient('user-1'), db, clock });
  assert.equal((await auth.signInWithEmail('user1@example.com', '123456')).ok, true);
  const sync = createSyncService({ db, supabase: backend, getSession: () => auth.getSession(), clock });
  return { db, sync };
}

test('SYNC-DRF-01: máy chủ chưa có bảng drafts thì các bảng khác vẫn đồng bộ, nháp giữ lại để đẩy sau', async () => {
  const clock = createStepClock('2026-11-26T10:00:00.000Z');
  const missing = new NoDraftsBackend();
  const a = await signedInDevice(missing, clock);
  clock.advanceMs(1000);
  const res = await a.sync.syncNow();
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(missing.upsertCalls.some((c) => c.table === 'transactions'), true);
  assert.equal(missing.upsertCalls.some((c) => c.table === 'drafts'), false);
  assert.equal((await a.db.getFirstAsync<{ dirty: number }>("SELECT dirty FROM drafts WHERE id = 'dr1'"))!.dirty, 1);
  assert.equal((await a.sync.getStatus()).pendingCount, 0);

  const ready = new FakeSupabaseBackend();
  const later = createSyncService({ db: a.db, supabase: ready, getSession: async () => ({ userId: 'user-1' }), clock });
  clock.advanceMs(1000);
  assert.equal((await later.syncNow()).ok, true);
  assert.equal(ready.tables.get('drafts')!.length, 1);
});

test('SYNC-DRF-02: đẩy bản nháp không kèm đường dẫn ảnh, kéo về không xóa ảnh trên máy', async () => {
  const clock = createStepClock('2026-11-26T10:00:00.000Z');
  const backend = new FakeSupabaseBackend();
  const a = await signedInDevice(backend, clock);
  clock.advanceMs(1000);
  assert.equal((await a.sync.syncNow()).ok, true);
  const remote = backend.tables.get('drafts')![0];
  assert.equal('image_uri' in remote, false);

  clock.advanceMs(5000);
  backend.serverClock.advanceMs(5000);
  Object.assign(remote, { note: 'sửa ở máy khác', updated_at: clock.now(), server_updated_at: backend.serverClock.now() });
  assert.equal((await a.sync.syncNow()).ok, true);
  const local = await a.db.getFirstAsync<{ note: string; image_uri: string }>(
    "SELECT note, image_uri FROM drafts WHERE id = 'dr1'",
  );
  assert.deepEqual({ ...local }, { note: 'sửa ở máy khác', image_uri: 'file:///anh.jpg' });
});

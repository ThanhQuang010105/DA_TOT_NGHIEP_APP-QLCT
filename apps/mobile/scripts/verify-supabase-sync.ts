import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { systemClock } from '@/infra/clock';
import { createAuthService } from '@/infra/auth';
import { runMigrations } from '@/infra/migrate';
import { MIGRATIONS } from '@/infra/migrations';
import {
  createRealtimeSync,
  REALTIME_SYNC_TABLES,
  type RealtimeChannelLike,
  type RealtimePostgresFilter,
  type RealtimeSupabaseLike,
} from '@/infra/realtimeSync';
import type { SqlDb } from '@/infra/sqlDb';
import { createSupabaseClient, getSupabaseConfig } from '@/infra/supabase';
import { compareTimestamps, createSyncService, LAST_SERVER_CURSOR_KEY, LAST_SYNC_AT_KEY } from '@/infra/sync';
import { composeApp } from '@/config/composition';
import type { Clock, IdGenerator, IsoDate, IsoTimestamp, Result } from '@/core/types';

type Param = null | number | bigint | string;

interface MemoryDb extends SqlDb {
  raw: DatabaseSync;
}

async function openMigratedMemoryDb(): Promise<MemoryDb> {
  const raw = new DatabaseSync(':memory:');
  raw.exec('PRAGMA foreign_keys = ON;');
  const db: MemoryDb = {
    raw,
    async execAsync(sql) {
      raw.exec(sql);
    },
    async getFirstAsync<T>(sql: string, params: unknown[] = []) {
      return (raw.prepare(sql).get(...(params as Param[])) as T | undefined) ?? null;
    },
    async getAllAsync<T>(sql: string, params: unknown[] = []) {
      return raw.prepare(sql).all(...(params as Param[])) as T[];
    },
    async runAsync(sql: string, params: unknown[] = []) {
      const r = raw.prepare(sql).run(...(params as Param[]));
      return { changes: Number(r.changes) };
    },
    async withTransactionAsync(task) {
      raw.exec('BEGIN');
      try {
        await task();
        raw.exec('COMMIT');
      } catch (e) {
        raw.exec('ROLLBACK');
        throw e;
      }
    },
  };
  await runMigrations(db, MIGRATIONS);
  return db;
}

function unwrap<T>(res: Result<T>, label: string): T {
  if (!res.ok) {
    throw new Error(`${label} failed: [${res.error.code}] ${res.error.message}`);
  }
  return res.value;
}

function createSkewedClock(offsetMs: number): Clock {
  return {
    now: () => new Date(Date.now() + offsetMs).toISOString() as IsoTimestamp,
    today: () => new Date(Date.now() + offsetMs + 7 * 3600_000).toISOString().slice(0, 10) as IsoDate,
  };
}

const CLEANUP_TABLES_REVERSE = [
  'sync_tombstones',
  'goal_contributions',
  'goals',
  'budget_alerts',
  'budgets',
  'transaction_tags',
  'tags',
  'transactions',
  'recurring_rules',
  'categories',
  'wallets',
] as const;

async function main(): Promise<void> {
  const config = getSupabaseConfig();
  console.log(`[verify] Target Supabase: ${config.url}`);
  assert.equal(REALTIME_SYNC_TABLES.length, 12);
  assert.ok(REALTIME_SYNC_TABLES.includes('sync_tombstones'));

  // 1. Device A: open migrated in-memory SQLite and create offline data BEFORE login
  const dbA = await openMigratedMemoryDb();
  let idSeq = 0;
  const idsA: IdGenerator = { next: () => `verify_${++idSeq}` };
  const appA = composeApp({ db: dbA, clock: systemClock, ids: idsA });

  const ts = Date.now();
  const walletId = `w_verify_${ts}`;
  const budgetId = `b_verify_${ts}`;
  const txId = `tx_verify_${ts}`;
  const tagId = `tag_verify_${ts}`;
  const rtTagId = `tag_rt_${ts}`;
  const today = systemClock.today();

  const wallet = unwrap(
    await appA.wallets.create({
      id: walletId,
      name: 'Ví Kiểm Định Live',
      type: 'cash',
      initialBalance: 1_500_000,
      color: '#2E7D32',
    }),
    'Device A create wallet',
  );
  const budget = unwrap(
    await appA.budgets.create({
      id: budgetId,
      categoryId: 'cat_food',
      period: 'month',
      limitAmount: 3_000_000,
    }),
    'Device A create budget',
  );
  const tx = unwrap(
    await appA.transactions.create({
      id: txId,
      kind: 'expense',
      amount: 125_000,
      categoryId: 'cat_food',
      walletId: wallet.id,
      occurredOn: today,
      note: 'Kiểm thử đồng bộ Supabase',
      tagNames: [],
    }),
    'Device A create transaction',
  );
  await dbA.runAsync(
    'INSERT INTO tags (id, name, name_key, created_at, updated_at, dirty) VALUES (?, ?, ?, ?, ?, 1)',
    [tagId, `tag_${ts}`, `tag_${ts}`, systemClock.now(), systemClock.now()],
  );
  await dbA.runAsync(
    'INSERT INTO tags (id, name, name_key, created_at, updated_at, dirty) VALUES (?, ?, ?, ?, ?, 1)',
    [rtTagId, `tag_rt_${ts}`, `tag_rt_${ts}`, systemClock.now(), systemClock.now()],
  );
  assert.equal(budget.budget.id, budgetId);
  assert.equal(tx.id, txId);
  console.log(`[verify] Device A offline data created: wallet=${wallet.id}, budget=${budgetId}, tx=${tx.id}, tag=${tagId}`);

  const preWalletRow = await dbA.getFirstAsync<{ user_id: string | null; dirty: number }>(
    'SELECT user_id, dirty FROM wallets WHERE id = ?',
    [wallet.id],
  );
  assert.equal(preWalletRow?.user_id, null);
  assert.equal(preWalletRow?.dirty, 1);

  // 2. Sign up (or sign in if env credentials supplied)
  const supabaseA = createSupabaseClient(dbA, { autoRefreshToken: false, clock: systemClock });
  const authA = createAuthService({ supabase: supabaseA, db: dbA, clock: systemClock });
  const syncA = createSyncService({
    db: dbA,
    supabase: supabaseA,
    getSession: () => authA.getSession(),
    clock: systemClock,
  });

  const email =
    process.env.VERIFY_TEST_EMAIL?.trim() ||
    `verify.sync.${ts}.${Math.floor(Math.random() * 10000)}@gmail.com`;
  const password = process.env.VERIFY_TEST_PASSWORD?.trim() || 'VerifySync#2026!';

  let sessionA;
  if (process.env.VERIFY_TEST_EMAIL) {
    sessionA = unwrap(await authA.signInWithEmail(email, password), 'Device A signInWithEmail');
  } else {
    const signUpRes = await authA.signUpWithEmail(email, password);
    if (!signUpRes.ok) {
      throw new Error(`Device A signUpWithEmail failed: [${signUpRes.error.code}] ${signUpRes.error.message}`);
    }
    sessionA = signUpRes.value;
  }
  console.log(`[verify] Device A authenticated as ${email} (userId=${sessionA.userId})`);

  let dbB: MemoryDb | null = null;
  let supabaseB: ReturnType<typeof createSupabaseClient> | null = null;
  let userBId: string | null = null;
  let userBEmail: string | null = null;
  let cleanupAttempted = false;
  const deleteUserRemoteTables = async (
    client: ReturnType<typeof createSupabaseClient>,
    targetUserId: string,
    label: string,
  ) => {
    for (const table of CLEANUP_TABLES_REVERSE) {
      const { error } = await client.from(table).delete().eq('user_id', targetUserId);
      if (error) {
        console.warn(`[verify] Cleanup warning (${label}) on ${table}: ${error.message}`);
      }
    }
  };
  const cleanupRemote = async () => {
    if (cleanupAttempted) return;
    cleanupAttempted = true;
    if (userBId && userBEmail) {
      const cur = await supabaseA.auth.getSession();
      if (cur.data.session?.user?.id !== userBId) {
        await supabaseA.auth.signInWithPassword({ email: userBEmail, password }).catch(() => {});
      }
      await deleteUserRemoteTables(supabaseA, userBId, 'User B');
    }
    const curAfterB = await supabaseA.auth.getSession();
    if (curAfterB.data.session?.user?.id !== sessionA.userId) {
      await supabaseA.auth.signInWithPassword({ email, password }).catch(() => {});
    }
    await supabaseA.storage
      .from('receipts')
      .remove([`${sessionA.userId}/${txId}.jpg`])
      .catch(() => {});
    await deleteUserRemoteTables(supabaseA, sessionA.userId, 'User A');
  };

  try {
    await authA.claimLocalDataForUser(sessionA.userId);

    // 2b. Verify get_server_sync_cursor RPC directly
    const rpcRes = await supabaseA.rpc('get_server_sync_cursor');
    assert.equal(rpcRes.error, null, `get_server_sync_cursor RPC failed: ${rpcRes.error?.message}`);
    assert.equal(typeof rpcRes.data, 'string');
    console.log(`[verify] get_server_sync_cursor RPC OK: ${rpcRes.data}`);

    // 3. Push Device A data to remote Supabase
    const syncResA = await syncA.syncNow();
    if (!syncResA.ok) {
      throw new Error(`Device A syncNow failed: reason=${syncResA.reason}, error=${syncResA.error}`);
    }
    console.log(`[verify] Device A syncNow OK: pushed=${syncResA.pushed}, pulled=${syncResA.pulled}`);
    assert.ok(syncResA.pushed >= 5, `Expected pushed >= 5, got ${syncResA.pushed}`);

    const cursorA1 = await dbA.getFirstAsync<{ value: string }>(
      'SELECT value FROM sync_state WHERE key = ?',
      [LAST_SERVER_CURSOR_KEY],
    );
    assert.ok(cursorA1?.value, 'Device A must store last_server_cursor');

    const [remoteWallet, remoteTx, remoteBudget] = await Promise.all([
      supabaseA.from('wallets').select('*').eq('user_id', sessionA.userId).eq('id', walletId).single(),
      supabaseA.from('transactions').select('*').eq('user_id', sessionA.userId).eq('id', txId).single(),
      supabaseA.from('budgets').select('*').eq('user_id', sessionA.userId).eq('id', budgetId).single(),
    ]);
    if (remoteWallet.error) throw new Error(`Remote wallet query failed: ${remoteWallet.error.message}`);
    if (remoteTx.error) throw new Error(`Remote tx query failed: ${remoteTx.error.message}`);
    if (remoteBudget.error) throw new Error(`Remote budget query failed: ${remoteBudget.error.message}`);

    assert.equal(remoteWallet.data.name, 'Ví Kiểm Định Live');
    assert.equal(Number(remoteWallet.data.initial_balance), 1_500_000);
    assert.equal(Number(remoteTx.data.amount), 125_000);
    assert.equal(remoteTx.data.note, 'Kiểm thử đồng bộ Supabase');
    assert.equal(Number(remoteBudget.data.limit_amount), 3_000_000);
    console.log('[verify] Remote PostgreSQL rows verified: wallet, transaction, budget match 100%');

    // 3b. Verify server-side BEFORE UPDATE LWW trigger blocks stale overwrites
    const stalePayload = {
      ...remoteWallet.data,
      name: 'Stale Overwrite Must Be Ignored',
      updated_at: '2020-01-01T00:00:00.000Z',
    };
    const staleRes = await supabaseA.from('wallets').upsert(stalePayload, { onConflict: 'user_id,id' });
    assert.equal(staleRes.error, null, `Stale upsert should not error: ${staleRes.error?.message}`);
    const afterStaleWallet = await supabaseA
      .from('wallets')
      .select('name, updated_at')
      .eq('user_id', sessionA.userId)
      .eq('id', walletId)
      .single();
    assert.equal(afterStaleWallet.error, null);
    assert.equal(afterStaleWallet.data.name, 'Ví Kiểm Định Live', 'LWW trigger must preserve newer remote row');
    assert.equal(afterStaleWallet.data.updated_at, remoteWallet.data.updated_at);
    console.log('[verify] Remote BEFORE UPDATE LWW trigger verified: stale overwrite ignored');

    // 4. Device B: fresh empty migrated SQLite DB -> sign in -> create conflicting offline wallet & newer budget -> syncNow
    dbB = await openMigratedMemoryDb();
    let idSeqB = 0;
    const idsB: IdGenerator = { next: () => `verifyB_${++idSeqB}` };
    const appB = composeApp({ db: dbB, clock: systemClock, ids: idsB });

    const preDeviceBWallet = await dbB.getFirstAsync<{ id: string }>(
      'SELECT id FROM wallets WHERE id = ?',
      [walletId],
    );
    assert.equal(preDeviceBWallet, null, 'Device B must not have Device A wallet before sync');

    const conflictWalletId = `w_conflict_${ts}`;
    const conflictBudgetId = `b_conflict_${ts}`;
    unwrap(
      await appB.wallets.create({
        id: conflictWalletId,
        name: 'Ví Kiểm Định Live',
        type: 'bank',
        initialBalance: 250_000,
        color: '#1976D2',
      }),
      'Device B create conflicting wallet',
    );
    unwrap(
      await appB.budgets.create({
        id: conflictBudgetId,
        categoryId: 'cat_food',
        period: 'month',
        limitAmount: 4_500_000,
      }),
      'Device B create conflicting newer budget',
    );
    const newerBudgetTs = '2099-01-01T00:00:00.000Z';
    await dbB.runAsync('UPDATE budgets SET updated_at = ?, dirty = 1 WHERE id = ?', [newerBudgetTs, conflictBudgetId]);

    const clientB = createSupabaseClient(dbB, { autoRefreshToken: false, clock: systemClock });
    supabaseB = clientB;
    const authB = createAuthService({ supabase: clientB, db: dbB, clock: systemClock });
    const syncB = createSyncService({
      db: dbB,
      supabase: clientB,
      getSession: () => authB.getSession(),
      clock: systemClock,
    });

    const sessionB = unwrap(await authB.signInWithEmail(email, password), 'Device B signInWithEmail');
    assert.equal(sessionB.userId, sessionA.userId);

    const syncResB = await syncB.syncNow();
    if (!syncResB.ok) {
      throw new Error(`Device B syncNow failed: reason=${syncResB.reason}, error=${syncResB.error}`);
    }
    console.log(`[verify] Device B syncNow OK (with conflicts): pushed=${syncResB.pushed}, pulled=${syncResB.pulled}`);

    const [localBWallet, localBTx, localBBudget, localBTag, localBWalletsAll] = await Promise.all([
      dbB.getFirstAsync<{ id: string; name: string; initial_balance: number; user_id: string }>(
        'SELECT id, name, initial_balance, user_id FROM wallets WHERE id = ?',
        [walletId],
      ),
      dbB.getFirstAsync<{ id: string; amount: number; note: string; wallet_id: string; category_id: string }>(
        'SELECT id, amount, note, wallet_id, category_id FROM transactions WHERE id = ?',
        [txId],
      ),
      dbB.getFirstAsync<{ id: string; category_id: string; period: string; limit_amount: number }>(
        'SELECT id, category_id, period, limit_amount FROM budgets WHERE id = ?',
        [conflictBudgetId],
      ),
      dbB.getFirstAsync<{ id: string }>('SELECT id FROM tags WHERE id = ?', [tagId]),
      dbB.getAllAsync<{ id: string; name: string }>('SELECT id, name FROM wallets ORDER BY id'),
    ]);

    assert.ok(localBWallet, 'Device B missing Device A wallet');
    assert.equal(localBWallet.name, 'Ví Kiểm Định Live');
    assert.equal(localBWallet.initial_balance, 1_500_000);
    assert.equal(localBWallet.user_id, sessionA.userId);
    assert.equal(localBWalletsAll.length, 2, 'Device B must keep both Device A wallet and disambiguated local wallet');

    assert.ok(localBTx, 'Device B missing transaction');
    assert.equal(localBTx.amount, 125_000);
    assert.equal(localBTx.note, 'Kiểm thử đồng bộ Supabase');
    assert.equal(localBTx.wallet_id, walletId);
    assert.equal(localBTx.category_id, 'cat_food');

    assert.ok(localBBudget, 'Device B newer conflicting budget must survive');
    assert.equal(localBBudget.limit_amount, 4_500_000);
    assert.ok(localBTag, 'Device B missing synced tag');

    // Device A pulls resolved conflicts cleanly
    const syncResA2 = await syncA.syncNow();
    if (!syncResA2.ok) {
      throw new Error(`Device A post-conflict syncNow failed: ${syncResA2.error}`);
    }
    const [deviceAWallets, deviceABudgets] = await Promise.all([
      dbA.getAllAsync<{ id: string }>('SELECT id FROM wallets'),
      dbA.getAllAsync<{ id: string; limit_amount: number }>('SELECT id, limit_amount FROM budgets'),
    ]);
    assert.equal(deviceAWallets.length, 2, 'Device A must pull disambiguated wallet from Device B');
    assert.equal(deviceABudgets.length, 1);
    assert.equal(deviceABudgets[0].id, conflictBudgetId);
    assert.equal(deviceABudgets[0].limit_amount, 4_500_000);
    console.log('[verify] Multi-device unique conflict resolution verified across Device A <-> Supabase <-> Device B');

    // 4b. Hard-delete propagation via public.sync_tombstones (Device A deletes tag + budget -> Device B removes both)
    const delBudgetId = `b_del_${ts}`;
    unwrap(
      await appA.budgets.create({
        id: delBudgetId,
        categoryId: 'cat_transport',
        period: 'month',
        limitAmount: 1_200_000,
      }),
      'Device A create budget for hard-delete test',
    );
    assert.equal((await syncA.syncNow()).ok, true, 'Device A push delBudgetId must succeed');
    assert.equal((await syncB.syncNow()).ok, true, 'Device B pull delBudgetId must succeed');
    assert.ok(
      await dbB.getFirstAsync<{ id: string }>('SELECT id FROM budgets WHERE id = ?', [delBudgetId]),
      'Device B must have delBudgetId before delete test',
    );

    await new Promise((r) => setTimeout(r, 50));
    await dbA.runAsync('DELETE FROM tags WHERE id = ?', [tagId]);
    await dbA.runAsync('DELETE FROM budgets WHERE id = ?', [delBudgetId]);
    await dbA.runAsync('DELETE FROM budgets WHERE id = ?', [conflictBudgetId]);
    await dbA.runAsync('UPDATE sync_tombstones SET deleted_at = ? WHERE row_id = ?', [
      '2099-01-02T00:00:00.000Z',
      conflictBudgetId,
    ]);
    const syncResA3 = await syncA.syncNow();
    assert.equal(syncResA3.ok, true, 'Device A tombstone push syncNow must succeed');

    const cloudTombs = await supabaseA
      .from('sync_tombstones')
      .select('table_name, row_id')
      .eq('user_id', sessionA.userId);
    assert.equal(cloudTombs.error, null);
    assert.ok(
      (cloudTombs.data ?? []).some((t) => t.table_name === 'tags' && t.row_id === tagId),
      'Cloud sync_tombstones must contain deleted tag',
    );
    assert.ok(
      (cloudTombs.data ?? []).some((t) => t.table_name === 'budgets' && t.row_id === delBudgetId),
      'Cloud sync_tombstones must contain deleted budget',
    );

    const syncResB2 = await syncB.syncNow();
    assert.equal(syncResB2.ok, true, 'Device B tombstone pull syncNow must succeed');
    assert.ok(syncResB2.ok && syncResB2.pulled >= 3, `Expected Device B pulled >= 3 deletions, got ${syncResB2.ok ? syncResB2.pulled : 0}`);
    const [bTagAfterDel, bDelBudgetAfterDel, bConflictBudgetAfterDel, bTombsAfterDel] = await Promise.all([
      dbB.getFirstAsync<{ id: string }>('SELECT id FROM tags WHERE id = ?', [tagId]),
      dbB.getFirstAsync<{ id: string }>('SELECT id FROM budgets WHERE id = ?', [delBudgetId]),
      dbB.getFirstAsync<{ id: string }>('SELECT id FROM budgets WHERE id = ?', [conflictBudgetId]),
      dbB.getAllAsync<{ row_id: string }>('SELECT row_id FROM sync_tombstones'),
    ]);
    assert.equal(bTagAfterDel, null, 'Device B must hard-delete tag from cloud tombstone');
    assert.equal(bDelBudgetAfterDel, null, 'Device B must hard-delete budget from cloud tombstone');
    assert.equal(bConflictBudgetAfterDel, null, 'Device B must hard-delete conflict budget from cloud tombstone');
    assert.equal(bTombsAfterDel.length, 0, 'Device B must not leave stale local tombstones');
    console.log('[verify] Cloud sync_tombstones hard-delete propagation verified across Device A -> Supabase -> Device B');

    // 4b-ii. Live SYNC-19 regression check: delete tag then recreate same name_key before Device B pulls
    const reTag1Id = `tag_re1_${ts}`;
    const reTag2Id = `tag_re2_${ts}`;
    const reTagName = `re_${ts}`;
    const reTs0 = new Date(Date.now()).toISOString();
    await dbA.runAsync(
      'INSERT INTO tags (id, name, name_key, created_at, updated_at, dirty) VALUES (?, ?, ?, ?, ?, 1)',
      [reTag1Id, reTagName, reTagName, reTs0, reTs0],
    );
    assert.equal((await syncA.syncNow()).ok, true, 'Device A push reTag1Id must succeed');
    assert.equal((await syncB.syncNow()).ok, true, 'Device B pull reTag1Id must succeed');
    assert.ok(await dbB.getFirstAsync<{ id: string }>('SELECT id FROM tags WHERE id = ?', [reTag1Id]));

    await new Promise((r) => setTimeout(r, 50));
    await dbA.runAsync('DELETE FROM tags WHERE id = ?', [reTag1Id]);
    assert.equal((await syncA.syncNow()).ok, true, 'Device A push reTag1Id tombstone must succeed');

    await new Promise((r) => setTimeout(r, 50));
    const reTs2 = new Date(Date.now()).toISOString();
    await dbA.runAsync(
      'INSERT INTO tags (id, name, name_key, created_at, updated_at, dirty) VALUES (?, ?, ?, ?, ?, 1)',
      [reTag2Id, reTagName, reTagName, reTs2, reTs2],
    );
    assert.equal((await syncA.syncNow()).ok, true, 'Device A push recreated reTag2Id must succeed');

    const syncResBRe = await syncB.syncNow();
    assert.equal(syncResBRe.ok, true, 'Device B pull tombstone + recreated tag must succeed');
    if (syncResBRe.ok) {
      assert.equal(syncResBRe.pushed, 0, 'Device B must NOT resurrect deleted tag on conflict');
    }
    const [bReTag1, bReTag2, cloudReTags] = await Promise.all([
      dbB.getFirstAsync<{ id: string }>('SELECT id FROM tags WHERE id = ?', [reTag1Id]),
      dbB.getFirstAsync<{ id: string; name: string }>('SELECT id, name FROM tags WHERE id = ?', [reTag2Id]),
      supabaseA.from('tags').select('id, name').eq('user_id', sessionA.userId).eq('name_key', reTagName),
    ]);
    assert.equal(bReTag1, null, 'Device B must hard-delete reTag1Id');
    assert.equal(bReTag2?.name, reTagName, 'Device B must have recreated reTag2Id');
    assert.equal(cloudReTags.error, null);
    assert.equal(cloudReTags.data?.length, 1);
    assert.equal(cloudReTags.data?.[0]?.id, reTag2Id);
    console.log('[verify] Live SYNC-19 (tag delete + recreate same name_key without zombie) verified');

    // 4c. Clock-skew test: Device A clock +2 hours fast must still keep monotonic server cursor & pull Device B's edit
    const skewedClock = createSkewedClock(2 * 3600_000);
    const syncASkewed = createSyncService({
      db: dbA,
      supabase: supabaseA,
      getSession: () => authA.getSession(),
      clock: skewedClock,
    });
    const skewedSync1 = await syncASkewed.syncNow();
    assert.equal(skewedSync1.ok, true);
    const [skewedCursorRow, skewedLastSyncRow] = await Promise.all([
      dbA.getFirstAsync<{ value: string }>('SELECT value FROM sync_state WHERE key = ?', [LAST_SERVER_CURSOR_KEY]),
      dbA.getFirstAsync<{ value: string }>('SELECT value FROM sync_state WHERE key = ?', [LAST_SYNC_AT_KEY]),
    ]);
    assert.ok(skewedCursorRow?.value);
    assert.ok(skewedLastSyncRow?.value);
    const maxAllowedServerCursor = new Date(Date.now() + 5 * 60_000).toISOString();
    assert.ok(
      compareTimestamps(skewedLastSyncRow.value, maxAllowedServerCursor) > 0,
      `last_sync_at (${skewedLastSyncRow.value}) expected to reflect +2h skewed device clock`,
    );
    assert.ok(
      compareTimestamps(skewedCursorRow.value, maxAllowedServerCursor) < 0,
      `last_server_cursor (${skewedCursorRow.value}) must NOT jump +2h ahead with skewed device clock`,
    );

    // Wait >1s so server_updated_at advances past overlapped cursor, then Device B updates wallet
    await new Promise((r) => setTimeout(r, 1200));
    const deviceBEditTs = new Date(Date.now() + 5000).toISOString();
    assert.ok(
      compareTimestamps(deviceBEditTs, skewedLastSyncRow.value) < 0,
      'Device B edit timestamp must be earlier than skewed Device A last_sync_at',
    );
    await dbB.runAsync(
      "UPDATE wallets SET name = 'Ví Đồng Bộ Lệch Giờ', updated_at = ?, dirty = 1 WHERE id = ?",
      [deviceBEditTs, walletId],
    );
    const syncResB3 = await syncB.syncNow();
    assert.equal(syncResB3.ok, true);

    const skewedSync2 = await syncASkewed.syncNow();
    assert.equal(skewedSync2.ok, true);
    assert.ok(skewedSync2.ok && skewedSync2.pulled >= 1, 'Skewed Device A must pull Device B edit');
    const [deviceAWalletAfterSkew, cursorAfterSkew2] = await Promise.all([
      dbA.getFirstAsync<{ name: string }>('SELECT name FROM wallets WHERE id = ?', [walletId]),
      dbA.getFirstAsync<{ value: string }>('SELECT value FROM sync_state WHERE key = ?', [LAST_SERVER_CURSOR_KEY]),
    ]);
    assert.equal(deviceAWalletAfterSkew?.name, 'Ví Đồng Bộ Lệch Giờ');
    assert.ok(cursorAfterSkew2?.value);
    assert.ok(
      compareTimestamps(cursorAfterSkew2.value, cursorA1.value) > 0,
      `last_server_cursor must progress forward (${cursorA1.value} -> ${cursorAfterSkew2.value})`,
    );
    console.log(
      `[verify] Clock-skew (+2h) & last_server_cursor progression verified (${cursorA1.value} -> ${cursorAfterSkew2.value})`,
    );

    // 4d. Verify live Supabase Realtime subscription across all 12 REALTIME_SYNC_TABLES (including sync_tombstones!)
    const subscribedTables: string[] = [];
    const receivedRealtimeTables = new Set<string>();
    let sawSubscribed = false;
    let lastRealtimeStatus = 'NONE';
    let realtimeTriggered = false;
    let onRemoteChangeFired = false;

    const channelMap = new WeakMap<RealtimeChannelLike, ReturnType<typeof clientB.channel>>();
    const spiedRealtimeSupabase: RealtimeSupabaseLike = {
      channel(name: string): RealtimeChannelLike {
        const realChannel = clientB.channel(name);
        const wrappedChannel: RealtimeChannelLike = {
          on(event, filter: RealtimePostgresFilter, callback) {
            subscribedTables.push(filter.table);
            realChannel.on(event, filter, (payload) => {
              receivedRealtimeTables.add(filter.table);
              callback(payload);
            });
            return wrappedChannel;
          },
          subscribe(cb) {
            realChannel.subscribe((status, err) => cb?.(status, err));
            return wrappedChannel;
          },
          unsubscribe() {
            return realChannel.unsubscribe();
          },
        };
        channelMap.set(wrappedChannel, realChannel);
        return wrappedChannel;
      },
      removeChannel(ch) {
        const realChannel = channelMap.get(ch);
        return realChannel ? clientB.removeChannel(realChannel) : ch.unsubscribe();
      },
    };

    const rtDone = new Promise<void>((resolve, reject) => {
      let settled = false;
      const finishOk = (rt: ReturnType<typeof createRealtimeSync>) => {
        if (settled) return;
        if (onRemoteChangeFired && receivedRealtimeTables.has('sync_tombstones')) {
          settled = true;
          clearTimeout(timeout);
          rt.stop();
          resolve();
        }
      };

      const timeout = setTimeout(() => {
        if (settled) return;
        settled = true;
        reject(
          new Error(
            `Realtime sync_tombstones event not received within 10000ms (status=${lastRealtimeStatus}, tables=${[...receivedRealtimeTables].join(',')})`,
          ),
        );
      }, 10000);

      const rt = createRealtimeSync({
        supabase: spiedRealtimeSupabase,
        debounceMs: 150,
        onStatusChange: (status) => {
          lastRealtimeStatus = status;
          if (status === 'SUBSCRIBED') {
            sawSubscribed = true;
            if (!realtimeTriggered) {
              realtimeTriggered = true;
              setTimeout(() => {
                void (async () => {
                  await dbA.runAsync('DELETE FROM tags WHERE id = ?', [rtTagId]);
                  const pushRt = await syncA.syncNow();
                  if (!pushRt.ok && !settled) {
                    settled = true;
                    clearTimeout(timeout);
                    rt.stop();
                    reject(new Error(`Realtime trigger syncNow failed: ${pushRt.error}`));
                  }
                })();
              }, 500);
            }
          }
        },
      });
      rt.start(sessionA.userId, () => {
        onRemoteChangeFired = true;
        finishOk(rt);
      });
    });
    await rtDone;
    assert.equal(sawSubscribed, true, 'Realtime channel must reach SUBSCRIBED');
    // Bảng tùy chọn nghe ở kênh riêng nên chỉ so tập bảng, không so thứ tự.
    assert.deepEqual([...subscribedTables].sort(), [...REALTIME_SYNC_TABLES].sort());
    assert.equal(onRemoteChangeFired, true);
    assert.ok(
      receivedRealtimeTables.has('sync_tombstones'),
      `Expected live event on sync_tombstones, received: ${[...receivedRealtimeTables].join(',')}`,
    );
    const rtSyncB = await syncB.syncNow();
    assert.equal(rtSyncB.ok, true);
    assert.equal(await dbB.getFirstAsync('SELECT id FROM tags WHERE id = ?', [rtTagId]), null);
    assert.equal((await dbB.getAllAsync('SELECT * FROM sync_tombstones')).length, 0);
    await supabaseB.realtime.disconnect();
    console.log(
      `[verify] Live Supabase Realtime 12-table verified (SUBSCRIBED, events=[${[...receivedRealtimeTables].join(',')}])`,
    );

    // 4d-bis. Live Supabase Storage bucket `receipts` (0004_receipt_storage.sql): upload + signed URL + cross-account RLS
    const receiptPathA = `${sessionA.userId}/${txId}.jpg`;
    const tinyJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
    const uploadA = await supabaseA.storage
      .from('receipts')
      .upload(receiptPathA, tinyJpeg, { contentType: 'image/jpeg', upsert: true });
    if (uploadA.error) {
      throw new Error(`Storage upload to receipts failed: ${uploadA.error.message}`);
    }
    const signedA = await supabaseA.storage.from('receipts').createSignedUrl(receiptPathA, 60);
    if (signedA.error || !signedA.data?.signedUrl) {
      throw new Error(`Storage createSignedUrl failed: ${signedA.error?.message ?? 'empty signedUrl'}`);
    }
    const fetchSignedA = await fetch(signedA.data.signedUrl);
    assert.equal(fetchSignedA.status, 200, `Owner signedUrl fetch expected 200, got ${fetchSignedA.status}`);
    console.log(`[verify] Live Storage bucket 'receipts' owner upload + signed URL verified (${receiptPathA})`);

    // 4e. Sequential 2-account isolation & 0-FK sync on the SAME SQLite DB (User A -> signOut without clear -> signIn User B)
    userBEmail = `verify.sync.b.${ts}.${Math.floor(Math.random() * 10000)}@gmail.com`;
    const regDbB = await openMigratedMemoryDb();
    const regSupabaseB = createSupabaseClient(regDbB, { autoRefreshToken: false, clock: systemClock });
    const regAuthB = createAuthService({ supabase: regSupabaseB, db: regDbB, clock: systemClock });
    const regUserB = unwrap(await regAuthB.signUpWithEmail(userBEmail, password), 'Register User B');
    userBId = regUserB.userId;
    assert.notEqual(userBId, sessionA.userId, 'User B must have a distinct Supabase userId');
    await regSupabaseB.realtime.disconnect();
    regDbB.raw.close();

    // Sign out User A WITHOUT clearLocalData to verify ensureLocalAccountIsolation purges User A rows on User B sign-in
    const softSignOutA = await authA.signOut();
    assert.equal(softSignOutA.ok, true, 'User A signOut (without clearLocalData) must succeed');
    assert.ok(
      await dbA.getFirstAsync<{ id: string }>('SELECT id FROM wallets WHERE id = ?', [walletId]),
      'User A local rows remain until User B signs in (precondition)',
    );

    const switchedUserB = unwrap(await authA.signInWithEmail(userBEmail, password), 'Switch to User B on same DB');
    assert.equal(switchedUserB.userId, userBId);

    const [uBWalletsPre, uBTxPre, uBBudgetsPre, uBDefaultCatsPre, uBCursorPre] = await Promise.all([
      dbA.getAllAsync<{ id: string }>('SELECT id FROM wallets'),
      dbA.getAllAsync<{ id: string }>('SELECT id FROM transactions'),
      dbA.getAllAsync<{ id: string }>('SELECT id FROM budgets'),
      dbA.getFirstAsync<{ c: number }>(
        'SELECT COUNT(*) AS c FROM categories WHERE is_default = 1 AND user_id = ? AND dirty = 1',
        [userBId],
      ),
      dbA.getFirstAsync<{ value: string }>('SELECT value FROM sync_state WHERE key = ?', [LAST_SERVER_CURSOR_KEY]),
    ]);
    assert.equal(uBWalletsPre.length, 0, 'User B must see 0 wallets from User A');
    assert.equal(uBTxPre.length, 0, 'User B must see 0 transactions from User A');
    assert.equal(uBBudgetsPre.length, 0, 'User B must see 0 budgets from User A');
    assert.equal(uBDefaultCatsPre?.c, 16, 'User B must have 16 reset & claimed default categories');
    assert.equal(uBCursorPre, null, 'User B must not inherit User A last_server_cursor');

    const walletB2Id = `w_userb_${ts}`;
    const txB2Id = `tx_userb_${ts}`;
    unwrap(
      await appA.wallets.create({
        id: walletB2Id,
        name: 'Ví User B',
        type: 'cash',
        initialBalance: 800_000,
        color: '#2E7D32',
      }),
      'User B create wallet on same DB',
    );
    unwrap(
      await appA.transactions.create({
        id: txB2Id,
        kind: 'expense',
        amount: 65_000,
        categoryId: 'cat_food',
        walletId: walletB2Id,
        occurredOn: today,
        note: 'Giao dịch User B',
        tagNames: [],
      }),
      'User B create transaction on same DB',
    );

    const syncResUserB = await syncA.syncNow();
    if (!syncResUserB.ok) {
      throw new Error(`User B syncNow failed: reason=${syncResUserB.reason}, error=${syncResUserB.error}`);
    }
    assert.ok(syncResUserB.pushed >= 18, `Expected User B pushed >= 18, got ${syncResUserB.pushed}`);

    const [remoteUserBWallet, remoteUserBTx, remoteLeakCheck] = await Promise.all([
      supabaseA.from('wallets').select('id, user_id').eq('user_id', userBId).eq('id', walletB2Id).single(),
      supabaseA.from('transactions').select('id, user_id, wallet_id').eq('user_id', userBId).eq('id', txB2Id).single(),
      supabaseA.from('wallets').select('id').eq('id', walletId),
    ]);
    assert.equal(remoteUserBWallet.error, null);
    assert.equal(remoteUserBTx.error, null);
    assert.equal(remoteUserBTx.data.wallet_id, walletB2Id);
    assert.equal(remoteLeakCheck.error, null);
    assert.equal(remoteLeakCheck.data?.length ?? 0, 0, 'User B must see 0 remote rows from User A');

    // Verify User B is blocked by RLS from reading or writing inside User A's `receipts` folder
    const crossRead = await supabaseA.storage.from('receipts').createSignedUrl(receiptPathA, 60);
    assert.notEqual(crossRead.error, null, 'User B must be blocked by RLS from reading User A receipt');
    const crossWrite = await supabaseA.storage
      .from('receipts')
      .upload(`${sessionA.userId}/blocked.jpg`, tinyJpeg, { contentType: 'image/jpeg', upsert: true });
    assert.notEqual(crossWrite.error, null, 'User B must be blocked by RLS from uploading into User A folder');
    console.log(`[verify] Live Storage bucket 'receipts' cross-account RLS isolation verified (User B blocked)`);

    console.log(`[verify] Sequential 2-account isolation & 0-FK sync verified (userA=${sessionA.userId}, userB=${userBId})`);

    // 5. Clean up remote rows and verify empty across ALL 11 tables for BOTH User B and User A + clean local signOut wipe
    await cleanupRemote();
    await supabaseA.auth.signInWithPassword({ email: userBEmail, password });
    for (const table of CLEANUP_TABLES_REVERSE) {
      const remB: { count: number | null; error: { message: string } | null } = await supabaseA
        .from(table)
        .select('user_id', { count: 'exact', head: true })
        .eq('user_id', userBId);
      if (remB.error) throw new Error(`Post-cleanup check failed (User B) on ${table}: ${remB.error.message}`);
      assert.equal(remB.count ?? 0, 0, `Remote User B ${table} not cleaned up`);
    }
    await supabaseA.auth.signInWithPassword({ email, password });
    for (const table of CLEANUP_TABLES_REVERSE) {
      const rem: { count: number | null; error: { message: string } | null } = await supabaseA
        .from(table)
        .select('user_id', { count: 'exact', head: true })
        .eq('user_id', sessionA.userId);
      if (rem.error) throw new Error(`Post-cleanup check failed (User A) on ${table}: ${rem.error.message}`);
      assert.equal(rem.count ?? 0, 0, `Remote User A ${table} not cleaned up`);
    }
    console.log('[verify] Cleanup OK: 0 remote rows remain across all 11 tables for User A & User B');

    const signOutB = await authB.signOut({ clearLocalData: true });
    assert.equal(signOutB.ok, true, 'Device B signOut({ clearLocalData: true }) must succeed');
    const [bWalletsAfter, bTxAfter, bBudgetsAfter, bCatsAfter, bTombAfter, bCursorAfter] = await Promise.all([
      dbB.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM wallets'),
      dbB.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM transactions'),
      dbB.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM budgets'),
      dbB.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM categories WHERE is_default = 1 AND user_id IS NULL'),
      dbB.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM sync_tombstones'),
      dbB.getFirstAsync<{ value: string }>('SELECT value FROM sync_state WHERE key = ?', [LAST_SERVER_CURSOR_KEY]),
    ]);
    assert.equal(bWalletsAfter?.c, 0);
    assert.equal(bTxAfter?.c, 0);
    assert.equal(bBudgetsAfter?.c, 0);
    assert.equal(bCatsAfter?.c, 16);
    assert.equal(bTombAfter?.c, 0);
    assert.equal(bCursorAfter, null);
    console.log('[verify] Device B signOut({ clearLocalData: true }) wipe verified (0 user rows, 16 default categories, null server cursor)');

    await authA.signOut({ clearLocalData: true });
    await supabaseA.realtime.disconnect();
    dbB.raw.close();
    dbA.raw.close();
    console.log(`[verify] ALL LIVE SUPABASE CHECKS PASSED (testUserId=${sessionA.userId})`);
  } catch (err) {
    await cleanupRemote();
    await authA.signOut({ clearLocalData: true }).catch(() => {});
    if (supabaseB) await supabaseB.realtime.disconnect().catch(() => {});
    await supabaseA.realtime.disconnect().catch(() => {});
    if (dbB) dbB.raw.close();
    dbA.raw.close();
    throw err;
  }
}

main().catch((err) => {
  console.error('[verify] FAILED:', err);
  process.exit(1);
});

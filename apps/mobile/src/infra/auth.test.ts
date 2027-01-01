import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  LOCAL_OWNER_USER_ID_KEY,
  OAUTH_REDIRECT_URL,
  SYNCED_TABLES,
  createAuthService,
  createNoopAuthService,
  parseOAuthCallbackUrl,
  type AuthSession,
  type SupabaseAuthErrorLike,
  type SupabaseClientLike,
  type SupabaseSessionLike,
} from '@/infra/auth';
import { createClock } from '@/infra/clock';
import {
  DEFAULT_SUPABASE_ANON_KEY,
  DEFAULT_SUPABASE_URL,
  createSqliteStorage,
  createSupabaseClient,
  getSupabaseClient,
  getSupabaseConfig,
  resetSupabaseClient,
} from '@/infra/supabase';
import { openMigratedMemoryDb, type TestDb } from '@/test-support/sqlite';

const clock = createClock(() => Date.parse('2026-12-02T03:00:00.000Z'));

type FakeAuthBehavior = {
  signUpResult?: {
    session: SupabaseSessionLike | null;
    user: SupabaseSessionLike['user'] | null;
    error: SupabaseAuthErrorLike | null;
  };
  signInResult?: {
    session: SupabaseSessionLike | null;
    error: SupabaseAuthErrorLike | null;
  };
  oauthResult?: {
    url: string | null;
    error: SupabaseAuthErrorLike | null;
  };
  setSessionResult?: {
    session: SupabaseSessionLike | null;
    error: SupabaseAuthErrorLike | null;
  };
  exchangeCodeResult?: {
    session: SupabaseSessionLike | null;
    error: SupabaseAuthErrorLike | null;
  };
  signOutErrors?: (SupabaseAuthErrorLike | null)[];
};

function makeFakeSupabase(
  storage: ReturnType<typeof createSqliteStorage>,
  behavior: FakeAuthBehavior = {},
) {
  let currentSession: SupabaseSessionLike | null = null;
  const listeners = new Set<(event: string, session: SupabaseSessionLike | null) => void>();
  const calls: { method: string; args: unknown[] }[] = [];

  const emit = (event: string, session: SupabaseSessionLike | null) => {
    for (const cb of [...listeners]) cb(event, session);
  };

  const persist = async (session: SupabaseSessionLike | null) => {
    currentSession = session;
    if (session) {
      await storage.setItem('sb-test-auth-token', JSON.stringify(session));
    } else {
      await storage.removeItem('sb-test-auth-token');
    }
  };

  const client: SupabaseClientLike = {
    auth: {
      async getSession() {
        if (!currentSession) {
          const raw = await storage.getItem('sb-test-auth-token');
          if (raw) currentSession = JSON.parse(raw) as SupabaseSessionLike;
        }
        return { data: { session: currentSession }, error: null };
      },
      onAuthStateChange(callback) {
        const wrapped = callback as unknown as (
          event: string,
          session: SupabaseSessionLike | null,
        ) => void;
        listeners.add(wrapped);
        return {
          data: {
            subscription: {
              unsubscribe() {
                listeners.delete(wrapped);
              },
            },
          },
        };
      },
      async signUp(credentials) {
        calls.push({ method: 'signUp', args: [credentials] });
        if (behavior.signUpResult) {
          const { session, user, error } = behavior.signUpResult;
          if (!error && session) {
            await persist(session);
            emit('SIGNED_IN', session);
          }
          return { data: { user, session }, error };
        }
        const session: SupabaseSessionLike = {
          access_token: 'acc-signup',
          refresh_token: 'ref-signup',
          user: {
            id: 'user-1',
            email: credentials.email,
            app_metadata: { provider: 'email' },
          },
        };
        await persist(session);
        emit('SIGNED_IN', session);
        return { data: { user: session.user, session }, error: null };
      },
      async signInWithPassword(credentials) {
        calls.push({ method: 'signInWithPassword', args: [credentials] });
        if (behavior.signInResult) {
          const { session, error } = behavior.signInResult;
          if (!error && session) {
            await persist(session);
            emit('SIGNED_IN', session);
          }
          return { data: { user: session?.user ?? null, session }, error };
        }
        const session: SupabaseSessionLike = {
          access_token: 'acc-login',
          refresh_token: 'ref-login',
          user: {
            id: 'user-1',
            email: credentials.email,
            app_metadata: { provider: 'email' },
          },
        };
        await persist(session);
        emit('SIGNED_IN', session);
        return { data: { user: session.user, session }, error: null };
      },
      async signInWithOAuth(params) {
        calls.push({ method: 'signInWithOAuth', args: [params] });
        if (behavior.oauthResult) {
          return {
            data: { provider: 'google', url: behavior.oauthResult.url },
            error: behavior.oauthResult.error,
          };
        }
        return {
          data: {
            provider: 'google',
            url: 'https://xotvsoaarzmwenmkrnje.supabase.co/auth/v1/authorize?provider=google',
          },
          error: null,
        };
      },
      async setSession(tokens) {
        calls.push({ method: 'setSession', args: [tokens] });
        if (behavior.setSessionResult) {
          const { session, error } = behavior.setSessionResult;
          if (!error && session) {
            await persist(session);
            emit('SIGNED_IN', session);
          }
          return { data: { user: session?.user ?? null, session }, error };
        }
        const session: SupabaseSessionLike = {
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token,
          user: {
            id: 'google-user-1',
            email: 'google@example.com',
            app_metadata: { provider: 'google' },
          },
        };
        await persist(session);
        emit('SIGNED_IN', session);
        return { data: { user: session.user, session }, error: null };
      },
      async exchangeCodeForSession(code) {
        calls.push({ method: 'exchangeCodeForSession', args: [code] });
        if (behavior.exchangeCodeResult) {
          const { session, error } = behavior.exchangeCodeResult;
          if (!error && session) {
            await persist(session);
            emit('SIGNED_IN', session);
          }
          return { data: { user: session?.user ?? null, session }, error };
        }
        const session: SupabaseSessionLike = {
          access_token: 'acc-pkce',
          refresh_token: 'ref-pkce',
          user: {
            id: 'google-user-2',
            email: 'pkce@example.com',
            app_metadata: { provider: 'google' },
          },
        };
        await persist(session);
        emit('SIGNED_IN', session);
        return { data: { user: session.user, session }, error: null };
      },
      async signOut(options) {
        calls.push({ method: 'signOut', args: [options] });
        const nextErr = behavior.signOutErrors?.shift() ?? null;
        if (nextErr && options?.scope !== 'local') {
          return { error: nextErr };
        }
        await persist(null);
        emit('SIGNED_OUT', null);
        return { error: null };
      },
    },
  };

  return { client, calls, emit };
}

async function seedAllOfflineTables(db: TestDb): Promise<void> {
  const now = '2026-12-02T03:00:00.000Z';
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, dirty) VALUES ('w1', 'Tiền mặt', 'tiền mặt', 'cash', 100000, '#2E7D32', 1, ?, ?, 0)",
    [now, now],
  );
  await db.runAsync(
    "INSERT INTO tags (id, name, name_key, created_at, updated_at, dirty) VALUES ('tag1', 'cố định', 'cố định', ?, ?, 0)",
    [now, now],
  );
  await db.runAsync(
    "INSERT INTO recurring_rules (id, name, kind, wallet_id, category_id, amount, frequency, start_on, mode, next_due_on, created_at, updated_at, dirty) VALUES ('rec1', 'Tiền nhà', 'expense', 'w1', 'cat_housing', 3000000, 'monthly', '2026-12-01', 'remind', '2026-12-01', ?, ?, 0)",
    [now, now],
  );
  await db.runAsync(
    "INSERT INTO transactions (id, kind, wallet_id, category_id, amount, occurred_on, note, source, created_at, updated_at, dirty) VALUES ('tx1', 'expense', 'w1', 'cat_food', 50000, '2026-12-02', 'Phở', 'manual', ?, ?, 0)",
    [now, now],
  );
  await db.runAsync(
    "INSERT INTO transaction_tags (transaction_id, tag_id, updated_at, dirty) VALUES ('tx1', 'tag1', ?, 0)",
    [now],
  );
  await db.runAsync(
    "INSERT INTO budgets (id, category_id, period, limit_amount, created_at, updated_at, dirty) VALUES ('b1', 'cat_food', 'month', 2000000, ?, ?, 0)",
    [now, now],
  );
  await db.runAsync(
    "INSERT INTO budget_alerts (budget_id, period_start, level, notified_at, updated_at, dirty) VALUES ('b1', '2026-12-01', 'warn', ?, ?, 0)",
    [now, now],
  );
  await db.runAsync(
    "INSERT INTO goals (id, name, target_amount, start_on, deadline_on, period, created_at, updated_at, dirty) VALUES ('g1', 'Quỹ dự phòng', 10000000, '2026-12-01', '2027-12-01', 'month', ?, ?, 0)",
    [now, now],
  );
  await db.runAsync(
    "INSERT INTO goal_contributions (id, goal_id, kind, amount, contributed_on, created_at, updated_at, dirty) VALUES ('gc1', 'g1', 'deposit', 500000, '2026-12-02', ?, ?, 0)",
    [now, now],
  );
  await db.runAsync(
    "INSERT INTO drafts (id, transaction_id, status, origin, kind, amount, occurred_on, created_at, updated_at, dirty) VALUES ('dr1', 'tx_dr1', 'pending', 'chat', 'expense', 45000, '2026-12-02', ?, ?, 0)",
    [now, now],
  );
  await db.runAsync(
    "INSERT INTO sync_tombstones (table_name, row_id, user_id, deleted_at) VALUES ('tags', 'tag_deleted', NULL, ?)",
    [now],
  );
}

test('INFRA-SUPA-01: getSupabaseConfig dùng mặc định và cho phép ghi đè từ env', () => {
  const prevUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const prevKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  try {
    delete process.env.EXPO_PUBLIC_SUPABASE_URL;
    delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
    assert.deepEqual(getSupabaseConfig(), {
      url: DEFAULT_SUPABASE_URL,
      anonKey: DEFAULT_SUPABASE_ANON_KEY,
    });

    process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://custom.supabase.co';
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'custom-key';
    assert.deepEqual(getSupabaseConfig(), {
      url: 'https://custom.supabase.co',
      anonKey: 'custom-key',
    });
  } finally {
    if (prevUrl === undefined) delete process.env.EXPO_PUBLIC_SUPABASE_URL;
    else process.env.EXPO_PUBLIC_SUPABASE_URL = prevUrl;
    if (prevKey === undefined) delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
    else process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = prevKey;
  }
});

test('INFRA-SUPA-02: createSqliteStorage lưu/đọc/xóa phiên trong sync_state và tạo được SupabaseClient', async () => {
  const db = await openMigratedMemoryDb();
  const storage = createSqliteStorage(db, clock);

  assert.equal(await storage.getItem('sb-token'), null);
  await storage.setItem('sb-token', '{"access":"v1"}');
  assert.equal(await storage.getItem('sb-token'), '{"access":"v1"}');

  await storage.setItem('sb-token', '{"access":"v2"}');
  assert.equal(await storage.getItem('sb-token'), '{"access":"v2"}');

  const row = await db.getFirstAsync<{ key: string; updated_at: string }>(
    "SELECT key, updated_at FROM sync_state WHERE key = 'auth:sb-token'",
  );
  assert.deepEqual({ ...row }, { key: 'auth:sb-token', updated_at: '2026-12-02T03:00:00.000Z' });

  await storage.removeItem('sb-token');
  assert.equal(await storage.getItem('sb-token'), null);

  // Kiểm tra factory thật tương thích Node test và khớp kiểu SupabaseClientLike
  resetSupabaseClient();
  const c1 = createSupabaseClient(db, { autoRefreshToken: false });
  assert.equal(typeof c1.auth.getSession, 'function');
  const realAuth = createAuthService({ supabase: c1, db, clock });
  assert.equal(await realAuth.getSession(), null);
  const g1 = getSupabaseClient(db, { autoRefreshToken: false });
  const g2 = getSupabaseClient(db, { autoRefreshToken: false });
  assert.equal(g1, g2);

  const db2 = await openMigratedMemoryDb();
  const g3 = getSupabaseClient(db2, { autoRefreshToken: false });
  assert.notEqual(g3, g1);
  resetSupabaseClient();
});

test('INFRA-AUTH-01: kiểm tra đầu vào email/mật khẩu và thông báo lỗi tiếng Việt', async () => {
  const db = await openMigratedMemoryDb();
  const { client } = makeFakeSupabase(createSqliteStorage(db, clock));
  const auth = createAuthService({ supabase: client, db, clock });

  const r1 = await auth.signUpWithEmail('', '123456');
  assert.equal(r1.ok, false);
  if (!r1.ok) assert.equal(r1.error.code, 'AUTH_EMAIL_REQUIRED');

  const r2 = await auth.signUpWithEmail('khong-hop-le', '123456');
  assert.equal(r2.ok, false);
  if (!r2.ok) assert.equal(r2.error.code, 'AUTH_EMAIL_INVALID');

  const r3 = await auth.signUpWithEmail('a@b.com', '');
  assert.equal(r3.ok, false);
  if (!r3.ok) assert.equal(r3.error.code, 'AUTH_PASSWORD_REQUIRED');

  const r4 = await auth.signUpWithEmail('a@b.com', '123');
  assert.equal(r4.ok, false);
  if (!r4.ok) assert.equal(r4.error.code, 'AUTH_PASSWORD_TOO_SHORT');

  const r5 = await auth.signInWithEmail('a@b.com', '');
  assert.equal(r5.ok, false);
  if (!r5.ok) assert.equal(r5.error.code, 'AUTH_PASSWORD_REQUIRED');
});

test('INFRA-AUTH-02: dữ liệu tạo ngoại tuyến được gán user_id và dirty=1 sau khi đăng nhập; claimLocalDataForUser giữ nguyên dòng của user khác', async () => {
  const dbClaim = await openMigratedMemoryDb();
  await seedAllOfflineTables(dbClaim);
  const now = '2026-12-02T03:00:00.000Z';
  await dbClaim.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, user_id, dirty) VALUES ('w_other', 'Ví khác', 'ví khác', 'bank', 0, '#1976D2', 2, ?, ?, 'other-user', 0)",
    [now, now],
  );
  const { client: claimClient } = makeFakeSupabase(createSqliteStorage(dbClaim, clock));
  const claimAuth = createAuthService({ supabase: claimClient, db: dbClaim, clock });
  const claimedCount = await claimAuth.claimLocalDataForUser('user-1');
  assert.ok(claimedCount >= 10);
  const otherWallet = await dbClaim.getFirstAsync<{ user_id: string | null; dirty: number }>(
    "SELECT user_id, dirty FROM wallets WHERE id = 'w_other'",
  );
  assert.deepEqual({ ...otherWallet }, { user_id: 'other-user', dirty: 0 });
  assert.equal(await claimAuth.claimLocalDataForUser('user-1'), 0);

  const db = await openMigratedMemoryDb();
  await seedAllOfflineTables(db);

  const storage = createSqliteStorage(db, clock);
  const { client } = makeFakeSupabase(storage);
  const auth = createAuthService({ supabase: client, db, clock });

  const loginRes = await auth.signInWithEmail('user@example.com', 'secret123');
  assert.equal(loginRes.ok, true);
  if (loginRes.ok) {
    assert.equal(loginRes.value.userId, 'user-1');
    assert.equal(loginRes.value.email, 'user@example.com');
    assert.equal(loginRes.value.provider, 'email');
  }

  for (const table of SYNCED_TABLES) {
    const nullRows = await db.getFirstAsync<{ n: number }>(
      `SELECT count(*) AS n FROM ${table} WHERE user_id IS NULL`,
    );
    assert.equal(nullRows!.n, 0, `${table} phải không còn dòng user_id IS NULL`);

    const claimed = await db.getFirstAsync<{ n: number }>(
      `SELECT count(*) AS n FROM ${table} WHERE user_id = 'user-1' AND dirty = 1`,
    );
    assert.ok(claimed!.n >= 1, `${table} phải có dòng được gán user-1 và dirty=1`);
  }

  const tomb = await db.getFirstAsync<{ user_id: string | null }>(
    "SELECT user_id FROM sync_tombstones WHERE row_id = 'tag_deleted'",
  );
  assert.equal(tomb?.user_id, 'user-1');

  const ownerRow = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM sync_state WHERE key = ?',
    [LOCAL_OWNER_USER_ID_KEY],
  );
  assert.equal(ownerRow?.value, 'user-1');

  // Idempotent khi gọi lại claimLocalDataForUser
  assert.equal(await auth.claimLocalDataForUser('user-1'), 0);
});

test('INFRA-AUTH-03: đăng ký thành công gán dữ liệu nội bộ; yêu cầu xác nhận email trả lỗi rõ ràng', async () => {
  const db1 = await openMigratedMemoryDb();
  await seedAllOfflineTables(db1);
  const { client: c1 } = makeFakeSupabase(createSqliteStorage(db1, clock));
  const auth1 = createAuthService({ supabase: c1, db: db1, clock });

  const res1 = await auth1.signUpWithEmail('new@example.com', 'secret123');
  assert.equal(res1.ok, true);
  const w1 = await db1.getFirstAsync<{ user_id: string | null }>("SELECT user_id FROM wallets WHERE id = 'w1'");
  assert.equal(w1?.user_id, 'user-1');

  // Trường hợp Supabase bật xác nhận email (session === null)
  const db2 = await openMigratedMemoryDb();
  await seedAllOfflineTables(db2);
  const { client: c2 } = makeFakeSupabase(createSqliteStorage(db2, clock), {
    signUpResult: {
      user: { id: 'pending-user', email: 'new@example.com' },
      session: null,
      error: null,
    },
  });
  const auth2 = createAuthService({ supabase: c2, db: db2, clock });
  const res2 = await auth2.signUpWithEmail('new@example.com', 'secret123');
  assert.equal(res2.ok, false);
  if (!res2.ok) assert.equal(res2.error.code, 'AUTH_CONFIRMATION_REQUIRED');
  const w2 = await db2.getFirstAsync<{ user_id: string | null }>("SELECT user_id FROM wallets WHERE id = 'w1'");
  assert.equal(w2?.user_id, null);
});

test('INFRA-AUTH-04: giữ phiên qua lần khởi động mới và signOut dọn sync_state mà vẫn giữ dữ liệu nội bộ', async () => {
  const db = await openMigratedMemoryDb();
  await seedAllOfflineTables(db);
  await db.runAsync(
    "INSERT INTO sync_state (key, value, updated_at) VALUES ('last_sync_at', '2026-12-02T03:00:00.000Z', '2026-12-02T03:00:00.000Z'), ('last_server_cursor', '2026-12-02T03:00:00.000Z', '2026-12-02T03:00:00.000Z')",
  );

  // Phiên 1: đăng nhập
  const storage1 = createSqliteStorage(db, clock);
  const fake1 = makeFakeSupabase(storage1);
  const auth1 = createAuthService({ supabase: fake1.client, db, clock });

  const events: (AuthSession | null)[] = [];
  const unsub = auth1.onAuthStateChange((s) => events.push(s));

  await auth1.signInWithEmail('persist@example.com', 'secret123');
  assert.equal(events.length, 1);
  assert.equal(events[0]?.email, 'persist@example.com');

  // Phiên 2 (giả lập mở lại app trên cùng SQLite DB)
  const storage2 = createSqliteStorage(db, clock);
  const fake2 = makeFakeSupabase(storage2);
  const auth2 = createAuthService({ supabase: fake2.client, db, clock });
  const restored = await auth2.getSession();
  assert.ok(restored);
  assert.equal(restored.userId, 'user-1');
  assert.equal(restored.email, 'persist@example.com');

  // Đăng xuất khi offline (network error ở global signOut vẫn fallback local và dọn sync_state)
  const offlineFake = makeFakeSupabase(storage2, {
    signOutErrors: [{ message: 'Failed to fetch' }],
  });
  const authOffline = createAuthService({ supabase: offlineFake.client, db, clock });
  const out = await authOffline.signOut();
  assert.equal(out.ok, true);
  assert.equal(await authOffline.getSession(), null);

  const authKeys = await db.getFirstAsync<{ n: number }>(
    "SELECT count(*) AS n FROM sync_state WHERE key LIKE 'auth:%' OR key IN ('last_sync_at', 'last_sync_error', 'last_server_cursor')",
  );
  assert.equal(authKeys!.n, 0);

  // Dữ liệu SQLite của người dùng vẫn còn nguyên
  const txCount = await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM transactions');
  assert.equal(txCount!.n, 1);

  unsub();
  fake1.emit('SIGNED_OUT', null);
  assert.equal(events.length, 1); // đã hủy đăng ký
});

test('INFRA-AUTH-05: Google OAuth tạo link redirect chitieu://auth/callback và handleOAuthCallback xử lý cả fragment lẫn code', async () => {
  const db = await openMigratedMemoryDb();
  await seedAllOfflineTables(db);
  const openedUrls: string[] = [];
  const { client, calls } = makeFakeSupabase(createSqliteStorage(db, clock));
  const auth = createAuthService({
    supabase: client,
    db,
    clock,
    openUrl: async (url) => {
      openedUrls.push(url);
    },
  });

  const startRes = await auth.signInWithGoogle();
  assert.equal(startRes.ok, true);
  assert.equal(openedUrls.length, 1);
  assert.deepEqual(calls[0], {
    method: 'signInWithOAuth',
    args: [
      {
        provider: 'google',
        options: { redirectTo: OAUTH_REDIRECT_URL, skipBrowserRedirect: true },
      },
    ],
  });

  // Fragment tokens (#access_token=...&refresh_token=...)
  const cb1 = await auth.handleOAuthCallback(
    'chitieu://auth/callback#access_token=tok_a&refresh_token=tok_r&token_type=bearer',
  );
  assert.equal(cb1.ok, true);
  if (cb1.ok) {
    assert.equal(cb1.value.userId, 'google-user-1');
    assert.equal(cb1.value.provider, 'google');
  }
  const w1 = await db.getFirstAsync<{ user_id: string | null }>("SELECT user_id FROM wallets WHERE id = 'w1'");
  assert.equal(w1?.user_id, 'google-user-1');

  // PKCE code (?code=...)
  const cb2 = await auth.handleOAuthCallback('chitieu://auth/callback?code=pkce_123');
  assert.equal(cb2.ok, true);
  if (cb2.ok) assert.equal(cb2.value.userId, 'google-user-2');

  // Lỗi từ OAuth provider
  const cbErr = await auth.handleOAuthCallback(
    'chitieu://auth/callback?error=access_denied&error_description=User+cancelled',
  );
  assert.equal(cbErr.ok, false);
  if (!cbErr.ok) assert.equal(cbErr.error.code, 'AUTH_OAUTH_FAILED');

  // URL thiếu mã
  const cbInvalid = await auth.handleOAuthCallback('chitieu://auth/callback');
  assert.equal(cbInvalid.ok, false);
  if (!cbInvalid.ok) assert.equal(cbInvalid.error.code, 'AUTH_OAUTH_INVALID_CALLBACK');

  assert.deepEqual(parseOAuthCallbackUrl('chitieu://auth/callback?code=abc#extra=1'), {
    kind: 'code',
    code: 'abc',
  });
});

test('INFRA-AUTH-06: ánh xạ lỗi Supabase và createNoopAuthService', async () => {
  const db = await openMigratedMemoryDb();
  const { client } = makeFakeSupabase(createSqliteStorage(db, clock), {
    signInResult: { session: null, error: { message: 'Invalid login credentials' } },
    signUpResult: { user: null, session: null, error: { message: 'User already registered' } },
    oauthResult: { url: null, error: { message: 'Unsupported provider: provider is not enabled' } },
  });
  const auth = createAuthService({ supabase: client, db, clock });

  const badLogin = await auth.signInWithEmail('a@b.com', 'wrong');
  assert.equal(badLogin.ok, false);
  if (!badLogin.ok) assert.equal(badLogin.error.code, 'AUTH_INVALID_CREDENTIALS');

  const taken = await auth.signUpWithEmail('a@b.com', '123456');
  assert.equal(taken.ok, false);
  if (!taken.ok) assert.equal(taken.error.code, 'AUTH_EMAIL_TAKEN');

  const noGoogle = await auth.signInWithGoogle();
  assert.equal(noGoogle.ok, false);
  if (!noGoogle.ok) assert.equal(noGoogle.error.code, 'AUTH_PROVIDER_DISABLED');

  const noop = createNoopAuthService();
  assert.equal(await noop.getSession(), null);
  assert.equal(await noop.claimLocalDataForUser('u1'), 0);
  assert.equal(await noop.ensureLocalAccountIsolation('u1'), false);
  await noop.clearLocalUserData();
  assert.equal((await noop.signOut()).ok, true);
  assert.equal((await noop.signInWithEmail('a@b.com', '123456')).ok, false);
});

test('INFRA-AUTH-07: signOut({ clearLocalData: true }) xóa sạch dữ liệu người cũ kể cả khi server báo session invalid và giữ trigger bảo vệ', async () => {
  const db = await openMigratedMemoryDb();
  await seedAllOfflineTables(db);
  const now = '2026-12-02T03:00:00.000Z';

  // Thêm hạng mục tùy chỉnh, lưu trữ 1 danh mục mặc định, đặt settings & sync_state
  await db.runAsync(
    "INSERT INTO categories (id, code, name, name_key, kind, icon, color, is_default, sort_order, created_at, updated_at) VALUES ('cat_custom', NULL, 'Du lịch', 'du lịch', 'expense', 'plane', '#1976D2', 0, 99, ?, ?)",
    [now, now],
  );
  await db.runAsync(
    "UPDATE categories SET archived_at = ?, synced_at = ?, dirty = 0 WHERE id = 'cat_food'",
    [now, now],
  );
  await db.runAsync(
    "INSERT INTO settings (key, value, updated_at) VALUES ('onboarded', '1', ?), ('default_wallet_id', 'w1', ?)",
    [now, now],
  );
  await db.runAsync(
    "INSERT INTO sync_state (key, value, updated_at) VALUES ('last_sync_at', ?, ?), ('last_sync_error', 'old error', ?), ('last_server_cursor', ?, ?)",
    [now, now, now, now, now],
  );

  const storage = createSqliteStorage(db, clock);
  const { client, calls } = makeFakeSupabase(storage, {
    signOutErrors: [{ message: 'Auth session missing!', status: 403 }],
  });
  const auth = createAuthService({ supabase: client, db, clock });

  const loginRes = await auth.signInWithEmail('user1@example.com', 'secret123');
  assert.equal(loginRes.ok, true);

  const signOutRes = await auth.signOut({ clearLocalData: true });
  assert.equal(signOutRes.ok, true);
  assert.equal(await auth.getSession(), null);
  assert.ok(
    calls.some(
      (c) =>
        c.method === 'signOut' &&
        typeof c.args[0] === 'object' &&
        c.args[0] !== null &&
        (c.args[0] as { scope?: string }).scope === 'local',
    ),
    'Phải fallback gọi signOut({ scope: "local" }) khi server signOut báo lỗi',
  );

  // Tất cả bảng dữ liệu người dùng phải trống
  for (const table of [
    'wallets',
    'recurring_rules',
    'transactions',
    'tags',
    'transaction_tags',
    'budgets',
    'budget_alerts',
    'goals',
    'goal_contributions',
    'settings',
    'sync_tombstones',
  ]) {
    const row = await db.getFirstAsync<{ n: number }>(`SELECT count(*) AS n FROM ${table}`);
    assert.equal(row!.n, 0, `${table} phải trống sau signOut({ clearLocalData: true })`);
  }

  // Không còn auth:* / last_sync_at / last_sync_error / last_server_cursor / local_owner_user_id trong sync_state
  const syncStateCount = await db.getFirstAsync<{ n: number }>(
    "SELECT count(*) AS n FROM sync_state WHERE key LIKE 'auth:%' OR key IN ('last_sync_at', 'last_sync_error', 'last_server_cursor', 'local_owner_user_id')",
  );
  assert.equal(syncStateCount!.n, 0);

  // Hạng mục tùy chỉnh bị xóa; đúng 16 hạng mục mặc định được giữ lại và reset trạng thái
  const catSummary = await db.getFirstAsync<{
    total: number;
    unclaimed: number;
    unsynced: number;
    dirty: number;
    active: number;
  }>(
    'SELECT count(*) AS total, ' +
      'sum(CASE WHEN user_id IS NULL THEN 1 ELSE 0 END) AS unclaimed, ' +
      'sum(CASE WHEN synced_at IS NULL THEN 1 ELSE 0 END) AS unsynced, ' +
      'sum(CASE WHEN dirty = 1 THEN 1 ELSE 0 END) AS dirty, ' +
      'sum(CASE WHEN archived_at IS NULL THEN 1 ELSE 0 END) AS active ' +
      'FROM categories',
  );
  assert.deepEqual(
    { ...catSummary },
    { total: 16, unclaimed: 16, unsynced: 16, dirty: 16, active: 16 },
  );

  // Trigger trg_tx_no_hard_delete vẫn còn hiệu lực
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at) VALUES ('w_new', 'Ví mới', 'ví mới', 'cash', 0, '#2E7D32', 1, ?, ?)",
    [now, now],
  );
  await db.runAsync(
    "INSERT INTO transactions (id, kind, wallet_id, category_id, amount, occurred_on, source, created_at, updated_at) VALUES ('tx_new', 'expense', 'w_new', 'cat_food', 10000, '2026-12-02', 'manual', ?, ?)",
    [now, now],
  );
  await assert.rejects(
    db.runAsync("DELETE FROM transactions WHERE id = 'tx_new'"),
    /HARD_DELETE_FORBIDDEN/,
  );

  // Lỗi không phải 401/403 (vd 500) vẫn ép signOut({ scope: 'local' }) và dọn dữ liệu cục bộ
  const storage500 = createSqliteStorage(db, clock);
  const { client: c500, calls: calls500 } = makeFakeSupabase(storage500, {
    signOutErrors: [{ message: 'Internal server error', status: 500 }],
  });
  const auth500 = createAuthService({ supabase: c500, db, clock });
  await auth500.signInWithEmail('user1@example.com', 'secret123');
  const res500 = await auth500.signOut({ clearLocalData: true });
  assert.equal(res500.ok, false);
  assert.equal(await auth500.getSession(), null);
  assert.ok(
    calls500.some(
      (c) =>
        c.method === 'signOut' &&
        typeof c.args[0] === 'object' &&
        c.args[0] !== null &&
        (c.args[0] as { scope?: string }).scope === 'local',
    ),
  );
});

test('INFRA-AUTH-08: ensureLocalAccountIsolation xóa dữ liệu tài khoản cũ nhưng giữ nguyên auth:% của tài khoản mới và reset 16 danh mục mặc định', async () => {
  const db = await openMigratedMemoryDb();
  await seedAllOfflineTables(db);
  const now = '2026-12-02T03:00:00.000Z';

  // Giả lập dữ liệu sót lại từ user-1 (có ví, giao dịch, ngân sách, mục tiêu, settings, cursors, nhưng chưa có local_owner_user_id hoặc khác user_id)
  await db.runAsync(
    "INSERT INTO categories (id, code, name, name_key, kind, icon, color, is_default, sort_order, user_id, dirty, created_at, updated_at) VALUES ('cat_u1', NULL, 'Riêng U1', 'riêng u1', 'expense', 'tag', '#1976D2', 0, 99, 'user-1', 0, ?, ?)",
    [now, now],
  );
  await db.runAsync(
    "UPDATE wallets SET user_id = 'user-1', synced_at = ?, dirty = 0",
    [now],
  );
  await db.runAsync(
    "UPDATE transactions SET user_id = 'user-1', synced_at = ?, dirty = 0",
    [now],
  );
  await db.runAsync(
    "UPDATE categories SET user_id = 'user-1', synced_at = ?, dirty = 0, archived_at = ? WHERE id = 'cat_food'",
    [now, now],
  );
  await db.runAsync(
    "INSERT INTO settings (key, value, updated_at) VALUES ('onboarded', '1', ?), ('default_wallet_id', 'w1', ?)",
    [now, now],
  );
  await db.runAsync(
    "INSERT INTO sync_state (key, value, updated_at) VALUES ('auth:sb-test-auth-token', '{\"access\":\"u2\"}', ?), ('last_sync_at', ?, ?), ('last_sync_error', 'err', ?), ('last_server_cursor', ?, ?), ('local_owner_user_id', 'user-1', ?)",
    [now, now, now, now, now, now, now],
  );

  const { client } = makeFakeSupabase(createSqliteStorage(db, clock));
  const auth = createAuthService({ supabase: client, db, clock });

  const purged = await auth.ensureLocalAccountIsolation('user-2');
  assert.equal(purged, true);

  // Token auth:% của tài khoản mới phải được giữ nguyên
  const authRow = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM sync_state WHERE key = 'auth:sb-test-auth-token'",
  );
  assert.equal(authRow?.value, '{"access":"u2"}');

  // Owner mới được ghi nhận và các cursor đồng bộ bị xóa
  const ownerRow = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM sync_state WHERE key = ?',
    [LOCAL_OWNER_USER_ID_KEY],
  );
  assert.equal(ownerRow?.value, 'user-2');
  const cursorCount = await db.getFirstAsync<{ n: number }>(
    "SELECT count(*) AS n FROM sync_state WHERE key IN ('last_sync_at', 'last_sync_error', 'last_server_cursor')",
  );
  assert.equal(cursorCount!.n, 0);

  // Toàn bộ bảng người dùng và settings phải trống
  for (const table of ['wallets', 'transactions', 'budgets', 'goals', 'settings', 'sync_tombstones']) {
    const row = await db.getFirstAsync<{ n: number }>(`SELECT count(*) AS n FROM ${table}`);
    assert.equal(row!.n, 0, `${table} phải trống sau ensureLocalAccountIsolation`);
  }

  // 16 danh mục mặc định được reset về dirty=1, user_id=NULL, archived_at=NULL
  const catSummary = await db.getFirstAsync<{
    total: number;
    unclaimed: number;
    dirty: number;
    active: number;
  }>(
    'SELECT count(*) AS total, ' +
      'sum(CASE WHEN user_id IS NULL THEN 1 ELSE 0 END) AS unclaimed, ' +
      'sum(CASE WHEN dirty = 1 THEN 1 ELSE 0 END) AS dirty, ' +
      'sum(CASE WHEN archived_at IS NULL THEN 1 ELSE 0 END) AS active ' +
      'FROM categories',
  );
  assert.deepEqual({ ...catSummary }, { total: 16, unclaimed: 16, dirty: 16, active: 16 });

  // Gọi lại cho cùng user-2 không xóa dữ liệu nữa
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, user_id, dirty, created_at, updated_at) VALUES ('w_u2', 'Ví U2', 'ví u2', 'cash', 1000, '#2E7D32', 1, 'user-2', 1, ?, ?)",
    [now, now],
  );
  const purgedAgain = await auth.ensureLocalAccountIsolation('user-2');
  assert.equal(purgedAgain, false);
  const u2Wallet = await db.getFirstAsync<{ id: string }>("SELECT id FROM wallets WHERE id = 'w_u2'");
  assert.equal(u2Wallet?.id, 'w_u2');
});

test('INFRA-AUTH-09: signInWithEmail, signUpWithEmail và handleOAuthCallback tự động cô lập dữ liệu khi chuyển tài khoản', async () => {
  const now = '2026-12-02T03:00:00.000Z';

  // 1. Chuyển từ user-1 -> signInWithEmail(user-2)
  {
    const db = await openMigratedMemoryDb();
    await seedAllOfflineTables(db);
    await db.runAsync("UPDATE wallets SET user_id = 'user-1', dirty = 0");
    await db.runAsync("UPDATE transactions SET user_id = 'user-1', dirty = 0");
    await db.runAsync(
      "INSERT INTO settings (key, value, updated_at) VALUES ('onboarded', '1', ?)",
      [now],
    );
    await db.runAsync(
      "INSERT INTO sync_state (key, value, updated_at) VALUES ('last_sync_at', ?, ?), ('last_server_cursor', ?, ?), ('local_owner_user_id', 'user-1', ?)",
      [now, now, now, now, now],
    );

    const { client } = makeFakeSupabase(createSqliteStorage(db, clock), {
      signInResult: {
        session: {
          access_token: 'acc-u2',
          refresh_token: 'ref-u2',
          user: { id: 'user-2', email: 'u2@example.com', app_metadata: { provider: 'email' } },
        },
        error: null,
      },
    });
    const auth = createAuthService({ supabase: client, db, clock });
    const res = await auth.signInWithEmail('u2@example.com', 'secret123');
    assert.equal(res.ok, true);
    assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM wallets'))!.n, 0);
    assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM transactions'))!.n, 0);
    assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM settings'))!.n, 0);
    assert.ok(await auth.getSession(), 'Session của user-2 phải được giữ nguyên');
    const owner = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM sync_state WHERE key = ?',
      [LOCAL_OWNER_USER_ID_KEY],
    );
    assert.equal(owner?.value, 'user-2');
    // 16 danh mục mặc định reset rồi được claimLocalDataForUser gán cho user-2 (dirty = 1)
    const cats = await db.getFirstAsync<{ n: number }>(
      "SELECT count(*) AS n FROM categories WHERE user_id = 'user-2' AND dirty = 1",
    );
    assert.equal(cats!.n, 16);
  }

  // 2. Chuyển từ user-1 -> signUpWithEmail(user-3)
  {
    const db = await openMigratedMemoryDb();
    await seedAllOfflineTables(db);
    await db.runAsync("UPDATE budgets SET user_id = 'user-1', dirty = 0");
    await db.runAsync("UPDATE goals SET user_id = 'user-1', dirty = 0");
    const { client } = makeFakeSupabase(createSqliteStorage(db, clock), {
      signUpResult: {
        session: {
          access_token: 'acc-u3',
          refresh_token: 'ref-u3',
          user: { id: 'user-3', email: 'u3@example.com', app_metadata: { provider: 'email' } },
        },
        user: { id: 'user-3', email: 'u3@example.com', app_metadata: { provider: 'email' } },
        error: null,
      },
    });
    const auth = createAuthService({ supabase: client, db, clock });
    const res = await auth.signUpWithEmail('u3@example.com', 'secret123');
    assert.equal(res.ok, true);
    assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM budgets'))!.n, 0);
    assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM goals'))!.n, 0);
    assert.equal((await auth.getSession())?.userId, 'user-3');
  }

  // 3. Chuyển từ user-1 -> handleOAuthCallback(google-user-1)
  {
    const db = await openMigratedMemoryDb();
    await seedAllOfflineTables(db);
    await db.runAsync("UPDATE wallets SET user_id = 'user-1', dirty = 0");
    const { client } = makeFakeSupabase(createSqliteStorage(db, clock));
    const auth = createAuthService({ supabase: client, db, clock });
    const res = await auth.handleOAuthCallback(
      'chitieu://auth/callback#access_token=g_acc&refresh_token=g_ref',
    );
    assert.equal(res.ok, true);
    assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM wallets'))!.n, 0);
    assert.equal((await auth.getSession())?.userId, 'google-user-1');
  }
});

test('INFRA-AUTH-10: gọi đồng thời ensureLocalAccountIsolation và claimLocalDataForUser được tuần tự hóa, không lỗi lồng transaction', async () => {
  const db = await openMigratedMemoryDb();
  await seedAllOfflineTables(db);
  const now = '2026-12-02T03:00:00.000Z';
  await db.runAsync("UPDATE wallets SET user_id = 'u1', synced_at = ?, dirty = 0", [now]);
  await db.runAsync("UPDATE transactions SET user_id = 'u1', synced_at = ?, dirty = 0", [now]);
  await db.runAsync(
    "INSERT INTO sync_state (key, value, updated_at) VALUES ('local_owner_user_id', 'u1', ?)",
    [now],
  );

  const { client } = makeFakeSupabase(createSqliteStorage(db, clock));
  const auth = createAuthService({ supabase: client, db, clock });

  const [purged1, purged2, claimed] = await Promise.all([
    auth.ensureLocalAccountIsolation('u2'),
    auth.ensureLocalAccountIsolation('u2'),
    auth.claimLocalDataForUser('u2'),
  ]);

  assert.equal(purged1, true);
  assert.equal(purged2, false);
  assert.equal(claimed, 16); // 16 danh mục mặc định sau khi xóa sạch dữ liệu của u1
  assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM wallets'))!.n, 0);
  assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM transactions'))!.n, 0);
  const ownerRow = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM sync_state WHERE key = ?',
    [LOCAL_OWNER_USER_ID_KEY],
  );
  assert.equal(ownerRow?.value, 'u2');
  const u2Cats = await db.getFirstAsync<{ n: number }>(
    "SELECT count(*) AS n FROM categories WHERE user_id = 'u2' AND dirty = 1",
  );
  assert.equal(u2Cats!.n, 16);
});

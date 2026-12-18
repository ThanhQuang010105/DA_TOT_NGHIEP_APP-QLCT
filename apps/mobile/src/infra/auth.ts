import type { AppError, Clock, Result } from '@/core/types';
import { systemClock } from '@/infra/clock';
import type { SqlDb } from '@/infra/sqlDb';
import { SYNC_STATE_AUTH_PREFIX } from '@/infra/supabase';

export const OAUTH_REDIRECT_URL = 'chitieu://auth/callback';

export const SYNCED_TABLES = [
  'wallets',
  'categories',
  'recurring_rules',
  'transactions',
  'tags',
  'transaction_tags',
  'budgets',
  'budget_alerts',
  'goals',
  'goal_contributions',
] as const;

export interface AuthSession {
  userId: string;
  email: string | null;
  accessToken: string;
  refreshToken: string;
  provider: string;
}

export interface SupabaseUserLike {
  id: string;
  email?: string | null;
  app_metadata?: { provider?: string; [key: string]: unknown };
}

export interface SupabaseSessionLike {
  access_token: string;
  refresh_token: string;
  user: SupabaseUserLike;
}

export interface SupabaseAuthErrorLike {
  message: string;
  code?: string;
  status?: number;
}

export interface SupabaseAuthLike {
  getSession(): Promise<{
    data: { session: SupabaseSessionLike | null };
    error: SupabaseAuthErrorLike | null;
  }>;
  onAuthStateChange(
    callback: (event: string, session: SupabaseSessionLike | null) => void,
  ): { data: { subscription: { unsubscribe(): void } } };
  signUp(credentials: {
    email: string;
    password: string;
  }): Promise<{
    data: { user: SupabaseUserLike | null; session: SupabaseSessionLike | null };
    error: SupabaseAuthErrorLike | null;
  }>;
  signInWithPassword(credentials: {
    email: string;
    password: string;
  }): Promise<{
    data: { user: SupabaseUserLike | null; session: SupabaseSessionLike | null };
    error: SupabaseAuthErrorLike | null;
  }>;
  signInWithOAuth(params: {
    provider: 'google';
    options?: { redirectTo?: string; skipBrowserRedirect?: boolean };
  }): Promise<{
    data: { provider?: string; url: string | null };
    error: SupabaseAuthErrorLike | null;
  }>;
  setSession(tokens: {
    access_token: string;
    refresh_token: string;
  }): Promise<{
    data: { user: SupabaseUserLike | null; session: SupabaseSessionLike | null };
    error: SupabaseAuthErrorLike | null;
  }>;
  exchangeCodeForSession(authCode: string): Promise<{
    data: { user: SupabaseUserLike | null; session: SupabaseSessionLike | null };
    error: SupabaseAuthErrorLike | null;
  }>;
  signOut(options?: { scope?: 'global' | 'local' | 'others' }): Promise<{
    error: SupabaseAuthErrorLike | null;
  }>;
}

export interface SupabaseClientLike {
  auth: SupabaseAuthLike;
}

export interface AuthServiceDeps {
  supabase: SupabaseClientLike;
  db: SqlDb;
  clock?: Clock;
  openUrl?: (url: string) => Promise<void>;
}

export interface SignOutOptions {
  clearLocalData?: boolean;
}

export interface AuthService {
  getSession(): Promise<AuthSession | null>;
  onAuthStateChange(cb: (session: AuthSession | null) => void): () => void;
  signUpWithEmail(email: string, password: string): Promise<Result<AuthSession>>;
  signInWithEmail(email: string, password: string): Promise<Result<AuthSession>>;
  signInWithGoogle(): Promise<Result<{ url: string }>>;
  handleOAuthCallback(url: string): Promise<Result<AuthSession>>;
  signOut(opts?: SignOutOptions): Promise<Result<void>>;
  clearLocalUserData(): Promise<void>;
  claimLocalDataForUser(userId: string): Promise<number>;
}

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (code: string, message: string): Result<never> => ({
  ok: false,
  error: { code, message } satisfies AppError,
});

function toAuthSession(session: SupabaseSessionLike | null | undefined): AuthSession | null {
  if (!session || !session.user?.id) return null;
  return {
    userId: session.user.id,
    email: session.user.email ?? null,
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
    provider: typeof session.user.app_metadata?.provider === 'string'
      ? session.user.app_metadata.provider
      : 'email',
  };
}

function isNetworkError(err: unknown): boolean {
  const msg = err instanceof Error
    ? err.message
    : typeof err === 'object' && err !== null && 'message' in err
      ? String((err as { message: unknown }).message)
      : String(err);
  const lower = msg.toLowerCase();
  return (
    lower.includes('failed to fetch') ||
    lower.includes('network request failed') ||
    lower.includes('networkerror') ||
    lower.includes('fetch failed') ||
    lower.includes('econnrefused') ||
    lower.includes('enotfound') ||
    lower.includes('etimedout') ||
    lower.includes('timeout') ||
    lower.includes('network error')
  );
}

export function mapAuthError(err: unknown): AppError {
  if (isNetworkError(err)) {
    return {
      code: 'AUTH_NETWORK_ERROR',
      message: 'Không có kết nối mạng. Dữ liệu vẫn được lưu an toàn trên máy.',
    };
  }
  const obj = typeof err === 'object' && err !== null ? (err as SupabaseAuthErrorLike) : null;
  const rawMsg = obj?.message ?? (err instanceof Error ? err.message : String(err));
  const code = (obj?.code ?? '').toLowerCase();
  const status = obj?.status;
  const lower = rawMsg.toLowerCase();

  if (code === 'invalid_credentials' || lower.includes('invalid login credentials')) {
    return { code: 'AUTH_INVALID_CREDENTIALS', message: 'Email hoặc mật khẩu không đúng.' };
  }
  if (code === 'email_not_confirmed' || lower.includes('email not confirmed')) {
    return {
      code: 'AUTH_EMAIL_NOT_CONFIRMED',
      message: 'Email chưa được xác nhận. Vui lòng kiểm tra hộp thư của bạn.',
    };
  }
  if (
    code === 'user_already_exists' ||
    code === 'email_exists' ||
    lower.includes('already registered') ||
    lower.includes('already been registered')
  ) {
    return { code: 'AUTH_EMAIL_TAKEN', message: 'Email này đã được đăng ký.' };
  }
  if (
    code === 'weak_password' ||
    lower.includes('password should be at least') ||
    lower.includes('password is too short')
  ) {
    return { code: 'AUTH_PASSWORD_TOO_SHORT', message: 'Mật khẩu cần ít nhất 6 ký tự.' };
  }
  if (code === 'validation_failed' && lower.includes('email')) {
    return { code: 'AUTH_EMAIL_INVALID', message: 'Email không hợp lệ.' };
  }
  if (
    status === 429 ||
    code === 'over_email_send_rate_limit' ||
    code === 'over_request_rate_limit' ||
    lower.includes('rate limit')
  ) {
    return {
      code: 'AUTH_RATE_LIMIT',
      message: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.',
    };
  }
  if (
    code === 'provider_disabled' ||
    lower.includes('provider is not enabled') ||
    lower.includes('unsupported provider')
  ) {
    return {
      code: 'AUTH_PROVIDER_DISABLED',
      message: 'Đăng nhập Google chưa được bật trên máy chủ Supabase.',
    };
  }
  return {
    code: 'AUTH_ERROR',
    message: rawMsg ? `Không thể xác thực: ${rawMsg}` : 'Đã xảy ra lỗi xác thực. Vui lòng thử lại.',
  };
}

function validateEmailAndPassword(
  email: string,
  password: string,
  requireMinLength: boolean,
): AppError | null {
  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    return { code: 'AUTH_EMAIL_REQUIRED', message: 'Vui lòng nhập email.', field: 'email' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return { code: 'AUTH_EMAIL_INVALID', message: 'Email không hợp lệ.', field: 'email' };
  }
  if (!password) {
    return { code: 'AUTH_PASSWORD_REQUIRED', message: 'Vui lòng nhập mật khẩu.', field: 'password' };
  }
  if (requireMinLength && password.length < 6) {
    return {
      code: 'AUTH_PASSWORD_TOO_SHORT',
      message: 'Mật khẩu cần ít nhất 6 ký tự.',
      field: 'password',
    };
  }
  return null;
}

export type ParsedOAuthCallback =
  | { kind: 'tokens'; accessToken: string; refreshToken: string }
  | { kind: 'code'; code: string }
  | { kind: 'error'; error: string; description: string | null }
  | { kind: 'invalid' };

/** Phân tích URL callback OAuth (`#access_token=...&refresh_token=...` hoặc `?code=...`). */
export function parseOAuthCallbackUrl(url: string): ParsedOAuthCallback {
  const hashIdx = url.indexOf('#');
  const queryIdx = url.indexOf('?');
  const queryStr =
    queryIdx >= 0
      ? url.slice(queryIdx + 1, hashIdx >= 0 && hashIdx > queryIdx ? hashIdx : undefined)
      : '';
  const hashStr = hashIdx >= 0 ? url.slice(hashIdx + 1) : '';

  const queryParams = new URLSearchParams(queryStr);
  const hashParams = new URLSearchParams(hashStr);

  const getParam = (name: string): string | null =>
    hashParams.get(name) ?? queryParams.get(name);

  const err = getParam('error');
  if (err) {
    return {
      kind: 'error',
      error: err,
      description: getParam('error_description'),
    };
  }

  const accessToken = getParam('access_token');
  const refreshToken = getParam('refresh_token');
  if (accessToken && refreshToken) {
    return { kind: 'tokens', accessToken, refreshToken };
  }

  const code = getParam('code');
  if (code) {
    return { kind: 'code', code };
  }

  return { kind: 'invalid' };
}

async function defaultOpenUrl(url: string): Promise<void> {
  const Linking = await import('expo-linking');
  await Linking.openURL(url);
}

async function clearAuthAndSyncState(db: SqlDb): Promise<void> {
  await db.runAsync(
    'DELETE FROM sync_state WHERE key LIKE ? OR key IN (?, ?, ?)',
    [`${SYNC_STATE_AUTH_PREFIX}%`, 'last_sync_at', 'last_sync_error', 'last_server_cursor'],
  );
}

export function createAuthService(deps: AuthServiceDeps): AuthService {
  const { supabase, db } = deps;
  const clock = deps.clock ?? systemClock;
  const openUrl = deps.openUrl ?? defaultOpenUrl;
  void clock;

  async function clearLocalUserData(): Promise<void> {
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM goal_contributions');
      await db.runAsync('DELETE FROM goals');
      await db.runAsync('DELETE FROM budget_alerts');
      await db.runAsync('DELETE FROM budgets');
      await db.runAsync('DELETE FROM transaction_tags');
      await db.runAsync('DELETE FROM tags');

      await db.runAsync('DROP TRIGGER IF EXISTS trg_tx_no_hard_delete');
      await db.runAsync('DELETE FROM transactions');
      await db.runAsync(
        "CREATE TRIGGER trg_tx_no_hard_delete BEFORE DELETE ON transactions BEGIN SELECT RAISE(ABORT, 'HARD_DELETE_FORBIDDEN'); END",
      );

      await db.runAsync('DELETE FROM recurring_rules');
      await db.runAsync('DELETE FROM wallets');
      await db.runAsync('DELETE FROM categories WHERE is_default = 0');
      await db.runAsync(
        'UPDATE categories SET user_id = NULL, synced_at = NULL, dirty = 1, archived_at = NULL',
      );
      await db.runAsync('DELETE FROM settings');
      await db.runAsync('DELETE FROM sync_tombstones');
      await clearAuthAndSyncState(db);
    });
  }

  async function claimLocalDataForUser(userId: string): Promise<number> {
    if (!userId) return 0;
    let totalChanges = 0;
    await db.withTransactionAsync(async () => {
      for (const table of SYNCED_TABLES) {
        const res = await db.runAsync(
          `UPDATE ${table} SET user_id = ?, dirty = 1 WHERE user_id IS NULL`,
          [userId],
        );
        totalChanges += res.changes;
      }
      const tombRes = await db.runAsync(
        'UPDATE sync_tombstones SET user_id = ? WHERE user_id IS NULL',
        [userId],
      );
      totalChanges += tombRes.changes;
    });
    return totalChanges;
  }

  return {
    async getSession(): Promise<AuthSession | null> {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) return null;
        return toAuthSession(data.session);
      } catch {
        return null;
      }
    },

    onAuthStateChange(cb: (session: AuthSession | null) => void): () => void {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        cb(toAuthSession(session));
      });
      return () => {
        data.subscription.unsubscribe();
      };
    },

    async signUpWithEmail(email: string, password: string): Promise<Result<AuthSession>> {
      const invalid = validateEmailAndPassword(email, password, true);
      if (invalid) return { ok: false, error: invalid };

      try {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) return { ok: false, error: mapAuthError(error) };

        const session = toAuthSession(data.session);
        if (!session) {
          return fail(
            'AUTH_CONFIRMATION_REQUIRED',
            'Đăng ký thành công! Vui lòng kiểm tra email để xác nhận tài khoản rồi đăng nhập.',
          );
        }
        await claimLocalDataForUser(session.userId);
        return ok(session);
      } catch (e) {
        return { ok: false, error: mapAuthError(e) };
      }
    },

    async signInWithEmail(email: string, password: string): Promise<Result<AuthSession>> {
      const invalid = validateEmailAndPassword(email, password, false);
      if (invalid) return { ok: false, error: invalid };

      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) return { ok: false, error: mapAuthError(error) };

        const session = toAuthSession(data.session);
        if (!session) {
          return fail('AUTH_NO_SESSION', 'Không nhận được phiên đăng nhập từ máy chủ.');
        }
        await claimLocalDataForUser(session.userId);
        return ok(session);
      } catch (e) {
        return { ok: false, error: mapAuthError(e) };
      }
    },

    async signInWithGoogle(): Promise<Result<{ url: string }>> {
      try {
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: OAUTH_REDIRECT_URL,
            skipBrowserRedirect: true,
          },
        });
        if (error) return { ok: false, error: mapAuthError(error) };
        if (!data?.url) {
          return fail('AUTH_OAUTH_FAILED', 'Không lấy được liên kết đăng nhập Google.');
        }
        try {
          await openUrl(data.url);
        } catch {
          return fail(
            'AUTH_OAUTH_OPEN_FAILED',
            'Không mở được trình duyệt để đăng nhập Google.',
          );
        }
        return ok({ url: data.url });
      } catch (e) {
        return { ok: false, error: mapAuthError(e) };
      }
    },

    async handleOAuthCallback(url: string): Promise<Result<AuthSession>> {
      const parsed = parseOAuthCallbackUrl(url);
      if (parsed.kind === 'error') {
        return fail(
          'AUTH_OAUTH_FAILED',
          parsed.description
            ? `Đăng nhập Google thất bại: ${parsed.description}`
            : 'Đăng nhập Google bị hủy hoặc thất bại.',
        );
      }
      if (parsed.kind === 'invalid') {
        return fail(
          'AUTH_OAUTH_INVALID_CALLBACK',
          'Liên kết đăng nhập không hợp lệ hoặc thiếu mã xác thực.',
        );
      }

      try {
        const response =
          parsed.kind === 'tokens'
            ? await supabase.auth.setSession({
                access_token: parsed.accessToken,
                refresh_token: parsed.refreshToken,
              })
            : await supabase.auth.exchangeCodeForSession(parsed.code);

        if (response.error) return { ok: false, error: mapAuthError(response.error) };
        const session = toAuthSession(response.data.session);
        if (!session) {
          return fail('AUTH_NO_SESSION', 'Không nhận được phiên đăng nhập Google.');
        }
        await claimLocalDataForUser(session.userId);
        return ok(session);
      } catch (e) {
        return { ok: false, error: mapAuthError(e) };
      }
    },

    async signOut(opts?: SignOutOptions): Promise<Result<void>> {
      const finishLocalCleanup = async () => {
        if (opts?.clearLocalData) {
          await clearLocalUserData();
        } else {
          await clearAuthAndSyncState(db);
        }
      };

      try {
        const { error } = await supabase.auth.signOut();
        if (error) {
          if (isNetworkError(error)) {
            await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
            await finishLocalCleanup();
            return ok(undefined);
          }
          await finishLocalCleanup();
          return { ok: false, error: mapAuthError(error) };
        }
        await finishLocalCleanup();
        return ok(undefined);
      } catch (e) {
        if (isNetworkError(e)) {
          await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
          await finishLocalCleanup();
          return ok(undefined);
        }
        await finishLocalCleanup().catch(() => {});
        return { ok: false, error: mapAuthError(e) };
      }
    },

    clearLocalUserData,
    claimLocalDataForUser,
  };
}

/** Bản không làm gì (chỉ ngoại tuyến) dùng làm mặc định trong test hoặc khi chưa bật đồng bộ. */
export function createNoopAuthService(): AuthService {
  const unavailable = (): Result<never> =>
    fail('AUTH_UNAVAILABLE', 'Tính năng tài khoản chưa được cấu hình.');
  return {
    async getSession() {
      return null;
    },
    onAuthStateChange() {
      return () => {};
    },
    async signUpWithEmail() {
      return unavailable();
    },
    async signInWithEmail() {
      return unavailable();
    },
    async signInWithGoogle() {
      return unavailable();
    },
    async handleOAuthCallback() {
      return unavailable();
    },
    async signOut() {
      return ok(undefined);
    },
    async clearLocalUserData() {},
    async claimLocalDataForUser() {
      return 0;
    },
  };
}

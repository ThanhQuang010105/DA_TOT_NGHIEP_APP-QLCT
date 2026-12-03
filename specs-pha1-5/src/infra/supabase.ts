import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Clock } from '@/core/types';
import { systemClock } from '@/infra/clock';
import type { SqlDb } from '@/infra/sqlDb';

export const DEFAULT_SUPABASE_URL = 'https://xotvsoaarzmwenmkrnje.supabase.co';
export const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_F-Q7u_qZANvnTsD6CDBVWg_V_Qd1tu9';

export const SYNC_STATE_AUTH_PREFIX = 'auth:';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export interface SupabaseStorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export interface CreateSupabaseClientOptions {
  url?: string;
  anonKey?: string;
  clock?: Clock;
  autoRefreshToken?: boolean;
}

/** Đọc cấu hình Supabase từ biến môi trường Expo hoặc dùng mặc định của dự án. */
export function getSupabaseConfig(): SupabaseConfig {
  const env = typeof process !== 'undefined' ? process.env : undefined;
  const url = env?.EXPO_PUBLIC_SUPABASE_URL?.trim() || DEFAULT_SUPABASE_URL;
  const anonKey = env?.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() || DEFAULT_SUPABASE_ANON_KEY;
  return { url, anonKey };
}

/**
 * Bộ lưu phiên đăng nhập Supabase dựa trên bảng `sync_state` của SQLite.
 * Không cần thêm native dependency; hoạt động đồng nhất trên React Native và Node test.
 */
export function createSqliteStorage(db: SqlDb, clock: Clock = systemClock): SupabaseStorageAdapter {
  const toKey = (key: string) => `${SYNC_STATE_AUTH_PREFIX}${key}`;
  return {
    async getItem(key: string): Promise<string | null> {
      const row = await db.getFirstAsync<{ value: string }>(
        'SELECT value FROM sync_state WHERE key = ?',
        [toKey(key)],
      );
      return row ? row.value : null;
    },
    async setItem(key: string, value: string): Promise<void> {
      await db.runAsync(
        'INSERT INTO sync_state (key, value, updated_at) VALUES (?, ?, ?) ' +
          'ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at',
        [toKey(key), value, clock.now()],
      );
    },
    async removeItem(key: string): Promise<void> {
      await db.runAsync('DELETE FROM sync_state WHERE key = ?', [toKey(key)]);
    },
  };
}

/** Tạo một SupabaseClient mới gắn bộ lưu phiên SQLite (tắt detectSessionInUrl cho RN/Node). */
export function createSupabaseClient(
  db: SqlDb,
  options?: CreateSupabaseClientOptions,
): SupabaseClient {
  const config = getSupabaseConfig();
  const url = options?.url?.trim() || config.url;
  const anonKey = options?.anonKey?.trim() || config.anonKey;
  const storage = createSqliteStorage(db, options?.clock ?? systemClock);

  return createClient(url, anonKey, {
    auth: {
      storage,
      autoRefreshToken: options?.autoRefreshToken ?? true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
}

let cachedDb: SqlDb | null = null;
let cachedClient: SupabaseClient | null = null;

/** Factory singleton lười: tái sử dụng cùng client cho cùng instance `db`. */
export function getSupabaseClient(
  db: SqlDb,
  options?: CreateSupabaseClientOptions,
): SupabaseClient {
  if (!cachedClient || cachedDb !== db) {
    cachedDb = db;
    cachedClient = createSupabaseClient(db, options);
  }
  return cachedClient;
}

/** Dùng trong test để dọn singleton khi cần. */
export function resetSupabaseClient(): void {
  cachedDb = null;
  cachedClient = null;
}

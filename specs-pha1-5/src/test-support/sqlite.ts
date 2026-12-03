// Chỉ dùng trong test (REQ-TST-05). SQLite thật chạy trên Node bằng `node:sqlite` có sẵn,
// nên không cần thư viện mới (PRP-12). Bọc đồng bộ thành giao diện bất đồng bộ giống expo-sqlite.
import { DatabaseSync } from 'node:sqlite';
import { runMigrations } from '@/infra/migrate';
import { MIGRATIONS } from '@/infra/migrations';

export interface TestDb {
  raw: DatabaseSync;
  execAsync(sql: string): Promise<void>;
  getFirstAsync<T>(sql: string, params?: unknown[]): Promise<T | null>;
  getAllAsync<T>(sql: string, params?: unknown[]): Promise<T[]>;
  runAsync(sql: string, params?: unknown[]): Promise<{ changes: number }>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

type Param = null | number | bigint | string;

export function openMemoryDb(): TestDb {
  const raw = new DatabaseSync(':memory:');
  raw.exec('PRAGMA foreign_keys = ON;');
  return {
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
    async runAsync(sql, params = []) {
      const r = raw.prepare(sql).run(...(params as Param[]));
      return { changes: Number(r.changes) };
    },
  };
}

/** Mở DB trong bộ nhớ và chạy migration thật như app (REQ-TST-10). */
export async function openMigratedMemoryDb(): Promise<TestDb> {
  const db = openMemoryDb();
  await runMigrations(db, MIGRATIONS);
  return db;
}

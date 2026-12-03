import * as SQLite from 'expo-sqlite';
import { runMigrations } from './migrate';
import { MIGRATIONS } from './migrations';

export const DB_NAME = 'app.db';

/**
 * Mở cơ sở dữ liệu, bật khóa ngoại và WAL (DEC-20), chạy migration.
 * Lỗi được ném lên để `app/_layout.tsx` hiển thị SCR-05 và không vào app (REQ-NAV-40).
 */
export async function openDatabase(name: string = DB_NAME): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(name);
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  await runMigrations(db, MIGRATIONS);
  return db;
}

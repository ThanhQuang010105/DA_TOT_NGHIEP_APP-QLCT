// Bộ chạy migration (01-data-model.md §8, DEC-20). Chỉ phụ thuộc giao diện tối thiểu `MigrationDb`
// nên chạy được với expo-sqlite (app) lẫn node:sqlite (test).

export interface MigrationDb {
  execAsync(sql: string): Promise<void>;
  getFirstAsync<T>(sql: string): Promise<T | null>;
}

export interface Migration {
  /** Số thứ tự liên tiếp, bắt đầu từ 1; khớp `PRAGMA user_version` sau khi chạy. */
  version: number;
  name: string;
  sql: string;
}

export class MigrationError extends Error {
  readonly version: number;
  constructor(version: number, cause: unknown) {
    super(`MIGRATION_FAILED_${version}: ${cause instanceof Error ? cause.message : String(cause)}`);
    this.name = 'MigrationError';
    this.version = version;
    (this as { cause?: unknown }).cause = cause;
  }
}

export async function getUserVersion(db: MigrationDb): Promise<number> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  return row?.user_version ?? 0;
}

/**
 * Chạy các migration có version > user_version, theo thứ tự. Mỗi migration chạy trong MỘT giao dịch;
 * lỗi thì quay lui và ném MigrationError (SCR-05 hiển thị), không chạy tiếp.
 * Trả về số migration đã chạy. Gọi lại khi đã mới nhất thì không làm gì (TC-SQL-07).
 */
export async function runMigrations(db: MigrationDb, migrations: readonly Migration[]): Promise<number> {
  migrations.forEach((m, i) => {
    if (m.version !== i + 1) throw new Error(`MIGRATION_ORDER: mong đợi version ${i + 1}, gặp ${m.version}`);
  });

  const current = await getUserVersion(db);
  if (current > migrations.length) {
    throw new Error(`DB_NEWER_THAN_APP: user_version ${current} > ${migrations.length}`);
  }

  let ran = 0;
  for (const m of migrations.slice(current)) {
    await db.execAsync('BEGIN IMMEDIATE');
    try {
      await db.execAsync(m.sql);
      const after = await getUserVersion(db);
      if (after !== m.version) throw new Error(`user_version là ${after} sau migration ${m.version}`);
      await db.execAsync('COMMIT');
      ran++;
    } catch (e) {
      try {
        await db.execAsync('ROLLBACK');
      } catch {
        // giao dịch đã tự kết thúc; bỏ qua
      }
      throw new MigrationError(m.version, e);
    }
  }
  return ran;
}

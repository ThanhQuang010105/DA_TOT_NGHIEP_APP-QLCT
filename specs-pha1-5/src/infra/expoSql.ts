import type { SqlDb } from './sqlDb';

/**
 * Phần của `SQLiteDatabase` (expo-sqlite) mà lớp `data` cần. Khai báo cấu trúc thay vì import expo
 * để lớp chuyển đổi này test được bằng Node.
 */
export interface ExpoLikeDb {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getFirstAsync<T>(source: string, params: any[]): Promise<T | null>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getAllAsync<T>(source: string, params: any[]): Promise<T[]>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  runAsync(source: string, params: any[]): Promise<{ changes: number }>;
  execAsync(source: string): Promise<void>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

/** expo-sqlite bắt buộc tham số; `SqlDb` cho phép bỏ trống. Chuyển đổi để mọi repo dùng một giao diện. */
export function adaptExpoDb(db: ExpoLikeDb): SqlDb {
  return {
    getFirstAsync: (sql, params = []) => db.getFirstAsync(sql, params),
    getAllAsync: (sql, params = []) => db.getAllAsync(sql, params),
    runAsync: async (sql, params = []) => ({ changes: (await db.runAsync(sql, params)).changes }),
    execAsync: (sql) => db.execAsync(sql),
    withTransactionAsync: (task) => db.withTransactionAsync(task),
  };
}

/**
 * Giao diện truy vấn tối thiểu mà lớp `data` của các module dùng. `expo-sqlite` (app) và
 * bản bọc `node:sqlite` (test) cùng thỏa giao diện này.
 */
export interface SqlDb {
  getFirstAsync<T>(sql: string, params?: unknown[]): Promise<T | null>;
  getAllAsync<T>(sql: string, params?: unknown[]): Promise<T[]>;
  runAsync(sql: string, params?: unknown[]): Promise<{ changes: number }>;
  execAsync(sql: string): Promise<void>;
  /** Chạy `task` trong MỘT giao dịch SQLite; ném lỗi thì quay lui (REQ-GLB-04). */
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

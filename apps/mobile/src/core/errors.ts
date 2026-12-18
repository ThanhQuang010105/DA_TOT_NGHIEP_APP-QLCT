/**
 * Lỗi miền do lớp `data` ném sau khi bắt lỗi SQLite (01-data-model.md §6).
 * `logic` bắt và đổi thành `Result` lỗi có thông báo tiếng Việt.
 */
export class DomainError extends Error {
  readonly code: string;
  constructor(code: string, cause?: unknown) {
    super(code);
    this.name = 'DomainError';
    this.code = code;
    if (cause !== undefined) (this as { cause?: unknown }).cause = cause;
  }
}

/** Lỗi UNIQUE của SQLite có nhắc tới `table.column` (cả expo-sqlite lẫn node:sqlite). */
export function isUniqueViolation(e: unknown, tableColumn: string): boolean {
  const msg = e instanceof Error ? e.message : String(e);
  return /UNIQUE constraint failed/i.test(msg) && msg.includes(tableColumn);
}

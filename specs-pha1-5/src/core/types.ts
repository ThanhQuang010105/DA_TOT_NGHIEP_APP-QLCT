// Kiểu cơ sở dùng chung (01-data-model.md §5). Hàm thuần, không phụ thuộc gì.
declare const vndBrand: unique symbol;
declare const isoDateBrand: unique symbol;
declare const isoTimestampBrand: unique symbol;

export type Vnd = number & { readonly [vndBrand]: true };
export type IsoDate = string & { readonly [isoDateBrand]: true };
export type IsoTimestamp = string & { readonly [isoTimestampBrand]: true };
export type Id = string;

export const MAX_AMOUNT = 99_999_999_999 as Vnd;

/** Tạo Vnd; ném RangeError('VND_NOT_INTEGER') nếu không phải số nguyên an toàn. */
export function vnd(n: number): Vnd {
  if (!Number.isSafeInteger(n)) throw new RangeError('VND_NOT_INTEGER');
  return n as Vnd;
}

export type WalletType = 'cash' | 'bank' | 'e_wallet';
export type CategoryKind = 'expense' | 'income';
export type TransactionKind = 'expense' | 'income' | 'transfer_out' | 'transfer_in';
export type TransactionSource = 'manual' | 'recurring' | 'chat' | 'voice' | 'ocr' | 'notification';
export type BudgetPeriod = 'week' | 'month';
export type ReportPeriod = 'week' | 'month' | 'year';
export type Frequency = 'weekly' | 'monthly' | 'yearly';
export type RecurringMode = 'auto' | 'remind';
export type ContributionKind = 'deposit' | 'withdraw';
export type AlertLevel = 'warn' | 'over';

export interface DateRange {
  from: IsoDate;
  to: IsoDate; // hai đầu đều tính
}

export interface Clock {
  now(): IsoTimestamp; // UTC, có mili giây
  today(): IsoDate; // ngày địa phương Asia/Ho_Chi_Minh (UTC+7)
}
export interface IdGenerator {
  next(): Id;
}

export type SettingKey =
  | 'onboarded'
  | 'default_wallet_id'
  | 'budget_alerts_enabled'
  | 'bill_reminders_enabled'
  | 'reminder_hour'
  | 'last_recurring_run_on';
export interface SettingsStore {
  get(key: SettingKey): Promise<string | null>;
  set(key: SettingKey, value: string): Promise<void>;
}

export type FieldError = { code: string; message: string };
export type AppError = {
  code: string;
  message: string;
  field?: string;
  fields?: Record<string, FieldError>; // dùng khi code = 'VALIDATION_FAILED'
};
export type Result<T> = { ok: true; value: T } | { ok: false; error: AppError };

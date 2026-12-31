import { t, type ViKey } from '@/core/i18n/vi';
import { validateAmount } from '@/core/money';
import { validateIsoDateForEntry } from '@/core/date';
import { MAX_TAGS_PER_TRANSACTION } from '@/core/palette';
import { normalizeNameKey, normalizeTagName, validateTagName } from '@/core/text';
import type { IsoDate } from '@/core/types';
import type { CreateTransactionInput, FieldErrors, ValidationContext } from '../types';

export const NOTE_MAX = 200;

const err = (code: string) => ({ code, message: t(`error.${code}` as ViKey) });

/** Cắt đầu cuối; rỗng → null (BR-F01-06). */
export function normalizeNote(note: string | null): string | null {
  const n = (note ?? '').trim();
  return n === '' ? null : n;
}

/**
 * Chuẩn hóa danh sách thẻ (BR-F01-07): bỏ thẻ rỗng sau chuẩn hóa không được (vẫn là lỗi), trùng theo
 * name_key tính một, giữ cách viết của lần xuất hiện đầu tiên.
 */
export function normalizeTagList(names: readonly string[]): { name: string; nameKey: string }[] {
  const seen = new Set<string>();
  const out: { name: string; nameKey: string }[] = [];
  for (const raw of names) {
    const name = normalizeTagName(raw);
    const nameKey = normalizeNameKey(name);
    if (seen.has(nameKey)) continue;
    seen.add(nameKey);
    out.push({ name, nameKey });
  }
  return out;
}

export function validateTransactionDraft(
  d: Omit<CreateTransactionInput, 'id'>,
  ctx: ValidationContext,
): FieldErrors {
  const errors: FieldErrors = {};

  const amountErr = validateAmount(d.amount);
  if (amountErr) errors.amount = amountErr;

  // Hạng mục (BR-F01-04). Khi sửa, được giữ nguyên hạng mục đã lưu trữ.
  if (d.categoryId === null) errors.categoryId = err('CATEGORY_REQUIRED');
  else if (ctx.category === null) errors.categoryId = err('CATEGORY_NOT_FOUND');
  else if (ctx.category.kind !== d.kind) errors.categoryId = err('CATEGORY_KIND_MISMATCH');
  else if (ctx.category.archived && ctx.existing?.categoryId !== d.categoryId) {
    errors.categoryId = err('CATEGORY_ARCHIVED');
  }

  // Ví (BR-F01-05)
  if (d.walletId === null) errors.walletId = err('WALLET_REQUIRED');
  else if (ctx.wallet === null) errors.walletId = err('WALLET_NOT_FOUND');
  else if (ctx.wallet.archived && ctx.existing?.walletId !== d.walletId) errors.walletId = err('WALLET_ARCHIVED');

  // Ngày (BR-F01-03)
  const dateCode = validateIsoDateForEntry(d.occurredOn, ctx.today);
  if (dateCode) errors.occurredOn = err(dateCode);

  // Ghi chú (BR-F01-06)
  const note = normalizeNote(d.note);
  if (note !== null && [...note].length > NOTE_MAX) errors.note = err('NOTE_TOO_LONG');

  // Thẻ (BR-F01-07): lỗi tên thẻ đầu tiên thắng; sau đó mới đếm số thẻ khác nhau.
  for (const raw of d.tagNames) {
    const code = validateTagName(raw);
    if (code) {
      errors.tagNames = err(code);
      break;
    }
  }
  if (!errors.tagNames && normalizeTagList(d.tagNames).length > MAX_TAGS_PER_TRANSACTION) {
    errors.tagNames = err('TAG_TOO_MANY');
  }

  return errors;
}

/**
 * Kiểm tra nhanh điều kiện kích hoạt nút xác nhận giao dịch (kịch bản A1):
 * số tiền nguyên dương hợp lệ (`> 0đ`), đã chọn danh mục, nguồn tiền và ngày giao dịch hợp lệ.
 */
/**
 * Lời nhắc hiện ngay dưới ô ngày khi nút Lưu bị tắt vì ngày sai (không phải chờ bấm Lưu).
 * Chỉ báo khi đã gõ đủ 10 ký tự để không nhắc lỗi khi người dùng còn đang gõ dở.
 */
export function liveDateMessage(value: string, today: IsoDate): string | undefined {
  if (value.length < 10) return undefined;
  const code = validateIsoDateForEntry(value, today);
  return code ? t(`error.${code}` as ViKey) : undefined;
}

export function canSubmitTransactionDraft(
  d: Pick<CreateTransactionInput, 'amount' | 'categoryId' | 'walletId' | 'occurredOn'>,
  today: IsoDate,
): boolean {
  if (validateAmount(d.amount) !== null) return false;
  if (d.categoryId === null || d.categoryId === '') return false;
  if (d.walletId === null || d.walletId === '') return false;
  if (validateIsoDateForEntry(d.occurredOn, today) !== null) return false;
  return true;
}

export interface ExpenseBalanceCheck {
  insufficient: boolean;
  available: number;
  shortfall: number;
}

/**
 * Kiểm tra giao dịch chi trên biểu mẫu có vượt quá số dư khả dụng của ví đang chọn hay không.
 * Khi sửa cùng một ví chi, cộng hoàn lại số tiền cũ trước khi đối chiếu với số tiền mới.
 */
export function checkExpenseBalanceForForm(input: {
  kind: 'expense' | 'income';
  amount: number | null;
  walletId: string | null;
  walletBalance: number | null;
  editing: boolean;
  initialKind?: 'expense' | 'income';
  initialWalletId?: string | null;
  initialAmount?: number | null;
}): ExpenseBalanceCheck {
  if (input.kind !== 'expense' || !input.walletId || input.walletBalance === null) {
    return { insufficient: false, available: input.walletBalance ?? 0, shortfall: 0 };
  }
  const refundOriginal =
    input.editing &&
    input.initialKind === 'expense' &&
    input.initialWalletId === input.walletId &&
    typeof input.initialAmount === 'number' &&
    input.initialAmount > 0
      ? input.initialAmount
      : 0;
  const available = input.walletBalance + refundOriginal;
  if (input.amount === null || input.amount <= 0) {
    return { insufficient: false, available, shortfall: 0 };
  }
  if (input.amount > available) {
    return { insufficient: true, available, shortfall: input.amount - available };
  }
  return { insufficient: false, available, shortfall: 0 };
}

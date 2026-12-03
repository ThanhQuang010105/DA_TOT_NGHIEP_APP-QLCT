import { MAX_AMOUNT, vnd, type FieldError, type TransactionKind } from './types';
import { t } from './i18n/vi';

export { vnd };

/** Lọc chữ số; chuỗi rỗng sau khi lọc → null. Giới hạn trên/dưới do logic kiểm tra. */
export function parseAmountText(text: string): number | null {
  const digits = text.replace(/\D/g, '');
  if (digits === '') return null;
  const n = Number(digits);
  // Chuỗi quá dài vượt số nguyên an toàn: trả giá trị lớn để validateAmount báo AMOUNT_TOO_LARGE.
  return Number.isSafeInteger(n) ? n : Number.MAX_SAFE_INTEGER;
}

export function validateAmount(n: number | null): FieldError | null {
  if (n === null) return { code: 'AMOUNT_REQUIRED', message: t('error.AMOUNT_REQUIRED') };
  if (!Number.isInteger(n) || n <= 0) return { code: 'AMOUNT_NOT_POSITIVE', message: t('error.AMOUNT_NOT_POSITIVE') };
  if (n > MAX_AMOUNT) return { code: 'AMOUNT_TOO_LARGE', message: t('error.AMOUNT_TOO_LARGE') };
  return null;
}

function groupThousands(abs: number): string {
  return String(abs).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Số có dấu chấm ngăn nghìn, không hậu tố; dùng khi đang gõ ở ô tiền (REQ-FMT-02). */
export function formatAmountDigits(n: number): string {
  return groupThousands(Math.abs(n));
}

/** `1.234.567đ`; số âm có dấu `-` ASCII. */
export function formatVnd(n: number): string {
  return (n < 0 ? '-' : '') + groupThousands(Math.abs(n)) + 'đ';
}

/** Chi và chuyển đi → `-`, thu và chuyển đến → `+`; `n` luôn dương. */
export function formatSignedVnd(kind: TransactionKind, n: number): string {
  const sign = kind === 'expense' || kind === 'transfer_out' ? '-' : '+';
  return sign + groupThousands(Math.abs(n)) + 'đ';
}

/** Phần mười của phần trăm → `61,5%`. */
export function formatTenths(tenths: number): string {
  const whole = Math.floor(tenths / 10);
  return `${whole},${tenths - whole * 10}%`;
}

export function validateInitialBalance(
  n: number | null,
): 'WALLET_BALANCE_INVALID' | 'WALLET_BALANCE_TOO_LARGE' | null {
  if (n === null) return null;
  if (!Number.isInteger(n) || n < 0) return 'WALLET_BALANCE_INVALID';
  if (n > MAX_AMOUNT) return 'WALLET_BALANCE_TOO_LARGE';
  return null;
}

export function computeBalance(
  initialBalance: number,
  f: { income: number; expense: number; transferIn: number; transferOut: number },
): number {
  return initialBalance + f.income + f.transferIn - f.expense - f.transferOut;
}

export function computeTotal(items: readonly { balance: number }[]): number {
  return items.reduce((sum, it) => sum + it.balance, 0);
}

/** Phần trăm thay đổi, làm tròn nửa ra xa số 0 (BR-F05-05). `previous = 0` → null. */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  const diff = current - previous;
  const mag = Math.floor((Math.abs(diff) * 200 + previous) / (2 * previous));
  return mag === 0 ? 0 : diff < 0 ? -mag : mag;
}

/** Tỷ trọng theo phần mười, làm tròn nửa lên (BR-F05-06). */
export function percentTenths(part: number, sum: number): number {
  return Math.floor((part * 2000 + sum) / (2 * sum));
}

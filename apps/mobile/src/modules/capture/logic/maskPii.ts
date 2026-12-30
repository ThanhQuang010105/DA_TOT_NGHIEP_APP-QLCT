import type { RedactionSummary } from '../types';

const BALANCE_SEGMENT_RE =
  /(?:\b(?:số\s*dư(?:\s*(?:hiện\s*tại|khả\s*dụng|tk|tài\s*khoản|mới|cuối))?|so\s*du(?:\s*(?:hien\s*tai|kha\s*dung|tk|tai\s*khoan|moi|cuoi))?|sd(?:\s*(?:hien\s*tai|kha\s*dung|mới|moi|cuối|cuoi))?|avail(?:able)?\s*bal(?:ance)?|balance)\b)\s*[:=\-]?\s*[+-]?\s*\d(?:[\d.,\s]{0,20}\d)?\s*(?:vnđ|vnd|đ|d\b)?\.?/giu;

const LABELED_ACCOUNT_RE =
  /\b(stk|số\s*tk|so\s*tk|tk\s*thanh\s*toán|tk\s*ngân\s*hàng|tk|tài\s*khoản|tai\s*khoan|thẻ|the|card|a\/c|acct)\s*([:#\-]?\s*)((?:[*xX•\d]{4}[\s-]){2,4}[*xX•\d]{3,6}|[*xX•\d]{5,24})/giu;

const PHONE_NUMBER_RE =
  /(?<![A-Za-z0-9])(?:\+?84[\s.-]?|0)(?:3|5|7|8|9)\d(?:[\s.-]?\d){7}(?!\d)/g;

const STANDALONE_ACCOUNT_RE =
  /(?<![A-Za-z\d.,/:-])(\d{9,19})(?![\d.,/:-]|\s*(?:vnđ|vnd|đ|d\b|k\b|tr\b|triệu|trieu|ngàn|ngan|nghìn|nghin))/giu;

function maskDigitsKeepLast4(raw: string): { masked: string; changed: boolean } {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 5) {
    return { masked: raw, changed: false };
  }
  const hasMaskPrefix = /[*xX•]/.test(raw);
  if (hasMaskPrefix && digits.length <= 4) {
    return { masked: raw, changed: false };
  }
  return { masked: `***${digits.slice(-4)}`, changed: true };
}

function normalizeWhitespacePreserveLines(input: string): string {
  return input
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line, idx, arr) => line.length > 0 || (idx > 0 && arr[idx - 1].length > 0))
    .join('\n')
    .trim();
}

/**
 * Che thông tin nhạy cảm (PII) ngay trên thiết bị trước khi gửi văn bản qua mạng:
 * - Xóa các cụm/dòng chứa số dư tài khoản (`SD:`, `Số dư:`, `Balance:`...).
 * - Xóa số điện thoại Việt Nam (`09...`, `+84...`).
 * - Rút gọn số tài khoản/số thẻ về dạng `***XXXX` (giữ 4 số cuối).
 * - Giữ nguyên số tiền giao dịch, ngày giờ, nội dung nơi mua và mã tham chiếu (`FT...`/`GD...`).
 */
export function maskSensitiveText(raw: string): RedactionSummary {
  let masked = normalizeWhitespacePreserveLines(raw);
  let strippedBalances = 0;
  let strippedPhones = 0;
  let maskedAccounts = 0;

  masked = masked.replace(BALANCE_SEGMENT_RE, () => {
    strippedBalances += 1;
    return '';
  });

  masked = masked.replace(LABELED_ACCOUNT_RE, (full, label: string, sep: string, value: string) => {
    const trimmedVal = value.trimEnd();
    // Nếu ngay sau nhãn TK là số tiền có đơn vị (ví dụ "TK -150,000VND"), không coi là số tài khoản.
    if (/^[+-]/.test(trimmedVal)) return full;
    if (/(?:vnđ|vnd|đ|k|tr)$/i.test(trimmedVal)) return full;
    // Giữ lại dấu cách/ký tự phân cách phía sau khi rút gọn.
    const trailing = value.slice(trimmedVal.length);
    const { masked: accountMasked, changed } = maskDigitsKeepLast4(trimmedVal);
    if (!changed) return full;
    maskedAccounts += 1;
    return `${label}${sep}${accountMasked}${trailing}`;
  });

  masked = masked.replace(PHONE_NUMBER_RE, () => {
    strippedPhones += 1;
    return '[SDT_DA_AN]';
  });

  masked = masked.replace(STANDALONE_ACCOUNT_RE, (full, digits: string, offset: number, source: string) => {
    // Tránh che nhầm mã tham chiếu ngân hàng có tiền tố chữ/số hoặc số tiền có dấu +/-
    const prev = source.slice(Math.max(0, offset - 3), offset);
    if (/[A-Za-z][+-]?$/.test(prev)) return full;
    if (prev.endsWith('-') || prev.endsWith('+')) return full;
    const { masked: accountMasked, changed } = maskDigitsKeepLast4(digits);
    if (!changed) return full;
    maskedAccounts += 1;
    return accountMasked;
  });

  masked = normalizeWhitespacePreserveLines(masked)
    .replace(/\s+\./g, '.')
    .replace(/\.\s*\./g, '.')
    .replace(/,\s*,/g, ',');

  return {
    masked,
    hadRedactions: maskedAccounts > 0 || strippedBalances > 0 || strippedPhones > 0,
    maskedAccounts,
    strippedBalances,
    strippedPhones,
  };
}

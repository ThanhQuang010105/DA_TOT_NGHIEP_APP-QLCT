// Chuẩn hóa và kiểm tra chữ (F02 §7). Hàm thuần.
export const CATEGORY_NAME_MAX = 30;
export const TAG_NAME_MAX = 20;

/** NFC, cắt đầu cuối, gộp khoảng trắng liên tiếp. */
export function normalizeDisplayName(s: string): string {
  return s.normalize('NFC').trim().replace(/\s+/g, ' ');
}

export function normalizeNameKey(s: string): string {
  return normalizeDisplayName(s).toLowerCase();
}

/** NFC, cắt, bỏ mọi `#` ở đầu, cắt lại, gộp khoảng trắng. */
export function normalizeTagName(s: string): string {
  return normalizeDisplayName(s.normalize('NFC').trim().replace(/^#+/, ''));
}

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

/** Nhận tên đã chuẩn hóa (hoặc chưa; hàm tự chuẩn hóa trước khi kiểm tra). */
export function validateTagName(
  s: string,
): 'TAG_NAME_REQUIRED' | 'TAG_NAME_TOO_LONG' | 'TAG_NAME_INVALID' | null {
  const name = normalizeTagName(s);
  if (name === '') return 'TAG_NAME_REQUIRED';
  if ([...name].length > TAG_NAME_MAX) return 'TAG_NAME_TOO_LONG';
  if (name.includes(',') || name.includes('#') || CONTROL_CHARS.test(name)) return 'TAG_NAME_INVALID';
  return null;
}

export function validateCategoryName(s: string): 'CATEGORY_NAME_REQUIRED' | 'CATEGORY_NAME_TOO_LONG' | null {
  const name = normalizeDisplayName(s);
  if (name === '') return 'CATEGORY_NAME_REQUIRED';
  if ([...name].length > CATEGORY_NAME_MAX) return 'CATEGORY_NAME_TOO_LONG';
  return null;
}

/** Sắp xếp tiếng Việt (DEC-41). Không có Intl thì so sánh theo name_key. */
export function compareNamesVi(a: string, b: string): number {
  if (typeof Intl === 'undefined' || typeof a.localeCompare !== 'function') {
    const ka = normalizeNameKey(a);
    const kb = normalizeNameKey(b);
    return ka < kb ? -1 : ka > kb ? 1 : 0;
  }
  return a.localeCompare(b, 'vi');
}

// Hằng số biểu tượng và màu (F02 §3.3). `ui` ánh xạ khóa biểu tượng sang biểu tượng thật (PRP-04).
export const ICON_KEYS = [
  'utensils', 'bike', 'home', 'receipt', 'shopping-bag', 'gamepad', 'heart-pulse', 'book', 'gift', 'ellipsis',
  'wallet', 'award', 'briefcase', 'users', 'trending-up',
  'coffee', 'car', 'plane', 'phone', 'paw-print', 'shirt', 'music', 'baby', 'graduation-cap', 'piggy-bank', 'zap', 'wifi',
] as const;

export const COLOR_PALETTE = [
  '#F57C00', '#1976D2', '#6D4C41', '#0097A7', '#C2185B', '#7B1FA2', '#D32F2F', '#303F9F', '#E64A19', '#616161',
  '#2E7D32', '#388E3C', '#00796B', '#689F38', '#0288D1',
] as const;

export const MAX_ACTIVE_CATEGORIES_PER_KIND = 50; // dự kiến
export const MAX_TAGS_PER_TRANSACTION = 5; // dự kiến (DEC-13)
export const TAG_SUGGESTION_LIMIT = 8; // dự kiến

export function isValidIconKey(s: string): boolean {
  return (ICON_KEYS as readonly string[]).includes(s);
}

/** Trả mã màu chữ hoa nếu thuộc bảng màu, nếu không null. */
export function normalizeColor(s: string): string | null {
  const up = s.trim().toUpperCase();
  return (COLOR_PALETTE as readonly string[]).includes(up) ? up : null;
}

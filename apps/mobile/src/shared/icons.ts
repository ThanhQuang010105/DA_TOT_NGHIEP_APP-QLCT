import type { IconName } from './Icon';

export type { IconName };
/** Giữ tên cũ cho mã đã dùng. */
export type IoniconName = IconName;

/** Ánh xạ 27 khóa biểu tượng của hạng mục (F02 §3.3) sang biểu tượng Material (PRP-04, GUI.md). */
const MAP: Record<string, IconName> = {
  utensils: 'restaurant',
  bike: 'directions-bike',
  home: 'home',
  receipt: 'receipt-long',
  'shopping-bag': 'shopping-bag',
  gamepad: 'sports-esports',
  'heart-pulse': 'favorite',
  book: 'menu-book',
  gift: 'redeem',
  ellipsis: 'more-horiz',
  wallet: 'account-balance-wallet',
  award: 'workspace-premium',
  briefcase: 'work',
  users: 'groups',
  'trending-up': 'trending-up',
  coffee: 'local-cafe',
  car: 'directions-car',
  plane: 'flight',
  phone: 'smartphone',
  'paw-print': 'pets',
  shirt: 'checkroom',
  music: 'music-note',
  baby: 'child-care',
  'graduation-cap': 'school',
  'piggy-bank': 'savings',
  zap: 'bolt',
  wifi: 'wifi',
};

export function categoryIcon(key: string): IconName {
  return MAP[key] ?? 'more-horiz';
}

/** Biểu tượng loại ví (F03 §3.1). */
export function walletTypeIcon(type: 'cash' | 'bank' | 'e_wallet'): IconName {
  return type === 'cash' ? 'payments' : type === 'bank' ? 'account-balance' : 'smartphone';
}

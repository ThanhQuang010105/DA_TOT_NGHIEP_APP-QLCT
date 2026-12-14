import { t, type ViKey } from '@/core/i18n/vi';
import { isValidIconKey, normalizeColor } from '@/core/palette';
import { normalizeDisplayName, normalizeNameKey, validateCategoryName } from '@/core/text';
import type { FieldError, TransactionKind } from '@/core/types';
import type { UpdateCategoryInput } from '../types';

export interface CategoryFieldErrors {
  name?: FieldError;
  icon?: FieldError;
  color?: FieldError;
}
export interface ValidCategoryValue {
  name: string;
  nameKey: string;
  icon: string;
  color: string;
}

const fe = (code: string): FieldError => ({ code, message: t(`error.${code}` as ViKey) });

export function validateCategoryDraft(d: UpdateCategoryInput): {
  errors: CategoryFieldErrors;
  value: ValidCategoryValue | null;
} {
  const errors: CategoryFieldErrors = {};
  const nameCode = validateCategoryName(d.name);
  if (nameCode) errors.name = fe(nameCode);
  if (!isValidIconKey(d.icon)) errors.icon = fe('CATEGORY_ICON_INVALID');
  const color = normalizeColor(d.color);
  if (color === null) errors.color = fe('CATEGORY_COLOR_INVALID');

  if (Object.keys(errors).length > 0 || color === null) return { errors, value: null };
  const name = normalizeDisplayName(d.name);
  return { errors, value: { name, nameKey: normalizeNameKey(name), icon: d.icon, color } };
}

/** Chỉ giao dịch Chi hoặc Thu mới hỗ trợ đổi danh mục nhanh (AC-F02-11, BR-F02-14). */
export function canQuickChangeCategory(kind: TransactionKind): boolean {
  return kind === 'expense' || kind === 'income';
}

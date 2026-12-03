import { t, type ViKey } from '@/core/i18n/vi';
import { MAX_AMOUNT, type FieldError } from '@/core/types';
import type { BudgetFieldErrors, CreateBudgetInput } from '../types';

export interface BudgetValidationContext {
  category: { kind: 'expense' | 'income'; archived: boolean } | null; // null = không tìm thấy
  exists: boolean; // đã có ngân sách cùng (hạng mục, kỳ)
}

const fe = (code: string, key: ViKey = `error.${code}` as ViKey): FieldError => ({ code, message: t(key) });

export function validateLimit(n: number | null): FieldError | null {
  if (n === null) return fe('BUDGET_LIMIT_REQUIRED');
  if (!Number.isInteger(n) || n <= 0) return fe('BUDGET_LIMIT_NOT_POSITIVE');
  if (n > MAX_AMOUNT) return fe('BUDGET_LIMIT_TOO_LARGE');
  return null;
}

export function validateBudgetDraft(
  d: Omit<CreateBudgetInput, 'id'>,
  ctx: BudgetValidationContext,
): BudgetFieldErrors {
  const errors: BudgetFieldErrors = {};

  if (d.categoryId === null) errors.categoryId = fe('BUDGET_CATEGORY_REQUIRED');
  else if (ctx.category === null) errors.categoryId = fe('CATEGORY_NOT_FOUND');
  else if (ctx.category.kind !== 'expense') errors.categoryId = fe('CATEGORY_KIND_MISMATCH', 'error.BUDGET_CATEGORY_KIND');
  else if (ctx.category.archived) errors.categoryId = fe('CATEGORY_ARCHIVED', 'error.BUDGET_CATEGORY_ARCHIVED');
  else if (ctx.exists) errors.categoryId = fe('BUDGET_EXISTS');

  if (d.period !== 'week' && d.period !== 'month') errors.period = fe('BUDGET_PERIOD_INVALID');

  const limitErr = validateLimit(d.limitAmount);
  if (limitErr) errors.limitAmount = limitErr;

  return errors;
}

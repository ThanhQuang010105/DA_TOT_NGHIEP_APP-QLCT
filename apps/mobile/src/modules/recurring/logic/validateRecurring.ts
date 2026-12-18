import { addDays, isIsoDate } from '@/core/date';
import { t, type ViKey } from '@/core/i18n/vi';
import { validateAmount } from '@/core/money';
import { START_MAX_FUTURE_DAYS, START_MAX_PAST_DAYS } from '@/core/recurrence';
import { normalizeDisplayName } from '@/core/text';
import type { FieldError } from '@/core/types';
import type { CreateRecurringInput, RecurringFieldErrors, RecurringValidationContext } from '../types';

const NAME_MAX = 40;
const NOTE_MAX = 200;
const fe = (code: string): FieldError => ({ code, message: t(`error.${code}` as ViKey) });

export function validateRecurringDraft(
  d: Omit<CreateRecurringInput, 'id'>,
  ctx: RecurringValidationContext,
): RecurringFieldErrors {
  const errors: RecurringFieldErrors = {};

  const name = normalizeDisplayName(d.name);
  if (name === '') errors.name = fe('RECURRING_NAME_REQUIRED');
  else if ([...name].length > NAME_MAX) errors.name = fe('RECURRING_NAME_TOO_LONG');

  if (d.walletId === null) errors.walletId = fe('WALLET_REQUIRED');
  else if (ctx.wallet === null) errors.walletId = fe('WALLET_NOT_FOUND');
  else if (ctx.wallet.archived && ctx.existing?.walletId !== d.walletId) errors.walletId = fe('WALLET_ARCHIVED');

  if (d.categoryId === null) errors.categoryId = fe('CATEGORY_REQUIRED');
  else if (ctx.category === null) errors.categoryId = fe('CATEGORY_NOT_FOUND');
  else if (ctx.category.kind !== d.kind) errors.categoryId = fe('CATEGORY_KIND_MISMATCH');
  else if (ctx.category.archived && ctx.existing?.categoryId !== d.categoryId) errors.categoryId = fe('CATEGORY_ARCHIVED');

  const amountErr = validateAmount(d.amount);
  if (amountErr) errors.amount = amountErr;

  const note = (d.note ?? '').trim();
  if ([...note].length > NOTE_MAX) errors.note = fe('NOTE_TOO_LONG');

  if (d.frequency !== 'weekly' && d.frequency !== 'monthly' && d.frequency !== 'yearly') {
    errors.frequency = fe('RECURRING_FREQUENCY_INVALID');
  }

  // Ngày bắt đầu: từ hôm nay − 366 ngày đến hôm nay + 3.650 ngày (dự kiến)
  const startValid = isIsoDate(d.startOn);
  if (!startValid) errors.startOn = fe('DATE_INVALID');
  else if (d.startOn < addDays(ctx.today, -START_MAX_PAST_DAYS)) errors.startOn = fe('RECURRING_START_TOO_OLD');
  else if (d.startOn > addDays(ctx.today, START_MAX_FUTURE_DAYS)) errors.startOn = fe('RECURRING_START_TOO_FAR');

  if (d.endOn !== null) {
    if (!isIsoDate(d.endOn)) errors.endOn = fe('DATE_INVALID');
    else if (startValid && d.endOn < d.startOn) errors.endOn = fe('RECURRING_END_BEFORE_START');
  }

  if (d.mode !== 'auto' && d.mode !== 'remind') errors.mode = fe('RECURRING_MODE_INVALID');
  else if (
    d.mode === 'remind' &&
    (!Number.isInteger(d.remindDaysBefore) || d.remindDaysBefore < 0 || d.remindDaysBefore > 7)
  ) {
    errors.remindDaysBefore = fe('RECURRING_REMIND_INVALID'); // 'auto' bỏ qua trường này, lưu 1
  }

  return errors;
}

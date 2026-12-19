import { addDays, isIsoDate, MIN_ENTRY_DATE, validateIsoDateForEntry } from '@/core/date';
import { GOAL_DEADLINE_MAX_DAYS } from '@/core/goal';
import { t, tf, type ViKey } from '@/core/i18n/vi';
import { formatVnd, validateAmount } from '@/core/money';
import { normalizeDisplayName } from '@/core/text';
import { MAX_AMOUNT, type FieldError, type IsoDate } from '@/core/types';
import type {
  ContributionFieldErrors,
  CreateContributionInput,
  CreateGoalInput,
  GoalFieldErrors,
} from '../types';

const NAME_MAX = 40;
const NOTE_MAX = 200;
const fe = (code: string): FieldError => ({ code, message: t(`error.${code}` as ViKey) });

export function validateGoalDraft(
  d: Omit<CreateGoalInput, 'id'>,
  ctx: { today: IsoDate; existing?: { deadlineOn: IsoDate; startOn?: IsoDate } },
): GoalFieldErrors {
  const errors: GoalFieldErrors = {};

  const name = normalizeDisplayName(d.name);
  if (name === '') errors.name = fe('GOAL_NAME_REQUIRED');
  else if ([...name].length > NAME_MAX) errors.name = fe('GOAL_NAME_TOO_LONG');

  if (d.targetAmount === null) errors.targetAmount = fe('GOAL_TARGET_REQUIRED');
  else if (!Number.isInteger(d.targetAmount) || d.targetAmount <= 0) errors.targetAmount = fe('GOAL_TARGET_NOT_POSITIVE');
  else if (d.targetAmount > MAX_AMOUNT) errors.targetAmount = fe('GOAL_TARGET_TOO_LARGE');

  // Ngày bắt đầu: ngày thật, từ 2000-01-01, không được trước hôm nay khi tạo mới hoặc khi ĐỔI ngày bắt đầu
  const startValid = isIsoDate(d.startOn);
  const startUnchanged =
    ctx.existing !== undefined && (ctx.existing.startOn === undefined || ctx.existing.startOn === d.startOn);
  if (!startValid) errors.startOn = fe('DATE_INVALID');
  else if (d.startOn < MIN_ENTRY_DATE) errors.startOn = fe('DATE_TOO_OLD');
  else if (!startUnchanged && d.startOn < ctx.today) errors.startOn = fe('GOAL_START_IN_PAST');

  // Thời hạn: chỉ phải "sau hôm nay" khi tạo hoặc khi ĐỔI (BR-F07-02)
  const deadlineValid = isIsoDate(d.deadlineOn);
  const unchanged = ctx.existing !== undefined && ctx.existing.deadlineOn === d.deadlineOn;
  if (!deadlineValid) errors.deadlineOn = fe('DATE_INVALID');
  else if (!unchanged) {
    if (d.deadlineOn <= ctx.today) errors.deadlineOn = fe('GOAL_DEADLINE_NOT_FUTURE');
    else if (d.deadlineOn > addDays(ctx.today, GOAL_DEADLINE_MAX_DAYS)) errors.deadlineOn = fe('GOAL_DEADLINE_TOO_FAR');
  }

  if (startValid && deadlineValid && !errors.startOn && !errors.deadlineOn && d.startOn >= d.deadlineOn) {
    errors.startOn = fe('GOAL_START_AFTER_DEADLINE');
  }

  if (d.period !== 'week' && d.period !== 'month') errors.period = fe('GOAL_PERIOD_INVALID');
  return errors;
}

export function validateContributionDraft(
  d: Omit<CreateContributionInput, 'id' | 'goalId'>,
  ctx: { today: IsoDate; saved: number },
): ContributionFieldErrors {
  const errors: ContributionFieldErrors = {};

  const amountErr = validateAmount(d.amount);
  if (amountErr) errors.amount = amountErr;
  else if (d.kind === 'withdraw' && d.amount! > ctx.saved) {
    errors.amount = {
      code: 'GOAL_WITHDRAW_EXCEEDS',
      message: tf('error.GOAL_WITHDRAW_EXCEEDS', { saved: formatVnd(ctx.saved) }),
    };
  }

  const dateCode = validateIsoDateForEntry(d.contributedOn, ctx.today);
  if (dateCode) errors.contributedOn = fe(dateCode);

  const note = (d.note ?? '').trim();
  if ([...note].length > NOTE_MAX) errors.note = fe('NOTE_TOO_LONG');
  return errors;
}

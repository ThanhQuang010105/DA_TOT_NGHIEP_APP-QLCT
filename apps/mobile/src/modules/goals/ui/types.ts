import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { BudgetPeriod, IsoDate } from '@/core/types';
import type { Tone } from '@/shared/theme';
import type { GoalProgress, GoalService } from '../types';

/** Gói dịch vụ cấp cho `ui` của goals (do app/ ghép). */
export interface GoalUi {
  goals: GoalService;
  newId: () => string;
  today: () => IsoDate;
}

export const goalPeriodWord = (period: BudgetPeriod): string =>
  t(period === 'week' ? 'goal.period.week' : 'goal.period.month');

export const goalTone = (p: GoalProgress): Tone =>
  p.status === 'achieved' ? 'success' : p.status === 'overdue' ? 'danger' : 'primary';

export const goalRequiredText = (p: GoalProgress): string => {
  if (p.status === 'achieved') return t('goal.required.achieved');
  if (p.status === 'overdue' && p.remaining > 0) {
    return tf('goal.required.overdue', { remaining: formatVnd(p.remaining) });
  }
  if (p.periodsLeft === 0 && p.remaining > 0) {
    return tf('goal.required.now', { amount: formatVnd(p.requiredPerPeriod) });
  }
  return tf('goal.required.perPeriod', {
    amount: formatVnd(p.requiredPerPeriod),
    period: goalPeriodWord(p.goal.period),
  });
};

export const goalDaysText = (p: GoalProgress): string =>
  p.daysLeft > 0
    ? tf('goal.days.left', { days: p.daysLeft })
    : p.daysLeft === 0
      ? t('goal.days.today')
      : tf('goal.days.overdue', { days: -p.daysLeft });

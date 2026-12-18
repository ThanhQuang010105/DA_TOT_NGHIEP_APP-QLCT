import { addDays } from '@/core/date';
import { tf } from '@/core/i18n/vi';
import {
  MAX_SCHEDULED_REMINDERS,
  REMINDER_LOOKAHEAD,
  nextOccurrence,
  reminderBody,
} from '@/core/recurrence';
import type { IsoDate } from '@/core/types';
import type { RecurringRule, ReminderPlan } from '../types';

/** Quy tắc remind còn hoạt động: chưa xóa, chưa tạm dừng, chưa kết thúc (BR-F06-09, 16). */
export function isActiveRemindRule(r: RecurringRule): boolean {
  if (r.mode !== 'remind' || r.deletedAt !== null || r.pausedAt !== null) return false;
  return !(r.endOn !== null && r.nextDueOn > r.endOn);
}

/**
 * Kế hoạch nhắc (BR-F06-16): tối đa 3 kỳ tới từ `nextDueOn` cho mỗi quy tắc, bỏ kỳ sau `endOn`,
 * bỏ kế hoạch đã qua (ngày bắn nhỏ hơn hôm nay, hoặc hôm nay mà giờ bắn không sau giờ hiện tại),
 * giữ tối đa 50 kế hoạch sớm nhất. Tắt nhắc → danh sách rỗng.
 */
export function buildReminderPlans(
  rules: RecurringRule[],
  p: { nowDate: IsoDate; nowHour: number; hour: number; enabled: boolean },
): ReminderPlan[] {
  if (!p.enabled) return [];
  const plans: ReminderPlan[] = [];

  for (const r of rules.filter(isActiveRemindRule)) {
    let dueOn = r.nextDueOn;
    for (let i = 0; i < REMINDER_LOOKAHEAD; i++) {
      if (r.endOn !== null && dueOn > r.endOn) break;
      const fireOn = addDays(dueOn, -r.remindDaysBefore);
      const passed = fireOn < p.nowDate || (fireOn === p.nowDate && p.hour <= p.nowHour);
      if (!passed) {
        plans.push({
          key: `bill:${r.id}:${dueOn}`,
          fireOn,
          hour: p.hour,
          title: tf('recurring.reminderTitle', { name: r.name }),
          body: reminderBody({ remindDaysBefore: r.remindDaysBefore, dueOn, amount: r.amount }),
        });
      }
      dueOn = nextOccurrence(r.startOn, r.frequency, dueOn);
    }
  }

  return plans
    .sort((a, b) => (a.fireOn < b.fireOn ? -1 : a.fireOn > b.fireOn ? 1 : a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
    .slice(0, MAX_SCHEDULED_REMINDERS);
}

import { addDays } from '@/core/date';
import type { IsoDate } from '@/core/types';
import type { TransactionListItem } from '../types';

export interface DateGroup {
  label: { kind: 'today' | 'yesterday' | 'date'; date: IsoDate };
  items: TransactionListItem[];
}

/** Nhóm các dòng liên tiếp cùng ngày, giữ nguyên thứ tự (BR-F01-15). */
export function groupByDate(items: TransactionListItem[], today: IsoDate): DateGroup[] {
  const yesterday = addDays(today, -1);
  const groups: DateGroup[] = [];
  for (const item of items) {
    const date = item.transaction.occurredOn;
    const last = groups[groups.length - 1];
    if (last && last.label.date === date) {
      last.items.push(item);
    } else {
      const kind = date === today ? 'today' : date === yesterday ? 'yesterday' : 'date';
      groups.push({ label: { kind, date }, items: [item] });
    }
  }
  return groups;
}

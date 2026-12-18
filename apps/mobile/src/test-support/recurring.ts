// Đối tượng giả cho test của module `recurring` (20 §2).
import type { Id, IsoDate, IsoTimestamp, Vnd } from '@/core/types';
import type {
  RecurringPatch,
  RecurringRepo,
  RecurringRule,
  ReminderPlan,
  ReminderScheduler,
} from '@/modules/recurring';
import { FIXED_NOW } from './fakes';

export function makeRule(p: Partial<RecurringRule> & { id: Id }): RecurringRule {
  return {
    name: 'Quy tắc',
    kind: 'expense',
    walletId: 'w_cash',
    categoryId: 'cat_housing',
    amount: 3_500_000 as Vnd,
    note: null,
    frequency: 'monthly',
    startOn: '2026-11-28' as IsoDate,
    endOn: null,
    mode: 'remind',
    remindDaysBefore: 2,
    nextDueOn: '2026-11-28' as IsoDate,
    pausedAt: null,
    deletedAt: null,
    createdAt: FIXED_NOW,
    updatedAt: FIXED_NOW,
    ...p,
  };
}

/** r1: Netflix, auto, hàng tháng từ 2026-08-31 (F06 §12.5). */
export const r1 = () =>
  makeRule({
    id: 'r1', name: 'Netflix', categoryId: 'cat_entertainment', amount: 260_000 as Vnd, startOn: '2026-08-31' as IsoDate,
    nextDueOn: '2026-08-31' as IsoDate, mode: 'auto', remindDaysBefore: 1,
  });
/** r2: Tiền nhà, remind, nhắc trước 2 ngày (F06 §12.6). */
export const r2 = () => makeRule({ id: 'r2', name: 'Tiền nhà' });

export class FakeRecurringRepo implements RecurringRepo {
  rows: RecurringRule[];
  countActiveOverride: number | null = null;
  forceDuplicate = false;
  /** Nhật ký thứ tự gọi, dùng để kiểm "ghi giao dịch trước, đặt con trỏ sau". */
  readonly log: string[];
  readonly nextDueCalls: { id: Id; nextDueOn: IsoDate }[] = [];
  readonly updateCalls: { id: Id; patch: RecurringPatch; nextDueOn: IsoDate | null }[] = [];
  readonly pausedCalls: { id: Id; pausedAt: IsoTimestamp | null; nextDueOn: IsoDate | null }[] = [];

  constructor(rows: RecurringRule[] = [], log: string[] = []) {
    this.rows = rows.map((r) => ({ ...r }));
    this.log = log;
  }
  async listAll() {
    return this.rows
      .filter((r) => r.deletedAt === null)
      .sort((a, b) => (a.nextDueOn < b.nextDueOn ? -1 : a.nextDueOn > b.nextDueOn ? 1 : a.id < b.id ? -1 : 1))
      .map((r) => ({ ...r }));
  }
  async findById(id: Id) {
    const r = this.rows.find((x) => x.id === id);
    return r ? { ...r } : null;
  }
  async countActive() {
    return this.countActiveOverride ?? this.rows.filter((r) => r.deletedAt === null).length;
  }
  async insert(row: RecurringRule) {
    if (this.forceDuplicate) return 'duplicate' as const;
    this.rows.push({ ...row });
    return 'created' as const;
  }
  async update(id: Id, patch: RecurringPatch, nextDueOn: IsoDate | null, updatedAt: IsoTimestamp) {
    this.updateCalls.push({ id, patch, nextDueOn });
    const r = this.rows.find((x) => x.id === id && x.deletedAt === null);
    if (!r) return false;
    Object.assign(r, patch, { updatedAt });
    if (nextDueOn) r.nextDueOn = nextDueOn;
    return true;
  }
  async updateNextDue(id: Id, nextDueOn: IsoDate, updatedAt: IsoTimestamp) {
    this.log.push(`updateNextDue:${id}:${nextDueOn}`);
    this.nextDueCalls.push({ id, nextDueOn });
    const r = this.rows.find((x) => x.id === id && x.deletedAt === null);
    if (!r) return false;
    r.nextDueOn = nextDueOn;
    r.updatedAt = updatedAt;
    return true;
  }
  async setPaused(id: Id, pausedAt: IsoTimestamp | null, nextDueOn: IsoDate | null, updatedAt: IsoTimestamp) {
    this.pausedCalls.push({ id, pausedAt, nextDueOn });
    const r = this.rows.find((x) => x.id === id && x.deletedAt === null);
    if (!r) return false;
    r.pausedAt = pausedAt;
    if (nextDueOn) r.nextDueOn = nextDueOn;
    r.updatedAt = updatedAt;
    return true;
  }
  async setDeleted(id: Id, deletedAt: IsoTimestamp, updatedAt: IsoTimestamp) {
    const r = this.rows.find((x) => x.id === id && x.deletedAt === null);
    if (!r) return false;
    r.deletedAt = deletedAt;
    r.updatedAt = updatedAt;
    return true;
  }
}

export class FakeScheduler implements ReminderScheduler {
  readonly calls: ReminderPlan[][] = [];
  async replaceAll(plans: ReminderPlan[]) {
    this.calls.push(plans);
  }
  get last() {
    return this.calls[this.calls.length - 1];
  }
}

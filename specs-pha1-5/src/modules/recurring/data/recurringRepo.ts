import { isUniqueViolation } from '@/core/errors';
import type { SqlDb } from '@/infra/sqlDb';
import type {
  CategoryKind,
  Frequency,
  IsoDate,
  IsoTimestamp,
  RecurringMode,
  Vnd,
} from '@/core/types';
import type { RecurringRepo, RecurringRule } from '../types';

interface RuleRow {
  id: string;
  name: string;
  kind: CategoryKind;
  wallet_id: string;
  category_id: string;
  amount: number;
  note: string | null;
  frequency: Frequency;
  start_on: string;
  end_on: string | null;
  mode: RecurringMode;
  remind_days_before: number;
  next_due_on: string;
  paused_at: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

const toRule = (r: RuleRow): RecurringRule => ({
  id: r.id,
  name: r.name,
  kind: r.kind,
  walletId: r.wallet_id,
  categoryId: r.category_id,
  amount: r.amount as Vnd,
  note: r.note,
  frequency: r.frequency,
  startOn: r.start_on as IsoDate,
  endOn: r.end_on as IsoDate | null,
  mode: r.mode,
  remindDaysBefore: r.remind_days_before,
  nextDueOn: r.next_due_on as IsoDate,
  pausedAt: r.paused_at as IsoTimestamp | null,
  deletedAt: r.deleted_at as IsoTimestamp | null,
  createdAt: r.created_at as IsoTimestamp,
  updatedAt: r.updated_at as IsoTimestamp,
});

export function createRecurringRepo(db: SqlDb): RecurringRepo {
  return {
    async listAll() {
      const rows = await db.getAllAsync<RuleRow>(
        'SELECT * FROM recurring_rules WHERE deleted_at IS NULL ORDER BY next_due_on, created_at, id',
      );
      return rows.map(toRule);
    },

    async findById(id) {
      const r = await db.getFirstAsync<RuleRow>('SELECT * FROM recurring_rules WHERE id = ?', [id]);
      return r ? toRule(r) : null;
    },

    async countActive() {
      const r = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM recurring_rules WHERE deleted_at IS NULL');
      return r?.n ?? 0;
    },

    async insert(row) {
      try {
        await db.runAsync(
          'INSERT INTO recurring_rules (id, name, kind, wallet_id, category_id, amount, note, frequency, start_on, end_on, ' +
            'mode, remind_days_before, next_due_on, paused_at, deleted_at, created_at, updated_at) ' +
            'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [
            row.id, row.name, row.kind, row.walletId, row.categoryId, row.amount, row.note, row.frequency,
            row.startOn, row.endOn, row.mode, row.remindDaysBefore, row.nextDueOn, row.pausedAt, row.deletedAt,
            row.createdAt, row.updatedAt,
          ],
        );
        return 'created';
      } catch (e) {
        if (isUniqueViolation(e, 'recurring_rules.id')) return 'duplicate';
        throw e;
      }
    },

    async update(id, patch, nextDueOn, updatedAt) {
      const res = await db.runAsync(
        'UPDATE recurring_rules SET name = ?, wallet_id = ?, category_id = ?, amount = ?, note = ?, frequency = ?, ' +
          'start_on = ?, end_on = ?, mode = ?, remind_days_before = ?, next_due_on = COALESCE(?, next_due_on), updated_at = ? ' +
          'WHERE id = ? AND deleted_at IS NULL',
        [
          patch.name, patch.walletId, patch.categoryId, patch.amount, patch.note, patch.frequency,
          patch.startOn, patch.endOn, patch.mode, patch.remindDaysBefore, nextDueOn, updatedAt, id,
        ],
      );
      return res.changes > 0;
    },

    async updateNextDue(id, nextDueOn, updatedAt) {
      const res = await db.runAsync(
        'UPDATE recurring_rules SET next_due_on = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL',
        [nextDueOn, updatedAt, id],
      );
      return res.changes > 0;
    },

    async setPaused(id, pausedAt, nextDueOn, updatedAt) {
      const res = await db.runAsync(
        'UPDATE recurring_rules SET paused_at = ?, next_due_on = COALESCE(?, next_due_on), updated_at = ? ' +
          'WHERE id = ? AND deleted_at IS NULL',
        [pausedAt, nextDueOn, updatedAt, id],
      );
      return res.changes > 0;
    },

    async setDeleted(id, deletedAt, updatedAt) {
      const res = await db.runAsync(
        'UPDATE recurring_rules SET deleted_at = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL',
        [deletedAt, updatedAt, id],
      );
      return res.changes > 0;
    },
  };
}

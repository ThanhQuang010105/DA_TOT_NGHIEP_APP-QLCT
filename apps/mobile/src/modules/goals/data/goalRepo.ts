import { isUniqueViolation } from '@/core/errors';
import type { SqlDb } from '@/infra/sqlDb';
import type { BudgetPeriod, ContributionKind, IsoDate, IsoTimestamp, Vnd } from '@/core/types';
import type { Goal, GoalContribution, GoalRepo, GoalRow } from '../types';

interface GoalDbRow {
  id: string;
  name: string;
  target_amount: number;
  start_on: string;
  deadline_on: string;
  period: BudgetPeriod;
  achieved_at: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
  saved?: number;
}
interface ContributionDbRow {
  id: string;
  goal_id: string;
  kind: ContributionKind;
  amount: number;
  contributed_on: string;
  note: string | null;
  created_at: string;
}

const toGoal = (r: GoalDbRow): Goal => ({
  id: r.id,
  name: r.name,
  targetAmount: r.target_amount as Vnd,
  startOn: r.start_on as IsoDate,
  deadlineOn: r.deadline_on as IsoDate,
  period: r.period,
  achievedAt: r.achieved_at as IsoTimestamp | null,
  archivedAt: r.archived_at as IsoTimestamp | null,
  createdAt: r.created_at as IsoTimestamp,
  updatedAt: r.updated_at as IsoTimestamp,
});
const toContribution = (r: ContributionDbRow): GoalContribution => ({
  id: r.id,
  goalId: r.goal_id,
  kind: r.kind,
  amount: r.amount as Vnd,
  contributedOn: r.contributed_on as IsoDate,
  note: r.note,
  createdAt: r.created_at as IsoTimestamp,
});
const toRow = (r: GoalDbRow): GoalRow => ({ goal: toGoal(r), saved: (r.saved ?? 0) as Vnd });

const SAVED_SQL =
  "SELECT g.*, COALESCE(SUM(CASE c.kind WHEN 'deposit' THEN c.amount ELSE -c.amount END), 0) AS saved " +
  'FROM goals g LEFT JOIN goal_contributions c ON c.goal_id = g.id ';

export function createGoalRepo(db: SqlDb): GoalRepo {
  return {
    async listWithSaved() {
      return (await db.getAllAsync<GoalDbRow>(SAVED_SQL + 'GROUP BY g.id ORDER BY g.created_at, g.id')).map(toRow);
    },

    async findWithSaved(id) {
      const r = await db.getFirstAsync<GoalDbRow>(SAVED_SQL + 'WHERE g.id = ? GROUP BY g.id', [id]);
      return r ? toRow(r) : null;
    },

    async countActive() {
      const r = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM goals WHERE archived_at IS NULL');
      return r?.n ?? 0;
    },

    async insert(row) {
      try {
        await db.runAsync(
          'INSERT INTO goals (id, name, target_amount, start_on, deadline_on, period, achieved_at, archived_at, created_at, updated_at) ' +
            'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [row.id, row.name, row.targetAmount, row.startOn, row.deadlineOn, row.period, row.achievedAt, row.archivedAt, row.createdAt, row.updatedAt],
        );
        return 'created';
      } catch (e) {
        if (isUniqueViolation(e, 'goals.id')) return 'duplicate';
        throw e;
      }
    },

    async update(id, patch, updatedAt) {
      const res = await db.runAsync(
        'UPDATE goals SET name = ?, target_amount = ?, start_on = ?, deadline_on = ?, period = ?, updated_at = ? WHERE id = ?',
        [patch.name, patch.targetAmount, patch.startOn, patch.deadlineOn, patch.period, updatedAt, id],
      );
      return res.changes > 0;
    },

    async setArchived(id, archivedAt, updatedAt) {
      const res = await db.runAsync('UPDATE goals SET archived_at = ?, updated_at = ? WHERE id = ?', [archivedAt, updatedAt, id]);
      return res.changes > 0;
    },

    async setAchieved(id, achievedAt, updatedAt) {
      const res = await db.runAsync('UPDATE goals SET achieved_at = ?, updated_at = ? WHERE id = ?', [achievedAt, updatedAt, id]);
      return res.changes > 0;
    },

    async listContributions(goalId) {
      const rows = await db.getAllAsync<ContributionDbRow>(
        'SELECT * FROM goal_contributions WHERE goal_id = ? ORDER BY contributed_on DESC, created_at DESC, id DESC',
        [goalId],
      );
      return rows.map(toContribution);
    },

    async findContribution(id) {
      const r = await db.getFirstAsync<ContributionDbRow>('SELECT * FROM goal_contributions WHERE id = ?', [id]);
      return r ? toContribution(r) : null;
    },

    async insertContribution(row) {
      try {
        await db.runAsync(
          'INSERT INTO goal_contributions (id, goal_id, kind, amount, contributed_on, note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [row.id, row.goalId, row.kind, row.amount, row.contributedOn, row.note, row.createdAt, row.createdAt],
        );
        return 'created';
      } catch (e) {
        if (isUniqueViolation(e, 'goal_contributions.id')) return 'duplicate';
        throw e;
      }
    },

    async removeContribution(id) {
      const res = await db.runAsync('DELETE FROM goal_contributions WHERE id = ?', [id]); // xóa vĩnh viễn (BR-F07-10)
      return res.changes > 0;
    },
  };
}

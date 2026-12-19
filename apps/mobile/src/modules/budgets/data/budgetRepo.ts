import { DomainError, isUniqueViolation } from '@/core/errors';
import type { SqlDb } from '@/infra/sqlDb';
import type { AlertLevel, BudgetPeriod, IsoDate, IsoTimestamp, Vnd } from '@/core/types';
import type { Budget, BudgetRepo } from '../types';

interface BudgetRow {
  id: string;
  category_id: string;
  period: BudgetPeriod;
  limit_amount: number;
  created_at: string;
  updated_at: string;
}

const toBudget = (r: BudgetRow): Budget => ({
  id: r.id,
  categoryId: r.category_id,
  period: r.period,
  limitAmount: r.limit_amount as Vnd,
  createdAt: r.created_at as IsoTimestamp,
  updatedAt: r.updated_at as IsoTimestamp,
});

export function createBudgetRepo(db: SqlDb): BudgetRepo {
  return {
    async list() {
      return (await db.getAllAsync<BudgetRow>('SELECT * FROM budgets ORDER BY created_at, id')).map(toBudget);
    },

    async findById(id) {
      const r = await db.getFirstAsync<BudgetRow>('SELECT * FROM budgets WHERE id = ?', [id]);
      return r ? toBudget(r) : null;
    },

    async findByCategoryAndPeriod(categoryId, period) {
      const r = await db.getFirstAsync<BudgetRow>('SELECT * FROM budgets WHERE category_id = ? AND period = ?', [
        categoryId,
        period,
      ]);
      return r ? toBudget(r) : null;
    },

    async listByCategory(categoryId) {
      const rows = await db.getAllAsync<BudgetRow>(
        'SELECT * FROM budgets WHERE category_id = ? ORDER BY created_at, id',
        [categoryId],
      );
      return rows.map(toBudget);
    },

    async insert(row) {
      try {
        await db.runAsync(
          'INSERT INTO budgets (id, category_id, period, limit_amount, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
          [row.id, row.categoryId, row.period, row.limitAmount, row.createdAt, row.updatedAt],
        );
        return 'created';
      } catch (e) {
        if (isUniqueViolation(e, 'budgets.id')) return 'duplicate';
        if (isUniqueViolation(e, 'budgets.category_id')) {
          // Cả khóa chính lẫn (category, period) cùng trùng: bấm lưu hai lần (DEC-21).
          if (await db.getFirstAsync('SELECT 1 AS x FROM budgets WHERE id = ?', [row.id])) return 'duplicate';
          throw new DomainError('BUDGET_EXISTS', e);
        }
        throw e;
      }
    },

    async updateLimit(id, limitAmount, updatedAt) {
      const res = await db.runAsync('UPDATE budgets SET limit_amount = ?, updated_at = ? WHERE id = ?', [
        limitAmount,
        updatedAt,
        id,
      ]);
      return res.changes > 0;
    },

    async remove(id) {
      const res = await db.runAsync('DELETE FROM budgets WHERE id = ?', [id]); // budget_alerts xóa theo (CASCADE)
      return res.changes > 0;
    },

    async getAlertLevels(budgetId, periodStart) {
      const rows = await db.getAllAsync<{ level: AlertLevel }>(
        'SELECT level FROM budget_alerts WHERE budget_id = ? AND period_start = ?',
        [budgetId, periodStart],
      );
      return rows.map((r) => r.level);
    },

    async addAlertLevels(budgetId, periodStart, levels, at) {
      const inserted: AlertLevel[] = [];
      await db.withTransactionAsync(async () => {
        for (const level of levels) {
          // ON CONFLICT DO NOTHING (không dùng INSERT OR IGNORE: nó nuốt cả lỗi CHECK).
          const res = await db.runAsync(
            'INSERT INTO budget_alerts (budget_id, period_start, level, notified_at, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING',
            [budgetId, periodStart, level, at, at],
          );
          if (res.changes > 0) inserted.push(level);
        }
      });
      return inserted;
    },

    async clearAlerts(budgetId, periodStart) {
      await db.runAsync('DELETE FROM budget_alerts WHERE budget_id = ? AND period_start = ?', [
        budgetId,
        periodStart as IsoDate,
      ]);
    },
  };
}

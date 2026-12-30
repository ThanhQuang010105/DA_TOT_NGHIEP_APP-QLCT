import { isUniqueViolation } from '@/core/errors';
import type { SqlDb } from '@/infra/sqlDb';
import type { IsoDate, IsoTimestamp, TransactionKind, TransactionSource, Vnd } from '@/core/types';
import type { TagInput, Transaction, TransactionRepo } from '../types';

interface TxRow {
  id: string;
  kind: TransactionKind;
  wallet_id: string;
  category_id: string | null;
  amount: number;
  occurred_on: string;
  note: string | null;
  transfer_pair_id: string | null;
  source: TransactionSource;
  recurring_rule_id: string | null;
  recurring_due_on: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export const toTransaction = (r: TxRow): Transaction => ({
  id: r.id,
  kind: r.kind,
  walletId: r.wallet_id,
  categoryId: r.category_id,
  amount: r.amount as Vnd,
  occurredOn: r.occurred_on as IsoDate,
  note: r.note,
  transferPairId: r.transfer_pair_id,
  source: r.source,
  recurringRuleId: r.recurring_rule_id,
  recurringDueOn: r.recurring_due_on as IsoDate | null,
  createdAt: r.created_at as IsoTimestamp,
  updatedAt: r.updated_at as IsoTimestamp,
  deletedAt: r.deleted_at as IsoTimestamp | null,
});

const placeholders = (n: number) => Array.from({ length: n }, () => '?').join(', ');

const INSERT_TX_SQL =
  'INSERT INTO transactions (id, kind, wallet_id, category_id, amount, occurred_on, note, transfer_pair_id, ' +
  'source, recurring_rule_id, recurring_due_on, created_at, updated_at, deleted_at) ' +
  'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
const insertParams = (row: Transaction) => [
  row.id, row.kind, row.walletId, row.categoryId, row.amount, row.occurredOn, row.note,
  row.transferPairId, row.source, row.recurringRuleId, row.recurringDueOn,
  row.createdAt, row.updatedAt, row.deletedAt,
];

export function createTransactionRepo(db: SqlDb): TransactionRepo {
  /** Tạo thẻ chưa có rồi gắn vào giao dịch. Gọi trong giao dịch SQLite của người gọi. */
  async function attachTags(transactionId: string, tags: TagInput[], createdAt: string) {
    for (const tag of tags) {
      // ON CONFLICT DO NOTHING (không dùng INSERT OR IGNORE: nó nuốt cả lỗi CHECK).
      await db.runAsync(
        'INSERT INTO tags (id, name, name_key, created_at, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(name_key) DO NOTHING',
        [tag.id, tag.name, tag.nameKey, createdAt, createdAt],
      );
      const real = await db.getFirstAsync<{ id: string }>('SELECT id FROM tags WHERE name_key = ?', [tag.nameKey]);
      await db.runAsync(
        'INSERT INTO transaction_tags (transaction_id, tag_id, updated_at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING',
        [transactionId, real!.id, createdAt],
      );
    }
  }

  return {
    async create(row, tags) {
      try {
        await db.withTransactionAsync(async () => {
          await db.runAsync(INSERT_TX_SQL, insertParams(row));
          await attachTags(row.id, tags, row.createdAt);
        });
        return 'created';
      } catch (e) {
        if (isUniqueViolation(e, 'transactions.id')) return 'duplicate'; // đã quay lui
        throw e;
      }
    },

    async findById(id) {
      const r = await db.getFirstAsync<TxRow>('SELECT * FROM transactions WHERE id = ?', [id]);
      return r ? toTransaction(r) : null;
    },

    async findPair(transferPairId) {
      const rows = await db.getAllAsync<TxRow>(
        'SELECT * FROM transactions WHERE transfer_pair_id = ? ORDER BY kind DESC',
        [transferPairId],
      );
      return rows.map(toTransaction);
    },

    async update(id, patch, tags, updatedAt) {
      let changed = false;
      await db.withTransactionAsync(async () => {
        const res = await db.runAsync(
          'UPDATE transactions SET kind = ?, wallet_id = ?, category_id = ?, amount = ?, occurred_on = ?, note = ?, updated_at = ? ' +
            'WHERE id = ? AND deleted_at IS NULL',
          [patch.kind, patch.walletId, patch.categoryId, patch.amount, patch.occurredOn, patch.note, updatedAt, id],
        );
        if (res.changes === 0) return;
        changed = true;
        await db.runAsync('DELETE FROM transaction_tags WHERE transaction_id = ?', [id]);
        await attachTags(id, tags, updatedAt);
      });
      return changed;
    },

    async setDeleted(ids, deletedAt, updatedAt) {
      if (ids.length === 0) return 0;
      let total = 0;
      await db.withTransactionAsync(async () => {
        // Xóa: chỉ dòng đang sống. Hoàn tác: chỉ dòng đang bị xóa.
        const cond = deletedAt === null ? 'deleted_at IS NOT NULL' : 'deleted_at IS NULL';
        const res = await db.runAsync(
          `UPDATE transactions SET deleted_at = ?, updated_at = ? WHERE id IN (${placeholders(ids.length)}) AND ${cond}`,
          [deletedAt, updatedAt, ...ids],
        );
        total = res.changes;
      });
      return total;
    },

    async list(filter, cursor, limit) {
      const where: string[] = ['t.deleted_at IS NULL', "t.kind <> 'transfer_in'"]; // mỗi cặp một dòng (DEC-38)
      const params: unknown[] = [];
      if (filter.from) (where.push('t.occurred_on >= ?'), params.push(filter.from));
      if (filter.to) (where.push('t.occurred_on <= ?'), params.push(filter.to));
      if (filter.categoryId) (where.push('t.category_id = ?'), params.push(filter.categoryId));
      if (filter.kinds && filter.kinds.length > 0) {
        const kinds = filter.kinds.map((k) => (k === 'transfer' ? 'transfer_out' : k));
        where.push(`t.kind IN (${placeholders(kinds.length)})`);
        params.push(...kinds);
      }
      if (filter.walletId) {
        where.push('(t.wallet_id = ? OR tin.wallet_id = ?)');
        params.push(filter.walletId, filter.walletId);
      }
      if (filter.tagId) {
        where.push('EXISTS (SELECT 1 FROM transaction_tags tt WHERE tt.transaction_id = t.id AND tt.tag_id = ?)');
        params.push(filter.tagId);
      }
      if (cursor) {
        where.push('(t.occurred_on, t.created_at, t.id) < (?, ?, ?)');
        params.push(cursor.occurredOn, cursor.createdAt, cursor.id);
      }
      const rows = await db.getAllAsync<TxRow & { transfer_to_wallet_id: string | null }>(
        'SELECT t.*, tin.wallet_id AS transfer_to_wallet_id FROM transactions t ' +
          'LEFT JOIN transactions tin ON tin.transfer_pair_id = t.transfer_pair_id ' +
          "AND tin.kind = 'transfer_in' AND tin.deleted_at IS NULL " +
          `WHERE ${where.join(' AND ')} ` +
          'ORDER BY t.occurred_on DESC, t.created_at DESC, t.id DESC LIMIT ?',
        [...params, limit],
      );
      return rows.map((r) => ({ transaction: toTransaction(r), transferToWalletId: r.transfer_to_wallet_id }));
    },

    async getTagNames(transactionIds) {
      const out = new Map<string, string[]>();
      if (transactionIds.length === 0) return out;
      const rows = await db.getAllAsync<{ transaction_id: string; name: string }>(
        'SELECT tt.transaction_id, g.name FROM transaction_tags tt JOIN tags g ON g.id = tt.tag_id ' +
          `WHERE tt.transaction_id IN (${placeholders(transactionIds.length)}) ORDER BY g.name_key`,
        transactionIds,
      );
      for (const r of rows) {
        const list = out.get(r.transaction_id) ?? [];
        list.push(r.name);
        out.set(r.transaction_id, list);
      }
      return out;
    },

    async sumExpenseForCategory(categoryId, range) {
      const r = await db.getFirstAsync<{ total: number }>(
        "SELECT COALESCE(SUM(amount), 0) AS total FROM transactions WHERE kind = 'expense' AND category_id = ? " +
          'AND deleted_at IS NULL AND occurred_on BETWEEN ? AND ?',
        [categoryId, range.from, range.to],
      );
      return (r?.total ?? 0) as Vnd;
    },

    async sumByKind(range) {
      const r = await db.getFirstAsync<{ income: number; expense: number }>(
        "SELECT COALESCE(SUM(CASE WHEN kind = 'income' THEN amount END), 0) AS income, " +
          "COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount END), 0) AS expense " +
          "FROM transactions WHERE deleted_at IS NULL AND kind IN ('income', 'expense') AND occurred_on BETWEEN ? AND ?",
        [range.from, range.to],
      );
      return { income: (r?.income ?? 0) as Vnd, expense: (r?.expense ?? 0) as Vnd };
    },

    async sumByCategory(kind, range) {
      const rows = await db.getAllAsync<{ category_id: string; total: number; n: number }>(
        'SELECT category_id, SUM(amount) AS total, COUNT(*) AS n FROM transactions ' +
          'WHERE kind = ? AND deleted_at IS NULL AND occurred_on BETWEEN ? AND ? ' +
          'GROUP BY category_id ORDER BY total DESC',
        [kind, range.from, range.to],
      );
      return rows.map((r) => ({ categoryId: r.category_id, total: r.total as Vnd, count: r.n }));
    },

    async sumByDay(range) {
      const rows = await db.getAllAsync<{ date: string; income: number; expense: number }>(
        "SELECT occurred_on AS date, " +
          "COALESCE(SUM(CASE WHEN kind = 'income' THEN amount END), 0) AS income, " +
          "COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount END), 0) AS expense " +
          "FROM transactions WHERE deleted_at IS NULL AND kind IN ('income', 'expense') AND occurred_on BETWEEN ? AND ? " +
          'GROUP BY occurred_on ORDER BY occurred_on',
        [range.from, range.to],
      );
      return rows.map((r) => ({ date: r.date as IsoDate, income: r.income as Vnd, expense: r.expense as Vnd }));
    },

    async getCategoryStats(categoryId) {
      const r = await db.getFirstAsync<{ n: number; total: number }>(
        "SELECT COUNT(*) AS n, COALESCE(SUM(amount), 0) AS total FROM transactions " +
          "WHERE category_id = ? AND deleted_at IS NULL AND kind IN ('expense', 'income')",
        [categoryId],
      );
      const count = r?.n ?? 0;
      const total = r?.total ?? 0;
      return {
        categoryId,
        count,
        totalAmount: total as Vnd,
        avgAmount: (count > 0 ? Math.round(total / count) : 0) as Vnd,
      };
    },

    async createRecurringBatch(rows) {
      const createdIds: string[] = [];
      let skipped = 0;
      await db.withTransactionAsync(async () => {
        for (const row of rows) {
          // ON CONFLICT DO NOTHING: kỳ đã có (ux_tx_recurring_occurrence) bị bỏ qua, nhưng lỗi CHECK/trigger
          // vẫn nổi lên (INSERT OR IGNORE sẽ nuốt chúng, DEC-50).
          const res = await db.runAsync(INSERT_TX_SQL + ' ON CONFLICT DO NOTHING', insertParams(row));
          if (res.changes > 0) createdIds.push(row.id);
          else skipped++;
        }
      });
      return { createdIds, skipped };
    },

    async createTransferPair(out, inn) {
      try {
        await db.withTransactionAsync(async () => {
          await db.runAsync(INSERT_TX_SQL, insertParams(out));
          await db.runAsync(INSERT_TX_SQL, insertParams(inn));
        });
        return 'created';
      } catch (e) {
        // Khóa chính hoặc ux_tx_transfer_pair trùng: đã quay lui cả hai dòng (BR-F03-17).
        if (isUniqueViolation(e, 'transactions.id') || isUniqueViolation(e, 'transactions.transfer_pair_id')) {
          return 'duplicate';
        }
        throw e;
      }
    },

    async updateTransferPair(pairId, patch, updatedAt) {
      class Rollback extends Error {}
      try {
        await db.withTransactionAsync(async () => {
          const set = (kind: 'transfer_out' | 'transfer_in', walletId: string) =>
            db.runAsync(
              'UPDATE transactions SET wallet_id = ?, amount = ?, occurred_on = ?, note = ?, updated_at = ? ' +
                'WHERE transfer_pair_id = ? AND kind = ? AND deleted_at IS NULL',
              [walletId, patch.amount, patch.occurredOn, patch.note, updatedAt, pairId, kind],
            );
          if ((await set('transfer_out', patch.fromWalletId)).changes === 0) throw new Rollback();
          if ((await set('transfer_in', patch.toWalletId)).changes === 0) throw new Rollback();
        });
        return true;
      } catch (e) {
        if (e instanceof Rollback) return false;
        throw e;
      }
    },

    async getFlowTotalsByWallet(excludePairId) {
      // Không dùng `IS NOT :exclude`: khi NULL nó loại mọi dòng thu/chi (DEC-44, TC-SQL-06).
      const ex = excludePairId ? excludePairId : null;
      const rows = await db.getAllAsync<{
        wallet_id: string;
        income: number;
        expense: number;
        transfer_in: number;
        transfer_out: number;
      }>(
        "SELECT wallet_id, " +
          "COALESCE(SUM(CASE WHEN kind = 'income' THEN amount END), 0) AS income, " +
          "COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount END), 0) AS expense, " +
          "COALESCE(SUM(CASE WHEN kind = 'transfer_in' THEN amount END), 0) AS transfer_in, " +
          "COALESCE(SUM(CASE WHEN kind = 'transfer_out' THEN amount END), 0) AS transfer_out " +
          'FROM transactions WHERE deleted_at IS NULL ' +
          'AND (? IS NULL OR transfer_pair_id IS NULL OR transfer_pair_id <> ?) GROUP BY wallet_id',
        [ex, ex],
      );
      return rows.map((r) => ({
        walletId: r.wallet_id,
        income: r.income,
        expense: r.expense,
        transferIn: r.transfer_in,
        transferOut: r.transfer_out,
      }));
    },

    async updateCategory(id, categoryId, updatedAt) {
      const res = await db.runAsync(
        'UPDATE transactions SET category_id = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL',
        [categoryId, updatedAt, id],
      );
      return res.changes > 0;
    },

    async getLastUsed() {
      const cat = async (kind: 'expense' | 'income') =>
        (
          await db.getFirstAsync<{ category_id: string }>(
            'SELECT category_id FROM transactions WHERE kind = ? AND deleted_at IS NULL ORDER BY created_at DESC, id DESC LIMIT 1',
            [kind],
          )
        )?.category_id ?? null;
      const wallet = await db.getFirstAsync<{ wallet_id: string }>(
        "SELECT wallet_id FROM transactions WHERE kind IN ('expense','income') AND deleted_at IS NULL " +
          'ORDER BY created_at DESC, id DESC LIMIT 1',
      );
      return {
        expenseCategoryId: await cat('expense'),
        incomeCategoryId: await cat('income'),
        walletId: wallet?.wallet_id ?? null,
      };
    },
  };
}

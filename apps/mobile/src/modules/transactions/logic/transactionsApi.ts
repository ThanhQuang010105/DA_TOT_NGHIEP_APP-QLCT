import { vnd } from '@/core/types';
import type { Transaction, TransactionChangeEvent, TransactionsApi, TransactionsApiDeps } from '../types';

/** Giao diện công khai cho `budgets`, `reports`, `recurring` (00 §5.5.1); chuyển tiếp xuống repo. */
export function createTransactionsApi({
  repo,
  categories,
  wallets,
  clock,
  newId,
  onChanged,
}: TransactionsApiDeps): TransactionsApi {
  return {
    getCategory: (id) => categories.findById(id),
    listCategories: (kind, opts) => categories.list(kind, opts?.includeArchived ?? false),
    sumExpenseForCategory: (categoryId, range) => repo.sumExpenseForCategory(categoryId, range),
    sumByKind: (range) => repo.sumByKind(range),
    sumByCategory: (kind, range) => repo.sumByCategory(kind, range),
    sumByDay: (range) => repo.sumByDay(range),
    getCategoryStats: (categoryId) => repo.getCategoryStats(categoryId),

    /**
     * Ghi một lô giao dịch định kỳ (F06 §7). Kiểm tra lại ví và hạng mục; lỗi ở một dòng làm cả lô thất bại
     * (ném INTERNAL_ERROR, `recurring` bắt). Phát `onChanged` (create) cho TỪNG giao dịch được tạo.
     */
    async createRecurringBatch(drafts) {
      if (drafts.length === 0) return { createdIds: [], skipped: 0 };

      for (const d of drafts) {
        const w = await wallets.getWallet(d.walletId);
        const c = await categories.findById(d.categoryId);
        if (!w || !c || c.kind !== d.kind) throw new Error('INTERNAL_ERROR: bản nháp định kỳ không hợp lệ');
      }

      const now = clock.now();
      const rows: Transaction[] = drafts.map((d) => ({
        id: newId.next(),
        kind: d.kind,
        walletId: d.walletId,
        categoryId: d.categoryId,
        amount: vnd(d.amount),
        occurredOn: d.occurredOn,
        note: d.note,
        transferPairId: null,
        source: 'recurring',
        recurringRuleId: d.ruleId,
        recurringDueOn: d.dueOn,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      }));

      const result = await repo.createRecurringBatch(rows);

      if (onChanged) {
        for (const row of rows.filter((r) => result.createdIds.includes(r.id))) {
          const e: TransactionChangeEvent = {
            action: 'create',
            before: null,
            after: { kind: row.kind, categoryId: row.categoryId, walletId: row.walletId, occurredOn: row.occurredOn, amount: row.amount },
          };
          try {
            await onChanged(e);
          } catch (err) {
            console.warn('onChanged lỗi, bỏ qua:', err);
          }
        }
      }
      return result;
    },
  };
}

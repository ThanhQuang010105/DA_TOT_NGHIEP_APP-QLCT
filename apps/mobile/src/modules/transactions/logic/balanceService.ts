import { computeBalance, computeTotal } from '@/core/money';
import { vnd } from '@/core/types';
import type { BalanceService, BalanceServiceDeps, WalletBalance } from '../types';

/**
 * Số dư ví = initial_balance (từ `wallets`) + dòng tiền (từ `transactions`) — BR-F03-11.
 * `wallets` không biết giao dịch nên phép cộng nằm ở đây (00 §5.5).
 */
export function createBalanceService({ repo, wallets }: BalanceServiceDeps): BalanceService {
  return {
    async getWalletBalances(opts) {
      const includeArchived = opts?.includeArchived ?? false;
      const [all, totals] = await Promise.all([wallets.listAllWallets(), repo.getFlowTotalsByWallet()]);
      const flows = new Map(totals.map((f) => [f.walletId, f]));

      const items: WalletBalance[] = all
        .filter((w) => includeArchived || w.archivedAt === null)
        .map((w) => {
          const f = flows.get(w.id);
          const balance = computeBalance(w.initialBalance, {
            income: f?.income ?? 0,
            expense: f?.expense ?? 0,
            transferIn: f?.transferIn ?? 0,
            transferOut: f?.transferOut ?? 0,
          });
          return { walletId: w.id, balance: vnd(balance), archived: w.archivedAt !== null };
        });

      // Tổng chỉ cộng ví chưa lưu trữ (BR-F03-12).
      const total = computeTotal(items.filter((i) => !i.archived));
      return { items, total: vnd(total) };
    },
  };
}

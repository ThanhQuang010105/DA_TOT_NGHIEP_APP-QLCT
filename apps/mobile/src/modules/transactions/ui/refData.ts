import type { Id } from '@/core/types';
import type { Wallet } from '@/modules/wallets';
import type { Category, TagWithCount, TransactionUi } from '../types';

export interface RefData {
  wallets: Wallet[]; // mọi ví, kể cả đã lưu trữ
  categories: Category[]; // cả hai loại, kể cả đã lưu trữ
  tags: TagWithCount[]; // mọi thẻ kèm số lần sử dụng
  balances: Record<Id, number>;
}

/** Dữ liệu tham chiếu dùng chung cho các màn hình giao dịch. */
export async function loadRefData(ui: TransactionUi): Promise<RefData> {
  const [wallets, expense, income, tags, bal] = await Promise.all([
    ui.wallets.listAllWallets(),
    ui.categories.list('expense', { includeArchived: true }),
    ui.categories.list('income', { includeArchived: true }),
    ui.tags.list(),
    ui.balances.getWalletBalances({ includeArchived: true }),
  ]);
  return {
    wallets,
    categories: [...expense, ...income],
    tags,
    balances: Object.fromEntries(bal.items.map((i) => [i.walletId, i.balance])),
  };
}

import type { FormDefaults, FormDefaultsDeps } from '../types';

/** BR-F01-08: giá trị mặc định khi mở biểu mẫu thêm. Không ném lỗi nghiệp vụ. */
export async function getFormDefaults(
  deps: FormDefaultsDeps,
  kind: 'expense' | 'income',
): Promise<FormDefaults> {
  const { repo, categories, wallets, settings, clock } = deps;
  const last = await repo.getLastUsed();

  // Ví: ví của giao dịch gần nhất → default_wallet_id → ví chưa lưu trữ đầu tiên (DEC-33).
  const usable = async (id: string | null | undefined) => {
    if (!id) return null;
    const w = await wallets.getWallet(id);
    return w && !w.archivedAt ? w.id : null;
  };
  let walletId = await usable(last.walletId);
  if (walletId === null) walletId = await usable(await settings.get('default_wallet_id'));
  if (walletId === null) walletId = (await wallets.listActiveWallets())[0]?.id ?? null;

  // Hạng mục: của giao dịch cùng loại gần nhất nếu còn dùng được → hạng mục chưa lưu trữ đầu tiên.
  const lastCategoryId = kind === 'expense' ? last.expenseCategoryId : last.incomeCategoryId;
  let categoryId: string | null = null;
  if (lastCategoryId) {
    const c = await categories.findById(lastCategoryId);
    if (c && !c.archivedAt && c.kind === kind) categoryId = c.id;
  }
  if (categoryId === null) categoryId = (await categories.firstActive(kind))?.id ?? null;

  return { kind, walletId, categoryId, occurredOn: clock.today() };
}

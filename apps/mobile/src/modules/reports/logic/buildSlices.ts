import { percentTenths } from '@/core/money';
import { compareNamesVi } from '@/core/text';
import { vnd, type Id } from '@/core/types';
import type { Category } from '@/modules/transactions';
import type { CategorySlice } from '../types';

/**
 * Cơ cấu theo hạng mục (BR-F05-06): mọi hạng mục có tổng > 0, sắp theo tổng giảm dần,
 * hòa thì theo thứ tự tiếng Việt. Hàng có `categoryId` không tồn tại bị bỏ qua và ghi nhật ký.
 */
export function buildSlices(
  rows: { categoryId: Id; total: number; count: number }[],
  categories: Map<Id, Category>,
): CategorySlice[] {
  const valid = rows.filter((r) => {
    if (categories.has(r.categoryId)) return r.total > 0;
    console.warn('buildSlices: bỏ qua hạng mục không tồn tại', r.categoryId);
    return false;
  });
  const sum = valid.reduce((s, r) => s + r.total, 0);
  return valid
    .map((r) => {
      const c = categories.get(r.categoryId)!;
      return {
        categoryId: r.categoryId,
        name: c.name,
        icon: c.icon,
        color: c.color,
        archived: c.archivedAt !== null,
        total: vnd(r.total),
        count: r.count,
        percentTenths: percentTenths(r.total, sum),
      };
    })
    .sort((a, b) => b.total - a.total || compareNamesVi(a.name, b.name));
}

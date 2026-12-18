// Dữ liệu mẫu F05 §4 và TransactionsApi giả tính trực tiếp trên dữ liệu đó (20 §2).
import type { CategoryKind, DateRange, Id, IsoDate, IsoTimestamp, Vnd } from '@/core/types';
import type { Category, TransactionsApi } from '@/modules/transactions';

export interface Row {
  date: string;
  kind: CategoryKind;
  categoryId: Id;
  amount: number;
}

/** Chuyển ví 12/11 và khoản chi 999.999đ đã xóa mềm 15/11 không có trong danh sách: truy vấn thật đã loại chúng. */
export const F05_ROWS: Row[] = [
  { date: '2026-11-05', kind: 'income', categoryId: 'cat_salary', amount: 15_000_000 },
  { date: '2026-11-18', kind: 'income', categoryId: 'cat_salary', amount: 2_000_000 },
  { date: '2026-11-02', kind: 'expense', categoryId: 'cat_food', amount: 1_000_000 },
  { date: '2026-11-26', kind: 'expense', categoryId: 'cat_food', amount: 1_400_000 },
  { date: '2026-11-10', kind: 'expense', categoryId: 'cat_transport', amount: 300_000 },
  { date: '2026-11-21', kind: 'expense', categoryId: 'cat_entertainment', amount: 700_000 },
  { date: '2026-11-12', kind: 'expense', categoryId: 'cat_utilities', amount: 500_000 },
  { date: '2026-10-05', kind: 'income', categoryId: 'cat_salary', amount: 15_000_000 },
  { date: '2026-10-03', kind: 'expense', categoryId: 'cat_food', amount: 2_000_000 },
  { date: '2026-10-15', kind: 'expense', categoryId: 'cat_transport', amount: 400_000 },
  { date: '2026-10-20', kind: 'expense', categoryId: 'cat_entertainment', amount: 600_000 },
];

const T = '2026-01-01T00:00:00.000Z' as IsoTimestamp;
export const cat = (id: string, name: string, kind: CategoryKind, color = '#616161', archived = false): Category => ({
  id, code: null, name, kind, icon: 'ellipsis', color, isDefault: true, sortOrder: 1,
  archivedAt: archived ? T : null, createdAt: T, updatedAt: T,
});
export const F05_CATEGORIES: Category[] = [
  cat('cat_food', 'Ăn uống', 'expense', '#F57C00'),
  cat('cat_transport', 'Di chuyển', 'expense', '#1976D2'),
  cat('cat_entertainment', 'Giải trí', 'expense', '#7B1FA2'),
  cat('cat_utilities', 'Hóa đơn & tiện ích', 'expense', '#0097A7'),
  cat('cat_salary', 'Lương', 'income', '#2E7D32'),
];

export function fakeTransactionsApi(
  rows: Row[] = F05_ROWS,
  categories: Category[] = F05_CATEGORIES,
): Pick<TransactionsApi, 'sumByKind' | 'sumByCategory' | 'sumByDay' | 'listCategories'> {
  const inRange = (r: Row, range: DateRange) => r.date >= range.from && r.date <= range.to;
  return {
    async sumByKind(range) {
      const rs = rows.filter((r) => inRange(r, range));
      const sum = (k: CategoryKind) => rs.filter((r) => r.kind === k).reduce((s, r) => s + r.amount, 0);
      return { income: sum('income') as Vnd, expense: sum('expense') as Vnd };
    },
    async sumByCategory(kind, range) {
      const acc = new Map<Id, { total: number; count: number }>();
      for (const r of rows.filter((x) => x.kind === kind && inRange(x, range))) {
        const a = acc.get(r.categoryId) ?? { total: 0, count: 0 };
        a.total += r.amount;
        a.count++;
        acc.set(r.categoryId, a);
      }
      return [...acc].map(([categoryId, a]) => ({ categoryId, total: a.total as Vnd, count: a.count })).sort((a, b) => b.total - a.total);
    },
    async sumByDay(range) {
      const acc = new Map<string, { income: number; expense: number }>();
      for (const r of rows.filter((x) => inRange(x, range))) {
        const a = acc.get(r.date) ?? { income: 0, expense: 0 };
        a[r.kind] += r.amount;
        acc.set(r.date, a);
      }
      return [...acc]
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([date, a]) => ({ date: date as IsoDate, income: a.income as Vnd, expense: a.expense as Vnd }));
    },
    async listCategories(kind, opts) {
      return categories.filter((c) => c.kind === kind && (opts?.includeArchived || !c.archivedAt));
    },
  };
}

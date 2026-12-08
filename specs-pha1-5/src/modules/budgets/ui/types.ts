import type { BudgetPeriod, IsoDate } from '@/core/types';
import type { Category } from '@/modules/transactions';
import type { BudgetService } from '../types';

/** Gói dịch vụ cấp cho `ui` của budgets (do app/ ghép). */
export interface BudgetUi {
  budgets: BudgetService;
  expenseCategories: () => Promise<Category[]>;
  spentThisPeriod: (categoryId: string, period: BudgetPeriod) => Promise<number>;
  newId: () => string;
  today: () => IsoDate;
  onFirstBudget?: () => Promise<void>;
}

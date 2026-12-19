import type {
  AlertLevel,
  BudgetPeriod,
  Clock,
  FieldError,
  Id,
  IsoDate,
  IsoTimestamp,
  Result,
  SettingsStore,
  Vnd,
} from '@/core/types';
import type { TransactionChangeEvent, TransactionsApi } from '@/modules/transactions';

export type { AlertLevel, BudgetPeriod };

export interface Budget {
  id: Id;
  categoryId: Id;
  period: BudgetPeriod;
  limitAmount: Vnd;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
}

export interface CreateBudgetInput {
  id: Id;
  categoryId: Id | null;
  period: BudgetPeriod;
  limitAmount: number | null;
}
export interface UpdateBudgetInput {
  limitAmount: number | null;
}

export interface BudgetStatus {
  budget: Budget;
  category: { id: Id; name: string; icon: string; color: string; archived: boolean };
  periodStart: IsoDate;
  periodEnd: IsoDate; // kỳ chứa "hôm nay"
  daysLeft: number; // gồm cả hôm nay (BR-F04-06)
  spent: Vnd; // tổng chi của hạng mục trong kỳ
  remaining: Vnd; // limit - spent; âm khi vượt
  percent: number; // floor(spent*100/limit), không giới hạn trên
  level: AlertLevel | null;
}

export interface BudgetNotice {
  // gửi qua Notifier (BR-F04-12)
  budgetId: Id;
  level: AlertLevel;
  categoryName: string;
  period: BudgetPeriod;
  periodStart: IsoDate;
  spent: Vnd;
  limit: Vnd;
  percent: number;
}
export interface BudgetNotifier {
  notifyBudget(n: BudgetNotice): Promise<void>; // infra cài đặt
}

export interface BudgetFieldErrors {
  categoryId?: FieldError;
  period?: FieldError;
  limitAmount?: FieldError;
}

export interface BudgetRepo {
  list(): Promise<Budget[]>;
  findById(id: Id): Promise<Budget | null>;
  findByCategoryAndPeriod(categoryId: Id, period: BudgetPeriod): Promise<Budget | null>;
  listByCategory(categoryId: Id): Promise<Budget[]>;
  /** duplicate khi trùng khóa chính; trùng (category, period) ném DomainError('BUDGET_EXISTS'). */
  insert(row: Budget): Promise<'created' | 'duplicate'>;
  updateLimit(id: Id, limitAmount: Vnd, updatedAt: IsoTimestamp): Promise<boolean>;
  remove(id: Id): Promise<boolean>; // xóa cứng; cảnh báo xóa theo
  getAlertLevels(budgetId: Id, periodStart: IsoDate): Promise<AlertLevel[]>;
  addAlertLevels(budgetId: Id, periodStart: IsoDate, levels: AlertLevel[], at: IsoTimestamp): Promise<AlertLevel[]>;
  clearAlerts(budgetId: Id, periodStart: IsoDate): Promise<void>;
}

export interface BudgetServiceDeps {
  repo: BudgetRepo;
  transactions: Pick<TransactionsApi, 'getCategory' | 'sumExpenseForCategory'> &
    Partial<Pick<TransactionsApi, 'listCategories' | 'sumByCategory'>>;
  notifier: BudgetNotifier;
  settings: SettingsStore;
  clock: Clock;
}

export interface BudgetService {
  list(): Promise<BudgetStatus[]>; // BR-F04-16
  get(id: Id): Promise<Result<BudgetStatus>>;
  create(input: CreateBudgetInput): Promise<Result<BudgetStatus>>;
  updateLimit(id: Id, input: UpdateBudgetInput): Promise<Result<BudgetStatus>>;
  remove(id: Id): Promise<Result<void>>;
  /** Đăng ký ở chỗ ghép (PRP-10) làm người nhận `onChanged`; không bao giờ ném lỗi. */
  onTransactionChanged(e: TransactionChangeEvent): Promise<void>;
}

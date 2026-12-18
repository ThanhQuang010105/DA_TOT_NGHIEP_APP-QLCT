import type {
  CategoryKind,
  Clock,
  FieldError,
  Frequency,
  Id,
  IsoDate,
  IsoTimestamp,
  RecurringMode,
  Result,
  SettingsStore,
  Vnd,
} from '@/core/types';
import type { TransactionsApi, Category } from '@/modules/transactions';
import type { WalletsApi, Wallet } from '@/modules/wallets';

export interface RecurringRule {
  id: Id;
  name: string;
  kind: CategoryKind;
  walletId: Id;
  categoryId: Id;
  amount: Vnd;
  note: string | null;
  frequency: Frequency;
  startOn: IsoDate;
  endOn: IsoDate | null;
  mode: RecurringMode;
  remindDaysBefore: number;
  nextDueOn: IsoDate;
  pausedAt: IsoTimestamp | null;
  deletedAt: IsoTimestamp | null;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
}

export interface CreateRecurringInput {
  id: Id;
  name: string;
  kind: CategoryKind;
  walletId: Id | null;
  categoryId: Id | null;
  amount: number | null;
  note: string | null;
  frequency: Frequency;
  startOn: string;
  endOn: string | null;
  mode: RecurringMode;
  remindDaysBefore: number;
}
export type UpdateRecurringInput = Omit<CreateRecurringInput, 'id' | 'kind'>;

export type RuleStatus = 'active' | 'paused' | 'finished';
export interface RecurringRuleView {
  rule: RecurringRule;
  status: RuleStatus; // BR-F06-09
  needsFix: boolean; // ví hoặc hạng mục đã lưu trữ (BR-F06-12)
  walletName: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
}
export interface DueItem {
  // việc cần xử lý của quy tắc remind
  ruleId: Id;
  name: string;
  kind: CategoryKind;
  amount: Vnd;
  dueOn: IsoDate; // kỳ sớm nhất chưa xử lý
  daysUntil: number; // dueOn - today; âm khi quá hạn
  extraPending: number; // số kỳ đã đến hạn nữa phía sau dueOn (tối đa 12)
}
export interface ProcessSummary {
  createdCount: number;
  rulesProcessed: number;
  rulesNeedFix: number;
  rulesFailed: number;
}

export interface ReminderPlan {
  key: string; // `bill:${ruleId}:${dueOn}`
  fireOn: IsoDate;
  hour: number; // giờ địa phương
  title: string;
  body: string;
}
export interface ReminderScheduler {
  replaceAll(plans: ReminderPlan[]): Promise<void>; // infra cài đặt
}

export type RecurringFieldKey =
  | 'name' | 'walletId' | 'categoryId' | 'amount' | 'note' | 'frequency' | 'startOn' | 'endOn' | 'mode' | 'remindDaysBefore';
export type RecurringFieldErrors = Partial<Record<RecurringFieldKey, FieldError>>;
export interface RecurringValidationContext {
  today: IsoDate;
  wallet: { archived: boolean } | null;
  category: { kind: CategoryKind; archived: boolean } | null;
  existing?: { walletId: Id; categoryId: Id }; // chỉ khi sửa
}

export interface RecurringPatch {
  name: string;
  walletId: Id;
  categoryId: Id;
  amount: Vnd;
  note: string | null;
  frequency: Frequency;
  startOn: IsoDate;
  endOn: IsoDate | null;
  mode: RecurringMode;
  remindDaysBefore: number;
}

export interface RecurringRepo {
  listAll(): Promise<RecurringRule[]>; // chưa xóa mềm
  findById(id: Id): Promise<RecurringRule | null>; // kể cả đã xóa mềm (logic quyết định)
  countActive(): Promise<number>; // chưa xóa mềm
  insert(row: RecurringRule): Promise<'created' | 'duplicate'>;
  /** `nextDueOn` null = giữ nguyên. */
  update(id: Id, patch: RecurringPatch, nextDueOn: IsoDate | null, updatedAt: IsoTimestamp): Promise<boolean>;
  updateNextDue(id: Id, nextDueOn: IsoDate, updatedAt: IsoTimestamp): Promise<boolean>;
  setPaused(id: Id, pausedAt: IsoTimestamp | null, nextDueOn: IsoDate | null, updatedAt: IsoTimestamp): Promise<boolean>;
  setDeleted(id: Id, deletedAt: IsoTimestamp, updatedAt: IsoTimestamp): Promise<boolean>;
}

export interface RecurringServiceDeps {
  repo: RecurringRepo;
  wallets: Pick<WalletsApi, 'getWallet'> & { listAllWallets?: () => Promise<Wallet[]> };
  transactions: Pick<TransactionsApi, 'getCategory' | 'createRecurringBatch'> & {
    listCategories?: (kind?: CategoryKind) => Promise<Category[]>;
  };
  scheduler: ReminderScheduler;
  settings: SettingsStore;
  clock: Clock;
}

export interface RecurringService {
  list(): Promise<RecurringRuleView[]>; // chưa xóa; theo BR-F06-20
  get(id: Id): Promise<Result<RecurringRuleView>>;
  create(input: CreateRecurringInput): Promise<Result<RecurringRuleView>>;
  update(id: Id, input: UpdateRecurringInput): Promise<Result<RecurringRuleView>>;
  pause(id: Id): Promise<Result<void>>;
  resume(id: Id): Promise<Result<void>>;
  remove(id: Id): Promise<Result<void>>;
  processDue(): Promise<ProcessSummary>; // chạy bù chế độ auto (BR-F06-04); không ném lỗi theo quy tắc
  listDue(): Promise<DueItem[]>; // BR-F06-08
  listUpcoming(days: number): Promise<DueItem[]>; // BR-F06-19 (daysUntil > 0)
  confirmPaid(ruleId: Id): Promise<Result<{ transactionId: Id | null }>>; // null nếu kỳ đã có sẵn
  skipOccurrence(ruleId: Id): Promise<Result<void>>;
  refreshReminders(): Promise<void>; // BR-F06-16
}

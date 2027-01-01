// Kiểu của module `transactions`. Phần F01 và CategoryRepo (F02 §8) cần cho T20;
// phần còn lại của TransactionRepo (F02, F03) và các service thêm ở T21, T24, T26.
import type {
  CategoryKind,
  DateRange,
  FieldError,
  IdGenerator,
  Id,
  IsoDate,
  IsoTimestamp,
  SettingsStore,
  Clock,
  Result,
  TransactionKind,
  TransactionSource,
  Vnd,
} from '@/core/types';
import type { WalletsApi } from '@/modules/wallets';

// --- Domain (01-data-model.md §5) ---------------------------------------

export interface Transaction {
  id: Id;
  kind: TransactionKind;
  walletId: Id;
  categoryId: Id | null;
  amount: Vnd;
  occurredOn: IsoDate;
  note: string | null;
  transferPairId: Id | null;
  source: TransactionSource;
  recurringRuleId: Id | null;
  recurringDueOn: IsoDate | null;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
  deletedAt: IsoTimestamp | null;
}

export interface Category {
  id: Id;
  code: string | null;
  name: string;
  kind: CategoryKind;
  icon: string;
  color: string;
  isDefault: boolean;
  sortOrder: number;
  archivedAt: IsoTimestamp | null;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
}

// --- F01: biểu mẫu -------------------------------------------------------

export interface CreateTransactionInput {
  id: Id; // ui tạo khi mở biểu mẫu (DEC-21)
  kind: 'expense' | 'income';
  amount: number | null; // chưa kiểm tra; null nếu ô trống
  categoryId: Id | null;
  walletId: Id | null;
  occurredOn: string; // chưa kiểm tra; ui gửi YYYY-MM-DD
  note: string | null;
  tagNames: string[]; // tên thẻ do người dùng gõ hoặc chọn; logic chuẩn hóa
  /** Nguồn ghi nhận (mặc định 'manual'; cấm 'recurring' ở đây để giữ bất biến khóa ngoại). */
  source?: 'manual' | 'ocr' | 'notification' | 'chat';
}
export type UpdateTransactionInput = Omit<CreateTransactionInput, 'id' | 'source'>;

/**
 * Cổng Hộp giao dịch nháp cho biểu mẫu: kết quả quét ảnh được giữ ở đó cho tới khi người dùng lưu.
 * Cài đặt ở `config` để `transactions` không phụ thuộc `drafts`.
 */
export interface TransactionInboxPort {
  /** Giữ một khoản; trả id bản nháp, hoặc `null` nếu không giữ được. */
  hold(input: {
    transactionId: Id;
    kind: 'expense' | 'income';
    amount: number;
    occurredOn: IsoDate;
    walletId: Id | null;
    categoryId: Id | null;
    note: string | null;
    lowConfidence: boolean;
    imageUri: string | null;
  }): Promise<Id | null>;
  /** Giao dịch đã lưu từ biểu mẫu. */
  settle(draftId: Id): Promise<void>;
  /** Bản giữ bị thay bằng lần quét khác. */
  discard(draftId: Id): Promise<void>;
}

/** Dữ liệu nháp từ màn hình quét ảnh đẩy vào TransactionForm để người dùng kiểm duyệt 1 chạm. */
export interface TransactionImageDraft {
  kind: 'expense' | 'income';
  amount: number | null;
  categoryId: Id | null;
  occurredOn: IsoDate | null;
  note: string | null;
  source: 'ocr';
  engineLabel: string;
  imageUri?: string | null;
  bankRefCode?: string | null;
  lowConfidenceFields?: ('amount' | 'categoryId' | 'occurredOn' | 'note')[];
  warningBanner?: string | null;
}

export interface FormDefaults {
  kind: 'expense' | 'income';
  walletId: Id | null; // null nếu không có ví nào chưa lưu trữ
  categoryId: Id | null;
  occurredOn: IsoDate;
}

export type FieldErrorKey = 'amount' | 'categoryId' | 'walletId' | 'occurredOn' | 'note' | 'tagNames';
export type FieldErrors = Partial<Record<FieldErrorKey, { code: string; message: string }>>;

export interface ValidationContext {
  today: IsoDate;
  category: { kind: 'expense' | 'income'; archived: boolean } | null; // null = không tìm thấy
  wallet: { archived: boolean } | null;
  existing?: { categoryId: Id | null; walletId: Id }; // chỉ khi sửa
}

// --- Repository (interface ở types.ts, DEC-01) ---------------------------

export interface CategoryRepo {
  list(kind: CategoryKind, includeArchived: boolean): Promise<Category[]>; // ORDER BY sort_order, created_at, id
  findById(id: Id): Promise<Category | null>;
  findActiveByNameKey(kind: CategoryKind, nameKey: string): Promise<Category | null>;
  countActive(kind: CategoryKind): Promise<number>;
  maxSortOrder(kind: CategoryKind): Promise<number>; // 0 nếu chưa có
  firstActive(kind: CategoryKind): Promise<Category | null>; // cho mặc định ở F01
  insert(row: NewCategory): Promise<'created' | 'duplicate'>; // duplicate khi trùng khóa chính
  update(
    id: Id,
    patch: { name: string; nameKey: string; icon: string; color: string },
    updatedAt: IsoTimestamp,
  ): Promise<boolean>;
  setArchived(id: Id, archivedAt: IsoTimestamp | null, updatedAt: IsoTimestamp): Promise<boolean>;
}

/** Dòng ghi vào bảng: hạng mục kèm `name_key`. */
export type NewCategory = Category & { nameKey: string };

export interface CreateCategoryInput {
  id: Id;
  kind: CategoryKind;
  name: string;
  icon: string;
  color: string;
}
export type UpdateCategoryInput = Pick<CreateCategoryInput, 'name' | 'icon' | 'color'>;

export interface Tag {
  id: Id;
  name: string;
  createdAt: IsoTimestamp;
}
export interface TagWithCount extends Tag {
  usageCount: number; // chỉ đếm giao dịch chưa xóa mềm
}
export interface TagRepo {
  listWithCount(): Promise<TagWithCount[]>;
  searchWithCount(nameKeyContains: string): Promise<TagWithCount[]>; // trả mọi thẻ khớp; logic sắp xếp và cắt 8
  findById(id: Id): Promise<Tag | null>;
  findByNameKey(nameKey: string): Promise<Tag | null>;
  rename(id: Id, name: string, nameKey: string, updatedAt?: IsoTimestamp): Promise<boolean>;
  countActiveUsage(id: Id): Promise<number>;
  remove(id: Id): Promise<boolean>; // xóa cứng; liên kết xóa theo (ON DELETE CASCADE)
}

export interface CategoryServiceDeps {
  repo: CategoryRepo;
  clock: Clock;
}
export interface CategoryService {
  list(kind: CategoryKind, opts?: { includeArchived?: boolean }): Promise<Category[]>;
  get(id: Id): Promise<Result<Category>>;
  create(input: CreateCategoryInput): Promise<Result<Category>>;
  update(id: Id, input: UpdateCategoryInput): Promise<Result<Category>>;
  archive(id: Id): Promise<Result<Category>>;
  restore(id: Id): Promise<Result<Category>>;
}

export interface TagServiceDeps {
  repo: TagRepo;
  clock?: Clock;
}
export interface TagService {
  list(): Promise<TagWithCount[]>; // theo BR-F02-16
  search(query: string, excludeNames?: string[]): Promise<TagWithCount[]>; // BR-F02-13, tối đa 8
  rename(id: Id, newName: string): Promise<Result<Tag>>;
  remove(id: Id): Promise<Result<{ detachedFrom: number }>>; // số giao dịch chưa xóa mềm bị gỡ thẻ
}

export interface LastUsed {
  expenseCategoryId: Id | null; // hạng mục của giao dịch cùng loại gần nhất
  incomeCategoryId: Id | null;
  walletId: Id | null; // ví của giao dịch chi/thu gần nhất
}

/** Phần của TransactionRepo mà `getFormDefaults` cần. Interface đầy đủ thêm ở T21. */
export interface TransactionRepoLastUsed {
  getLastUsed(): Promise<LastUsed>;
}

export interface FormDefaultsDeps {
  repo: TransactionRepoLastUsed;
  categories: Pick<CategoryRepo, 'findById' | 'firstActive'>;
  wallets: Pick<WalletsApi, 'getWallet' | 'listActiveWallets'>;
  settings: SettingsStore;
  clock: Clock;
}

// --- F01: repository, dịch vụ ---------------------------------------------

export type ListKind = 'expense' | 'income' | 'transfer';
export interface TransactionFilter {
  // F05 dùng lại cho "bấm vào mảng màu"
  from?: IsoDate;
  to?: IsoDate; // hai đầu đều tính
  kinds?: ListKind[]; // bỏ trống = tất cả
  categoryId?: Id;
  walletId?: Id;
  tagId?: Id;
}
export interface TransactionCursor {
  occurredOn: IsoDate;
  createdAt: IsoTimestamp;
  id: Id;
}

export interface TransactionListItem {
  transaction: Transaction; // với chuyển ví: dòng transfer_out
  transferToWalletId: Id | null; // chỉ có giá trị khi là chuyển ví
  tagNames: string[];
}
export interface TransactionPage {
  items: TransactionListItem[];
  nextCursor: TransactionCursor | null;
}
export interface TransactionDetail {
  transaction: Transaction;
  tagNames: string[];
}

export interface TransactionSnapshot {
  kind: Transaction['kind'];
  categoryId: Id | null;
  walletId: Id;
  occurredOn: IsoDate;
  amount: Vnd;
}
export interface TransactionChangeEvent {
  // phát cho F04 (BR-F01-12)
  action: 'create' | 'update' | 'remove' | 'restore';
  before: TransactionSnapshot | null; // null khi create
  after: TransactionSnapshot | null; // null khi remove
}
export type OnTransactionChanged = (e: TransactionChangeEvent) => void | Promise<void>;

export interface TagInput {
  id: Id; // chỉ dùng nếu thẻ chưa tồn tại
  name: string;
  nameKey: string;
}
export interface TransactionPatch {
  kind: 'expense' | 'income';
  walletId: Id;
  categoryId: Id;
  amount: Vnd;
  occurredOn: IsoDate;
  note: string | null;
}
export interface TransactionListRow {
  transaction: Transaction;
  transferToWalletId: Id | null;
}

/** Phần F01 của TransactionRepo; F02 và F03 thêm phương thức ở T24 và T26. */
export interface TransactionRepo extends TransactionRepoLastUsed {
  create(row: Transaction, tags: TagInput[]): Promise<'created' | 'duplicate'>;
  findById(id: Id): Promise<Transaction | null>; // kể cả đã xóa mềm
  findPair(transferPairId: Id): Promise<Transaction[]>; // 0 hoặc 2 dòng, kể cả đã xóa; transfer_out trước
  update(id: Id, patch: TransactionPatch, tags: TagInput[], updatedAt: IsoTimestamp): Promise<boolean>;
  setDeleted(ids: Id[], deletedAt: IsoTimestamp | null, updatedAt: IsoTimestamp): Promise<number>;
  list(filter: TransactionFilter, cursor: TransactionCursor | null, limit: number): Promise<TransactionListRow[]>;
  getTagNames(transactionIds: Id[]): Promise<Map<Id, string[]>>;
  // F04, F05: tổng hợp (chỉ expense/income, chưa xóa mềm; khoảng đóng hai đầu)
  sumExpenseForCategory(categoryId: Id, range: DateRange): Promise<Vnd>;
  sumByKind(range: DateRange): Promise<KindTotals>;
  sumByCategory(kind: CategoryKind, range: DateRange): Promise<CategoryTotal[]>;
  sumByDay(range: DateRange): Promise<DayTotals[]>;
  /** Thống kê lịch sử theo danh mục (loại xóa mềm và chuyển ví) phục vụ cảnh báo số tiền bất thường (Q7). */
  getCategoryStats(categoryId: Id): Promise<CategoryStats>;
  // F06: ghi một lô giao dịch định kỳ bằng ON CONFLICT DO NOTHING (không dùng INSERT OR IGNORE)
  createRecurringBatch(rows: Transaction[]): Promise<{ createdIds: Id[]; skipped: number }>;
  // F03
  createTransferPair(out: Transaction, inn: Transaction): Promise<'created' | 'duplicate'>;
  updateTransferPair(pairId: Id, patch: TransferPatch, updatedAt: IsoTimestamp): Promise<boolean>;
  /** `excludePairId` rỗng/undefined/null nghĩa là không loại cặp nào (DEC-44). */
  getFlowTotalsByWallet(excludePairId?: Id | null): Promise<FlowTotals[]>;
  /** Chỉ đổi category_id và updated_at (BR-F02-14); không đụng thẻ. */
  updateCategory(id: Id, categoryId: Id, updatedAt: IsoTimestamp): Promise<boolean>;
}

export interface TransactionServiceDeps {
  repo: TransactionRepo;
  categories: Pick<CategoryRepo, 'findById' | 'firstActive'>;
  wallets: Pick<WalletsApi, 'getWallet' | 'listActiveWallets'>;
  settings: SettingsStore;
  clock: Clock;
  newId: IdGenerator;
  onChanged?: OnTransactionChanged;
}

export interface TransactionService {
  getFormDefaults(kind: 'expense' | 'income'): Promise<FormDefaults>;
  create(input: CreateTransactionInput): Promise<Result<Transaction>>;
  get(id: Id): Promise<Result<TransactionDetail>>;
  update(id: Id, input: UpdateTransactionInput): Promise<Result<Transaction>>;
  remove(id: Id): Promise<Result<{ removedIds: Id[] }>>;
  restore(ids: Id[]): Promise<Result<void>>;
  list(filter: TransactionFilter, cursor: TransactionCursor | null, pageSize?: number): Promise<Result<TransactionPage>>;
  changeCategory(id: Id, categoryId: Id): Promise<Result<Transaction>>; // F02, BR-F02-14
}

// --- F03: chuyển ví và số dư -------------------------------------------------

export interface CreateTransferInput {
  id: Id; // = transfer_pair_id
  fromWalletId: Id | null;
  toWalletId: Id | null;
  amount: number | null;
  occurredOn: string;
  note: string | null;
}
export type UpdateTransferInput = Omit<CreateTransferInput, 'id'>;

export interface TransferDetail {
  transferPairId: Id;
  outId: Id;
  inId: Id;
  fromWalletId: Id;
  toWalletId: Id;
  amount: Vnd;
  occurredOn: IsoDate;
  note: string | null;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
}
export interface TransferPatch {
  fromWalletId: Id;
  toWalletId: Id;
  amount: Vnd;
  occurredOn: IsoDate;
  note: string | null;
}

export interface FlowTotals {
  // tổng dòng tiền của một ví, chỉ giao dịch chưa xóa mềm
  walletId: Id;
  income: number;
  expense: number;
  transferIn: number;
  transferOut: number;
}
export interface WalletBalance {
  walletId: Id;
  balance: Vnd;
  archived: boolean;
}
export interface BalanceSummary {
  items: WalletBalance[];
  total: Vnd; // chỉ cộng ví chưa lưu trữ
}
export interface SourceBalanceCheck {
  balanceBefore: Vnd;
  balanceAfter: Vnd;
  negative: boolean;
}

export interface TransferValidationContext {
  today: IsoDate;
  from: { archived: boolean } | null; // null = không tìm thấy (khi fromWalletId có giá trị)
  to: { archived: boolean } | null;
  existing?: { fromWalletId: Id; toWalletId: Id }; // chỉ khi sửa
}
export type TransferFieldErrors = Partial<
  Record<'fromWalletId' | 'toWalletId' | 'amount' | 'occurredOn' | 'note', FieldError>
>;

export interface TransferServiceDeps {
  repo: TransactionRepo;
  wallets: Pick<WalletsApi, 'getWallet'>;
  clock: Clock;
  newId: IdGenerator; // id hai dòng giao dịch
  onChanged?: OnTransactionChanged;
}
export interface TransferService {
  create(input: CreateTransferInput): Promise<Result<TransferDetail>>;
  get(transferPairId: Id): Promise<Result<TransferDetail>>;
  update(transferPairId: Id, input: UpdateTransferInput): Promise<Result<TransferDetail>>;
  checkSourceBalance(p: { fromWalletId: Id; amount: number; excludePairId?: Id }): Promise<Result<SourceBalanceCheck>>;
}

export interface BalanceServiceDeps {
  repo: Pick<TransactionRepo, 'getFlowTotalsByWallet'>;
  wallets: Pick<WalletsApi, 'listAllWallets'>;
}
export interface BalanceService {
  getWalletBalances(opts?: { includeArchived?: boolean }): Promise<BalanceSummary>; // items theo thứ tự ví (BR-F03-10)
}

// --- F04, F05: giao diện công khai cho module khác (00 §5.5.1) ----------------

export interface KindTotals {
  income: Vnd;
  expense: Vnd;
}
export interface CategoryTotal {
  categoryId: Id;
  total: Vnd;
  count: number;
}
export interface CategoryStats {
  categoryId: Id;
  count: number;
  totalAmount: Vnd;
  avgAmount: Vnd;
}
export interface DayTotals {
  date: IsoDate;
  income: Vnd;
  expense: Vnd;
}

export interface RecurringDraft {
  ruleId: Id;
  dueOn: IsoDate;
  occurredOn: IsoDate; // = dueOn (auto) hoặc min(dueOn, hôm nay) (Đã trả)
  kind: CategoryKind;
  walletId: Id;
  categoryId: Id;
  amount: Vnd;
  note: string | null;
}
export interface RecurringBatchResult {
  createdIds: Id[];
  skipped: number; // kỳ đã có (trùng)
}

export interface TransactionsApi {
  getCategory(id: Id): Promise<Category | null>;
  listCategories(kind: CategoryKind, opts?: { includeArchived?: boolean }): Promise<Category[]>;
  sumExpenseForCategory(categoryId: Id, range: DateRange): Promise<Vnd>; // F04
  sumByKind(range: DateRange): Promise<KindTotals>; // F05
  sumByCategory(kind: CategoryKind, range: DateRange): Promise<CategoryTotal[]>; // F05
  sumByDay(range: DateRange): Promise<DayTotals[]>; // F05
  getCategoryStats(categoryId: Id): Promise<CategoryStats>; // F08 (Q7)
  createRecurringBatch(drafts: RecurringDraft[]): Promise<RecurringBatchResult>; // F06
}
export interface TransactionsApiDeps {
  repo: Pick<
    TransactionRepo,
    'sumExpenseForCategory' | 'sumByKind' | 'sumByCategory' | 'sumByDay' | 'getCategoryStats' | 'createRecurringBatch'
  >;
  categories: Pick<CategoryRepo, 'findById' | 'list'>;
  wallets: Pick<WalletsApi, 'getWallet'>;
  clock: Clock;
  newId: IdGenerator; // id các giao dịch định kỳ được tạo
  onChanged?: OnTransactionChanged;
}

// --- Gói dịch vụ cấp cho `ui` của module (do `app/` ghép, vì ui không import config) ---

export interface TransactionReceiptPort {
  attachReceipt(transactionId: Id, sourceUri: string): Promise<{ localUri: string; storagePath: string | null; uploaded: boolean }>;
  getReceiptImageUri(transactionId: Id, source?: TransactionSource): Promise<string | null>;
}

export interface DuplicateTransactionMatch {
  existingId: Id;
  existingAmount: Vnd;
  existingOccurredOn: IsoDate;
  existingNote: string | null;
  existingCategoryId: Id | null;
  existingWalletId: Id;
  existingSource: TransactionSource;
  score: number;
  mergedNote: string | null;
  mergedOccurredOn: IsoDate;
  mergedCategoryId: Id | null;
}

export interface TransactionDuplicatePort {
  findDuplicate(input: {
    kind: 'expense' | 'income';
    amount: Vnd;
    occurredOn: IsoDate;
    note: string | null;
    categoryId: Id | null;
    source: 'ocr' | 'notification';
    bankRefCode?: string | null;
  }): Promise<DuplicateTransactionMatch | null>;
}

export interface TransactionUi {
  transactions: TransactionService;
  categories: CategoryService;
  tags: TagService;
  transfers: TransferService;
  balances: BalanceService;
  wallets: WalletsApi & { getDefaultWalletId(): Promise<Id | null> };
  receipts?: TransactionReceiptPort;
  dedup?: TransactionDuplicatePort;
  inbox?: TransactionInboxPort;
  newId: () => Id;
  today: () => IsoDate;
}

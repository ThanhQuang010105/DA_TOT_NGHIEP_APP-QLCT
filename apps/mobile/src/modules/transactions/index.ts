// Cửa chung của module `transactions`. Phần xuất khẩu mở rộng dần theo T24–T30.
export type {
  Category,
  LastUsed,
  TagInput,
  TransactionListRow,
  TransactionPatch,
  CategoryRepo,
  CreateTransactionInput,
  DuplicateTransactionMatch,
  FieldErrors,
  FormDefaults,
  OnTransactionChanged,
  Transaction,
  TransactionChangeEvent,
  TransactionCursor,
  TransactionDetail,
  TransactionDuplicatePort,
  TransactionFilter,
  TransactionImageDraft,
  TransactionListItem,
  TransactionPage,
  TransactionReceiptPort,
  TransactionRepo,
  TransactionService,
  TransactionServiceDeps,
  TransactionUi,
  TransactionSnapshot,
  UpdateTransactionInput,
  ValidationContext,
} from './types';
export { createTransactionService } from './logic/createTransactionService';
export { groupByDate } from './logic/groupByDate';
export type { DateGroup } from './logic/groupByDate';
export { getFormDefaults } from './logic/formDefaults';
export {
  canSubmitTransactionDraft,
  checkExpenseBalanceForForm,
  normalizeNote,
  normalizeTagList,
  validateTransactionDraft,
  type ExpenseBalanceCheck,
} from './logic/validateDraft';
export type {
  CategoryService,
  CategoryServiceDeps,
  CreateCategoryInput,
  NewCategory,
  Tag,
  TagRepo,
  TagService,
  TagServiceDeps,
  TagWithCount,
  UpdateCategoryInput,
} from './types';
export { createCategoryService } from './logic/categoryService';
export { createTagService } from './logic/tagService';
export { canQuickChangeCategory, validateCategoryDraft } from './logic/validateCategory';
export { createCategoryRepo } from './data/categoryRepo';
export { createTagRepo } from './data/tagRepo';
export type {
  BalanceService,
  BalanceServiceDeps,
  BalanceSummary,
  CreateTransferInput,
  FlowTotals,
  SourceBalanceCheck,
  TransferDetail,
  TransferPatch,
  TransferService,
  TransferServiceDeps,
  TransactionInboxPort,
  UpdateTransferInput,
  WalletBalance,
} from './types';
export { createTransferService } from './logic/transferService';
export { createBalanceService } from './logic/balanceService';
export { validateTransferDraft } from './logic/validateTransfer';
export type {
  CategoryStats,
  CategoryTotal,
  DayTotals,
  KindTotals,
  RecurringBatchResult,
  RecurringDraft,
  TransactionsApi,
  TransactionsApiDeps,
} from './types';
export { createTransactionsApi } from './logic/transactionsApi';
export { createTransactionRepo } from './data/transactionRepo';


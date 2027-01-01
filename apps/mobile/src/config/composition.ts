/**
 * Chỗ ghép phụ thuộc (PRP-10, 00 §5.6): nơi DUY NHẤT tạo repo và dịch vụ của mọi module, theo thứ tự
 * wallets → transactions → các module còn lại, rồi đưa cho `app/`. Không import expo ở đây để test được bằng Node;
 * mở cơ sở dữ liệu thật nằm ở `bootstrap.ts`.
 */
import type { Clock, Id, IdGenerator, Result, SettingsStore } from '@/core/types';
import { createNoopAuthService, type AuthService, type AuthSession, type SignOutOptions } from '@/infra/auth';
import { createNoopConnectivityProbe, type ConnectivityProbe } from '@/infra/connectivity';
import { createNoopNetworkMonitor, type NetworkMonitor } from '@/infra/networkMonitor';
import { createNoopRealtimeSync, type RealtimeSyncController } from '@/infra/realtimeSync';
import { createNoopReceiptStorage, type ReceiptStorageService } from '@/infra/receiptStorage';
import { createSettingsStore } from '@/infra/settings';
import type { SqlDb } from '@/infra/sqlDb';
import { createNoopSyncService, type SyncResult, type SyncService, type SyncState, type SyncStatus } from '@/infra/sync';
import {
  createBudgetRepo,
  createBudgetService,
  noopBudgetNotifier,
  type BudgetNotifier,
  type BudgetService,
} from '@/modules/budgets';
import {
  createCaptureService,
  createTextCaptureService,
  noopOfflineTextRecognizer,
  noopReceiptOcrEngine,
  noopTextParserEngine,
  type CaptureService,
  type OfflineTextRecognizerPort,
  type ReceiptOcrEngine,
  type TextCaptureService,
  type TextParserEngine,
} from '@/modules/capture';
import { createDraftRepo, createDraftsService, type DraftsService } from '@/modules/drafts';
import { createGoalRepo, createGoalService, type GoalService } from '@/modules/goals';
import {
  createRecurringRepo,
  createRecurringService,
  noopReminderScheduler,
  type RecurringService,
  type ReminderScheduler,
} from '@/modules/recurring';
import { createReportService, type ReportService } from '@/modules/reports';
import {
  createBalanceService,
  createCategoryRepo,
  createCategoryService,
  createTagRepo,
  createTagService,
  createTransactionRepo,
  createTransactionService,
  createTransactionsApi,
  createTransferService,
  type BalanceService,
  type CategoryService,
  type TagService,
  type TransactionChangeEvent,
  type TransactionService,
  type TransactionsApi,
  type TransferService,
} from '@/modules/transactions';
import { createWalletRepo, createWalletService, type Wallet, type WalletService } from '@/modules/wallets';

export type { AuthService, AuthSession, ConnectivityProbe, NetworkMonitor, RealtimeSyncController, ReceiptStorageService, SignOutOptions, SyncResult, SyncService, SyncState, SyncStatus };

export interface CompositionDeps {
  db: SqlDb;
  clock: Clock;
  ids: IdGenerator;
  /** Bản "không làm gì" cho đến khi `infra` có thông báo thật (T72). */
  budgetNotifier?: BudgetNotifier;
  reminderScheduler?: ReminderScheduler;
  receiptOcr?: ReceiptOcrEngine;
  offlineRecognizer?: OfflineTextRecognizerPort;
  textParser?: TextParserEngine;
  receiptStorage?: ReceiptStorageService;
  auth?: AuthService;
  sync?: SyncService;
  realtime?: RealtimeSyncController;
  network?: NetworkMonitor;
  connectivity?: ConnectivityProbe;
}

export interface OnboardingService {
  isOnboarded(): Promise<boolean>;
  /**
   * SCR-01: tạo ví đầu tiên + đặt ví mặc định + ghi `onboarded` trong MỘT giao dịch SQL (10 §9).
   * Nếu đã có ví (cài lại giữa chừng) thì không tạo thêm, chỉ ghi `default_wallet_id` và `onboarded`.
   */
  complete(input: { id: Id; name: string; initialBalance: number | null }): Promise<Result<void>>;
}

export interface AppServices {
  clock: Clock;
  ids: IdGenerator;
  onboarding: OnboardingService;
  settings: SettingsStore;
  wallets: WalletService;
  transactions: TransactionService;
  categories: CategoryService;
  tags: TagService;
  transfers: TransferService;
  balances: BalanceService;
  transactionsApi: TransactionsApi;
  budgets: BudgetService;
  reports: ReportService;
  recurring: RecurringService;
  goals: GoalService;
  capture: CaptureService;
  textCapture: TextCaptureService;
  /** Hộp giao dịch nháp: khoản từ chat / ảnh chờ người dùng xác nhận. */
  drafts: DraftsService;
  receiptStorage: ReceiptStorageService;
  auth: AuthService;
  sync: SyncService;
  realtime: RealtimeSyncController;
  network: NetworkMonitor;
  connectivity: ConnectivityProbe;
  /**
   * Việc cần làm mỗi lần mở app (11 §5): chạy bù giao dịch định kỳ rồi lập lại lịch nhắc.
   * `processDue` đã tự gọi `refreshReminders`; không ném lỗi theo từng quy tắc.
   */
  runStartupTasks(): Promise<void>;
}

export function composeApp(deps: CompositionDeps): AppServices {
  const { db, clock, ids } = deps;
  const settings = createSettingsStore(db, clock);
  const auth = deps.auth ?? createNoopAuthService();
  const sync = deps.sync ?? createNoopSyncService();
  const realtime = deps.realtime ?? createNoopRealtimeSync();
  const network = deps.network ?? createNoopNetworkMonitor();
  const connectivity = deps.connectivity ?? createNoopConnectivityProbe(true);
  const receiptStorage = deps.receiptStorage ?? createNoopReceiptStorage();

  // 1. wallets (đáy của đồ thị phụ thuộc)
  const walletRepo = createWalletRepo(db);
  const wallets = createWalletService({ repo: walletRepo, settings, clock });

  // 2. transactions → wallets
  const categoryRepo = createCategoryRepo(db);
  const tagRepo = createTagRepo(db);
  const txRepo = createTransactionRepo(db);

  // `budgets` phụ thuộc `transactions` nhưng `transactions` phát sự kiện cho `budgets` qua hàm này
  // (luật 7: transactions không import budgets). Gán sau khi budgets được tạo.
  let budgets: BudgetService | null = null;
  const onChanged = async (e: TransactionChangeEvent) => {
    await budgets?.onTransactionChanged(e);
  };

  const transactions = createTransactionService({
    repo: txRepo,
    categories: categoryRepo,
    wallets,
    settings,
    clock,
    newId: ids,
    onChanged,
  });
  const categories = createCategoryService({ repo: categoryRepo, clock });
  const tags = createTagService({ repo: tagRepo, clock });
  const transfers = createTransferService({ repo: txRepo, wallets, clock, newId: ids, onChanged });
  const balances = createBalanceService({ repo: txRepo, wallets });
  const transactionsApi = createTransactionsApi({
    repo: txRepo,
    categories: categoryRepo,
    wallets,
    clock,
    newId: ids,
    onChanged,
  });

  // 3. các module còn lại
  budgets = createBudgetService({
    repo: createBudgetRepo(db),
    transactions: transactionsApi,
    notifier: deps.budgetNotifier ?? noopBudgetNotifier,
    settings,
    clock,
  });
  const reports = createReportService({ transactions: transactionsApi, clock });
  const recurring = createRecurringService({
    repo: createRecurringRepo(db),
    wallets: {
      getWallet: (id) => wallets.getWallet(id),
      listAllWallets: () => wallets.listAllWallets(),
    },
    transactions: {
      getCategory: (id) => transactionsApi.getCategory(id),
      createRecurringBatch: (drafts) => transactionsApi.createRecurringBatch(drafts),
      listCategories: async (k) =>
        k
          ? transactionsApi.listCategories(k, { includeArchived: true })
          : [
              ...(await transactionsApi.listCategories('expense', { includeArchived: true })),
              ...(await transactionsApi.listCategories('income', { includeArchived: true })),
            ],
    },
    scheduler: deps.reminderScheduler ?? noopReminderScheduler,
    settings,
    clock,
  });
  const goals = createGoalService({ repo: createGoalRepo(db), clock });
  const capture = createCaptureService({
    ocr: deps.receiptOcr ?? noopReceiptOcrEngine,
    offlineRecognizer: deps.offlineRecognizer ?? noopOfflineTextRecognizer,
    clock,
  });
  const textCapture = createTextCaptureService({
    parser: deps.textParser ?? noopTextParserEngine,
    clock,
    ids,
  });

  const drafts = createDraftsService({
    repo: createDraftRepo(db),
    transactions,
    transfers,
    balances,
    categories: transactionsApi,
    attachReceipt: (transactionId, imageUri) => receiptStorage.attachReceipt(transactionId, imageUri),
    clock,
  });

  const onboarding: OnboardingService = {
    async isOnboarded() {
      return (await settings.get('onboarded')) === '1';
    },
    async complete(input) {
      class Abort extends Error {
        constructor(readonly result: Result<Wallet>) {
          super('ONBOARDING_ABORT');
        }
      }
      try {
        await db.withTransactionAsync(async () => {
          const existing = (await wallets.listActiveWallets())[0];
          let walletId = existing?.id;
          if (!existing) {
            const r = await wallets.create({ id: input.id, name: input.name, type: 'cash', initialBalance: input.initialBalance, color: '#2E7D32' });
            if (!r.ok) throw new Abort(r);
            walletId = r.value.id;
          }
          await settings.set('default_wallet_id', walletId!);
          await settings.set('onboarded', '1');
        });
        return { ok: true, value: undefined };
      } catch (e) {
        if (e instanceof Abort) return e.result.ok ? { ok: true, value: undefined } : e.result;
        throw e;
      }
    },
  };

  return {
    clock,
    ids,
    onboarding,
    settings,
    wallets,
    transactions,
    categories,
    tags,
    transfers,
    balances,
    transactionsApi,
    budgets,
    reports,
    recurring,
    goals,
    capture,
    textCapture,
    drafts,
    receiptStorage,
    auth,
    sync,
    realtime,
    network,
    connectivity,
    async runStartupTasks() {
      await recurring.processDue();
      try {
        await drafts.maintain();
      } catch (e) {
        console.warn('Bảo trì hộp nháp lỗi, bỏ qua:', e);
      }
    },
  };
}

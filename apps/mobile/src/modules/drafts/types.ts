import type { Clock, Id, IsoDate, IsoTimestamp, Result, Vnd } from '@/core/types';
import type { UnusualAmountWarning } from '@/modules/capture';
import type {
  BalanceService,
  Category,
  TransactionService,
  TransactionsApi,
  TransferService,
} from '@/modules/transactions';
import type { Wallet } from '@/modules/wallets';

export type DraftStatus = 'pending' | 'confirmed' | 'rejected' | 'expired';
export type DraftOrigin = 'chat' | 'receipt' | 'voice';
export type DraftKind = 'expense' | 'income';

/** Khoản nghi là chuyển tiền giữa hai ví của chính người dùng; người dùng quyết định khi xác nhận. */
export interface DraftTransfer {
  fromWalletId: Id | null;
  toWalletId: Id | null;
}

export interface Draft {
  id: Id;
  /** Id của giao dịch (hoặc cặp chuyển ví) sẽ tạo khi xác nhận, để không lưu hai lần. */
  transactionId: Id;
  status: DraftStatus;
  origin: DraftOrigin;
  kind: DraftKind;
  amount: Vnd;
  occurredOn: IsoDate;
  walletId: Id | null;
  categoryId: Id | null;
  note: string | null;
  transfer: DraftTransfer | null;
  lowConfidence: boolean;
  /** Ảnh hóa đơn trên máy này (không đồng bộ). */
  imageUri: string | null;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
}

export type NewDraftInput = Pick<
  Draft,
  'id' | 'transactionId' | 'origin' | 'kind' | 'amount' | 'occurredOn' | 'walletId' | 'categoryId' | 'note'
> & {
  transfer?: DraftTransfer | null;
  lowConfidence?: boolean;
  imageUri?: string | null;
};

export type DraftPatch = Partial<
  Pick<Draft, 'kind' | 'amount' | 'occurredOn' | 'walletId' | 'categoryId' | 'note' | 'transfer'>
>;

export interface DuplicateHit {
  id: Id;
  amount: Vnd;
  occurredOn: IsoDate;
  note: string | null;
  /** `true` khi trùng với một bản nháp khác, `false` khi trùng với giao dịch đã lưu. */
  isDraft: boolean;
}

export interface DraftWarnings {
  duplicate: DuplicateHit | null;
  unusual: UnusualAmountWarning | null;
}

export interface DraftsService {
  /** Thêm bản nháp; gọi lại cùng `id` thì trả bản đã có. */
  add(input: NewDraftInput): Promise<Result<Draft>>;
  get(id: Id): Promise<Result<Draft>>;
  list(statuses?: DraftStatus[]): Promise<Draft[]>; // mặc định ['pending'], mới nhất trước
  countPending(): Promise<number>;
  update(id: Id, patch: DraftPatch): Promise<Result<Draft>>;
  warningsOf(id: Id): Promise<DraftWarnings>;
  /** Cửa duy nhất biến bản nháp thành giao dịch; gọi nhiều lần vẫn chỉ một giao dịch. */
  confirm(id: Id, options?: { asTransfer?: boolean }): Promise<Result<Draft>>;
  /** Xác nhận các khoản không có cảnh báo; khoản có cảnh báo để lại cho người dùng xem. */
  confirmClean(): Promise<{ saved: number; skipped: number }>;
  reject(id: Id): Promise<Result<Draft>>;
  restore(id: Id): Promise<Result<Draft>>;
  /** Giao dịch đã được lưu ở màn hình khác (biểu mẫu): đóng bản nháp. */
  close(id: Id): Promise<void>;
  /** Bản nháp bị thay bằng bản khác (quét lại ảnh). */
  discard(id: Id): Promise<void>;
  /** Đóng bản nháp đã có giao dịch và cho hết hạn bản quá cũ. */
  maintain(): Promise<void>;
}

export interface DraftRepo {
  insert(draft: Draft): Promise<'created' | 'duplicate'>;
  findById(id: Id): Promise<Draft | null>;
  list(statuses: DraftStatus[]): Promise<Draft[]>;
  save(draft: Draft): Promise<void>;
}

export interface DraftsServiceDeps {
  repo: DraftRepo;
  transactions: Pick<TransactionService, 'create' | 'get' | 'list'>;
  transfers: Pick<TransferService, 'create' | 'get'>;
  balances: Pick<BalanceService, 'getWalletBalances'>;
  categories: Pick<TransactionsApi, 'getCategoryStats'>;
  attachReceipt?: (transactionId: Id, imageUri: string) => Promise<unknown>;
  clock: Clock;
}

/** Cổng cho các màn hình hộp nháp. */
export interface DraftsUi {
  drafts: DraftsService;
  categoriesOf(kind: DraftKind): Promise<Category[]>;
  activeWallets(): Promise<Wallet[]>;
  balances(): Promise<Record<string, number>>;
  today(): IsoDate;
}

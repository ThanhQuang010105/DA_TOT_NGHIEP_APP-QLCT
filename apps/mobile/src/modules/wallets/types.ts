import type {
  Clock,
  FieldError,
  Id,
  IsoTimestamp,
  Result,
  SettingsStore,
  Vnd,
  WalletType,
} from '@/core/types';

export interface Wallet {
  id: Id;
  name: string;
  type: WalletType;
  initialBalance: Vnd;
  color: string;
  sortOrder: number;
  archivedAt: IsoTimestamp | null;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
}

export interface CreateWalletInput {
  id: Id;
  name: string;
  type: WalletType;
  initialBalance: number | null; // chưa kiểm tra; null = ô trống = 0
  color: string;
}
export type UpdateWalletInput = Omit<CreateWalletInput, 'id'>;

/** Phần module khác được dùng (00 §5.5.1). */
export interface WalletsApi {
  getWallet(id: Id): Promise<Wallet | null>; // kể cả đã lưu trữ
  listActiveWallets(): Promise<Wallet[]>; // chưa lưu trữ, theo BR-F03-10
  listAllWallets(): Promise<Wallet[]>; // cả đã lưu trữ
}

export interface WalletFieldErrors {
  name?: FieldError;
  type?: FieldError;
  initialBalance?: FieldError;
  color?: FieldError;
}
export interface ValidWalletValue {
  name: string;
  nameKey: string;
  type: WalletType;
  initialBalance: Vnd;
  color: string;
}

/** Dòng ghi vào bảng: ví kèm `name_key`. */
export type NewWallet = Wallet & { nameKey: string };

export interface WalletPatch {
  name: string;
  nameKey: string;
  type: WalletType;
  initialBalance: Vnd;
  color: string;
}

/** Interface repository đặt ở types.ts của module (DEC-01). */
export interface WalletRepo {
  list(includeArchived: boolean): Promise<Wallet[]>; // ORDER BY sort_order, created_at, id
  findById(id: Id): Promise<Wallet | null>;
  findActiveByNameKey(nameKey: string): Promise<Wallet | null>;
  countActive(): Promise<number>;
  maxSortOrder(): Promise<number>; // 0 nếu chưa có; kể cả ví đã lưu trữ
  insert(row: NewWallet): Promise<'created' | 'duplicate'>; // duplicate khi trùng khóa chính
  update(id: Id, patch: WalletPatch, updatedAt: IsoTimestamp): Promise<boolean>;
  /** Ném DomainError khi lưu trữ ví cuối cùng hoặc khôi phục trùng tên. */
  setArchived(id: Id, archivedAt: IsoTimestamp | null, updatedAt: IsoTimestamp): Promise<boolean>;
  /** Đã từng có giao dịch hoặc quy tắc định kỳ (kể cả đã xóa mềm). */
  isReferenced(id: Id): Promise<boolean>;
  /** Xóa hẳn. Ném DomainError `WALLET_IN_USE` hoặc `WALLET_LAST_ACTIVE`. */
  remove(id: Id): Promise<boolean>;
}

export interface WalletServiceDeps {
  repo: WalletRepo;
  settings: SettingsStore;
  clock: Clock;
}

export interface WalletService extends WalletsApi {
  create(input: CreateWalletInput): Promise<Result<Wallet>>;
  update(id: Id, input: UpdateWalletInput): Promise<Result<Wallet>>;
  archive(id: Id): Promise<Result<Wallet>>;
  restore(id: Id): Promise<Result<Wallet>>;
  /** true nếu ví chưa dùng và không phải ví đang dùng cuối cùng. */
  canDelete(id: Id): Promise<boolean>;
  remove(id: Id): Promise<Result<void>>;
  setDefault(id: Id): Promise<Result<void>>;
  getDefaultWalletId(): Promise<Id | null>; // theo BR-F03-09; null nếu không còn ví đang dùng
}

/** Số dư các ví do màn hình ghép (app/) cấp, vì `wallets` không biết giao dịch (00 §5.5). */
export interface BalanceLookup {
  items: { walletId: Id; balance: number; archived: boolean }[];
  total: number;
}

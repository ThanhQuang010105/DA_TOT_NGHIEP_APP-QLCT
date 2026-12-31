// Đối tượng giả cho test `logic` (20 §2). Không import từ mã chạy thật ngoài kiểu và hàm thuần.
import { createClock } from '@/infra/clock';
import { DomainError } from '@/core/errors';
import type { Clock, Id, IsoTimestamp, SettingKey, SettingsStore, Vnd } from '@/core/types';
import type { NewWallet, Wallet, WalletRepo } from '@/modules/wallets';

/** Đồng hồ cố định `2026-11-26T03:00:00.000Z` = 10:00 UTC+7, hôm nay 2026-11-26 (REQ-TST-03). */
export const FIXED_NOW = '2026-11-26T03:00:00.000Z' as IsoTimestamp;
export const fixedClock: Clock = createClock(() => Date.parse(FIXED_NOW));
/** Đồng hồ cố định tại một mốc UTC tùy ý (cho test qua ranh giới ngày/kỳ). */
export const clockAt = (iso: string): Clock => createClock(() => Date.parse(iso));

export class FakeSettings implements SettingsStore {
  readonly values = new Map<string, string>();
  readonly setCalls: { key: SettingKey; value: string }[] = [];
  constructor(initial: Partial<Record<SettingKey, string>> = {}) {
    for (const [k, v] of Object.entries(initial)) this.values.set(k, v as string);
  }
  async get(key: SettingKey) {
    return this.values.get(key) ?? null;
  }
  async set(key: SettingKey, value: string) {
    this.setCalls.push({ key, value });
    this.values.set(key, value);
  }
}

export function makeWallet(p: Partial<NewWallet> & { id: Id; name: string }): NewWallet {
  return {
    type: 'cash',
    initialBalance: 0 as Vnd,
    color: '#2E7D32',
    sortOrder: 1,
    archivedAt: null,
    createdAt: FIXED_NOW,
    updatedAt: FIXED_NOW,
    nameKey: p.name.toLowerCase(),
    ...p,
  };
}

const strip = (w: NewWallet): Wallet => {
  const { nameKey: _nameKey, ...rest } = w;
  return rest;
};

export class FakeWalletRepo implements WalletRepo {
  rows: NewWallet[];
  /** Ép `countActive` trả giá trị cố định (ví dụ 20 để thử giới hạn). */
  countActiveOverride: number | null = null;
  /** Ép `insert` trả 'duplicate' để thử bấm lưu hai lần. */
  forceDuplicate = false;
  readonly insertCalls: NewWallet[] = [];
  readonly updateCalls: { id: Id; patch: Parameters<WalletRepo['update']>[1]; updatedAt: IsoTimestamp }[] = [];

  constructor(rows: NewWallet[] = []) {
    this.rows = rows.map((r) => ({ ...r }));
  }

  private sorted() {
    return [...this.rows].sort(
      (a, b) => a.sortOrder - b.sortOrder || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id),
    );
  }
  async list(includeArchived: boolean) {
    return this.sorted().filter((w) => includeArchived || !w.archivedAt).map(strip);
  }
  async findById(id: Id) {
    const w = this.rows.find((r) => r.id === id);
    return w ? strip(w) : null;
  }
  async findActiveByNameKey(nameKey: string) {
    const w = this.rows.find((r) => r.nameKey === nameKey && !r.archivedAt);
    return w ? strip(w) : null;
  }
  async countActive() {
    return this.countActiveOverride ?? this.rows.filter((r) => !r.archivedAt).length;
  }
  async maxSortOrder() {
    return this.rows.reduce((m, r) => Math.max(m, r.sortOrder), 0);
  }
  async insert(row: NewWallet) {
    this.insertCalls.push(row);
    if (this.forceDuplicate || this.rows.some((r) => r.id === row.id)) return 'duplicate' as const;
    this.rows.push({ ...row });
    return 'created' as const;
  }
  async update(id: Id, patch: Parameters<WalletRepo['update']>[1], updatedAt: IsoTimestamp) {
    this.updateCalls.push({ id, patch, updatedAt });
    const w = this.rows.find((r) => r.id === id);
    if (!w) return false;
    Object.assign(w, patch, { updatedAt });
    return true;
  }
  async setArchived(id: Id, archivedAt: IsoTimestamp | null, updatedAt: IsoTimestamp) {
    const w = this.rows.find((r) => r.id === id);
    if (!w) return false;
    if (archivedAt === null && this.rows.some((r) => r.id !== id && r.nameKey === w.nameKey && !r.archivedAt)) {
      throw new DomainError('WALLET_RESTORE_CONFLICT');
    }
    w.archivedAt = archivedAt;
    w.updatedAt = updatedAt;
    return true;
  }
  /** Id ví được coi là đã có giao dịch / định kỳ. */
  readonly referenced = new Set<Id>();
  async isReferenced(id: Id) {
    return this.referenced.has(id);
  }
  async remove(id: Id) {
    if (this.referenced.has(id)) throw new DomainError('WALLET_IN_USE');
    const before = this.rows.length;
    this.rows = this.rows.filter((r) => r.id !== id);
    return this.rows.length < before;
  }
}

/** Dữ liệu cơ sở của F03 §12.4: hai ví đang dùng. */
export function baseWallets(): NewWallet[] {
  return [
    makeWallet({ id: 'w_cash', name: 'Tiền mặt', nameKey: 'tiền mặt', type: 'cash', initialBalance: 1_000_000 as Vnd, sortOrder: 1 }),
    makeWallet({ id: 'w_mb', name: 'MB Bank', nameKey: 'mb bank', type: 'bank', initialBalance: 5_000_000 as Vnd, sortOrder: 2, color: '#1976D2' }),
  ];
}

// --- Giao dịch ---------------------------------------------------------------
import type {
  LastUsed,
  TagInput,
  Transaction,
  TransactionCursor,
  TransactionFilter,
  TransactionListRow,
  TransactionPatch,
  TransactionRepo,
  TransferPatch,
  FlowTotals,
} from '@/modules/transactions';
import type { CategoryKind, DateRange, IsoDate } from '@/core/types';

export function makeTx(p: Partial<Transaction> & { id: Id }): Transaction {
  return {
    kind: 'expense',
    walletId: 'w1',
    categoryId: 'cat_food',
    amount: 50000 as Vnd,
    occurredOn: '2026-11-26' as IsoDate,
    note: null,
    transferPairId: null,
    source: 'manual',
    recurringRuleId: null,
    recurringDueOn: null,
    createdAt: '2026-11-20T00:00:00.000Z' as IsoTimestamp,
    updatedAt: '2026-11-20T00:00:00.000Z' as IsoTimestamp,
    deletedAt: null,
    ...p,
  };
}

export class FakeTransactionRepo implements TransactionRepo {
  rows: Transaction[];
  forceDuplicate = false;
  lastUsed: LastUsed = { expenseCategoryId: null, incomeCategoryId: null, walletId: null };
  /** Kết quả `list` trả về (cắt theo `limit`). */
  listRows: TransactionListRow[] = [];
  readonly createCalls: { row: Transaction; tags: TagInput[] }[] = [];
  readonly updateCalls: { id: Id; patch: TransactionPatch; tags: TagInput[]; updatedAt: IsoTimestamp }[] = [];
  readonly setDeletedCalls: { ids: Id[]; deletedAt: IsoTimestamp | null; updatedAt: IsoTimestamp }[] = [];
  readonly listCalls: { filter: TransactionFilter; cursor: TransactionCursor | null; limit: number }[] = [];

  constructor(rows: Transaction[] = []) {
    this.rows = rows.map((r) => ({ ...r }));
  }
  async getLastUsed() {
    return this.lastUsed;
  }
  async create(row: Transaction, tags: TagInput[]) {
    this.createCalls.push({ row, tags });
    if (this.forceDuplicate || this.rows.some((r) => r.id === row.id)) return 'duplicate' as const;
    this.rows.push({ ...row });
    return 'created' as const;
  }
  async findById(id: Id) {
    const r = this.rows.find((x) => x.id === id);
    return r ? { ...r } : null;
  }
  async findPair(pairId: Id) {
    return this.rows
      .filter((r) => r.transferPairId === pairId)
      .sort((a, b) => (a.kind < b.kind ? 1 : -1))
      .map((r) => ({ ...r }));
  }
  async update(id: Id, patch: TransactionPatch, tags: TagInput[], updatedAt: IsoTimestamp) {
    this.updateCalls.push({ id, patch, tags, updatedAt });
    const r = this.rows.find((x) => x.id === id && x.deletedAt === null);
    if (!r) return false;
    Object.assign(r, patch, { updatedAt });
    return true;
  }
  async setDeleted(ids: Id[], deletedAt: IsoTimestamp | null, updatedAt: IsoTimestamp) {
    this.setDeletedCalls.push({ ids, deletedAt, updatedAt });
    let n = 0;
    for (const r of this.rows) {
      if (!ids.includes(r.id)) continue;
      if (deletedAt !== null ? r.deletedAt === null : r.deletedAt !== null) {
        r.deletedAt = deletedAt;
        r.updatedAt = updatedAt;
        n++;
      }
    }
    return n;
  }
  async list(filter: TransactionFilter, cursor: TransactionCursor | null, limit: number) {
    this.listCalls.push({ filter, cursor, limit });
    return this.listRows.slice(0, limit);
  }
  async getTagNames(_ids: Id[]) {
    return new Map<Id, string[]>();
  }
  // F04, F05: dữ liệu giả cho tổng hợp
  async sumExpenseForCategory(_c: Id, _r: DateRange) {
    return 0 as Vnd;
  }
  async sumByKind(_r: DateRange) {
    return { income: 0 as Vnd, expense: 0 as Vnd };
  }
  async sumByCategory(_k: CategoryKind, _r: DateRange) {
    return [];
  }
  async sumByDay(_r: DateRange) {
    return [];
  }
  async getCategoryStats(categoryId: Id) {
    const matched = this.rows.filter(
      (r) => r.categoryId === categoryId && r.deletedAt === null && (r.kind === 'expense' || r.kind === 'income'),
    );
    const total = matched.reduce((sum, r) => sum + r.amount, 0);
    return {
      categoryId,
      count: matched.length,
      totalAmount: total as Vnd,
      avgAmount: (matched.length > 0 ? Math.round(total / matched.length) : 0) as Vnd,
    };
  }
  // F06
  readonly batchCalls: Transaction[][] = [];
  async createRecurringBatch(rows: Transaction[]) {
    this.batchCalls.push(rows);
    const createdIds: Id[] = [];
    let skipped = 0;
    for (const r of rows) {
      if (this.rows.some((x) => x.recurringRuleId === r.recurringRuleId && x.recurringDueOn === r.recurringDueOn)) skipped++;
      else {
        this.rows.push({ ...r });
        createdIds.push(r.id);
      }
    }
    return { createdIds, skipped };
  }
  // F03
  readonly pairCalls: { out: Transaction; inn: Transaction }[] = [];
  readonly updatePairCalls: { pairId: Id; patch: TransferPatch; updatedAt: IsoTimestamp }[] = [];
  readonly flowCalls: (Id | null | undefined)[] = [];
  forceDuplicatePair = false;
  updatePairResult = true;
  /** Kết quả `getFlowTotalsByWallet`, có thể phụ thuộc cặp bị loại. */
  flowResult: (exclude?: Id | null) => FlowTotals[] = () => [];
  async createTransferPair(out: Transaction, inn: Transaction) {
    this.pairCalls.push({ out, inn });
    if (this.forceDuplicatePair || this.rows.some((r) => r.transferPairId === out.transferPairId)) return 'duplicate' as const;
    this.rows.push({ ...out }, { ...inn });
    return 'created' as const;
  }
  async updateTransferPair(pairId: Id, patch: TransferPatch, updatedAt: IsoTimestamp) {
    this.updatePairCalls.push({ pairId, patch, updatedAt });
    return this.updatePairResult;
  }
  async getFlowTotalsByWallet(excludePairId?: Id | null) {
    this.flowCalls.push(excludePairId);
    return this.flowResult(excludePairId);
  }
  readonly updateCategoryCalls: { id: Id; categoryId: Id; updatedAt: IsoTimestamp }[] = [];
  async updateCategory(id: Id, categoryId: Id, updatedAt: IsoTimestamp) {
    this.updateCategoryCalls.push({ id, categoryId, updatedAt });
    const r = this.rows.find((x) => x.id === id && x.deletedAt === null);
    if (!r) return false;
    r.categoryId = categoryId;
    r.updatedAt = updatedAt;
    return true;
  }
}

// --- Hạng mục và thẻ ---------------------------------------------------------
import type { CategoryRepo, NewCategory, Tag, TagRepo, TagWithCount } from '@/modules/transactions';


export function makeCategory(p: Partial<NewCategory> & { id: Id; name: string; kind: CategoryKind }): NewCategory {
  return {
    code: null,
    nameKey: p.name.toLowerCase(),
    icon: 'ellipsis',
    color: '#616161',
    isDefault: true,
    sortOrder: 1,
    archivedAt: null,
    createdAt: FIXED_NOW,
    updatedAt: FIXED_NOW,
    ...p,
  };
}

const stripCat = (c: NewCategory) => {
  const { nameKey: _nameKey, ...rest } = c;
  return rest;
};

export class FakeCategoryRepo implements CategoryRepo {
  rows: NewCategory[];
  countActiveOverride: number | null = null;
  forceDuplicate = false;
  readonly insertCalls: NewCategory[] = [];
  readonly updateCalls: { id: Id; patch: Parameters<CategoryRepo['update']>[1]; updatedAt: IsoTimestamp }[] = [];
  constructor(rows: NewCategory[] = []) {
    this.rows = rows.map((r) => ({ ...r }));
  }
  async list(kind: CategoryKind, includeArchived: boolean) {
    return this.rows
      .filter((c) => c.kind === kind && (includeArchived || !c.archivedAt))
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(stripCat);
  }
  async findById(id: Id) {
    const c = this.rows.find((r) => r.id === id);
    return c ? stripCat(c) : null;
  }
  async findActiveByNameKey(kind: CategoryKind, nameKey: string) {
    const c = this.rows.find((r) => r.kind === kind && r.nameKey === nameKey && !r.archivedAt);
    return c ? stripCat(c) : null;
  }
  async countActive(kind: CategoryKind) {
    return this.countActiveOverride ?? this.rows.filter((r) => r.kind === kind && !r.archivedAt).length;
  }
  async maxSortOrder(kind: CategoryKind) {
    return this.rows.filter((r) => r.kind === kind).reduce((m, r) => Math.max(m, r.sortOrder), 0);
  }
  async firstActive(kind: CategoryKind) {
    return (await this.list(kind, false))[0] ?? null;
  }
  async insert(row: NewCategory) {
    this.insertCalls.push(row);
    if (this.forceDuplicate || this.rows.some((r) => r.id === row.id)) return 'duplicate' as const;
    this.rows.push({ ...row });
    return 'created' as const;
  }
  async update(id: Id, patch: Parameters<CategoryRepo['update']>[1], updatedAt: IsoTimestamp) {
    this.updateCalls.push({ id, patch, updatedAt });
    const c = this.rows.find((r) => r.id === id);
    if (!c) return false;
    Object.assign(c, patch, { updatedAt });
    return true;
  }
  async setArchived(id: Id, archivedAt: IsoTimestamp | null, updatedAt: IsoTimestamp) {
    const c = this.rows.find((r) => r.id === id);
    if (!c) return false;
    if (archivedAt === null && this.rows.some((r) => r.id !== id && r.kind === c.kind && r.nameKey === c.nameKey && !r.archivedAt)) {
      throw new DomainError('CATEGORY_RESTORE_CONFLICT');
    }
    c.archivedAt = archivedAt;
    c.updatedAt = updatedAt;
    return true;
  }
}

export interface FakeTagRow extends Tag {
  nameKey: string;
  usageCount: number;
}
export class FakeTagRepo implements TagRepo {
  rows: FakeTagRow[];
  readonly removeCalls: Id[] = [];
  readonly renameCalls: { id: Id; name: string; nameKey: string; updatedAt?: IsoTimestamp }[] = [];
  constructor(rows: FakeTagRow[] = []) {
    this.rows = rows.map((r) => ({ ...r }));
  }
  private view = (t: FakeTagRow): TagWithCount => ({ id: t.id, name: t.name, createdAt: t.createdAt, usageCount: t.usageCount });
  // Thứ tự cố tình ngược để chứng minh logic tự sắp xếp.
  async listWithCount() {
    return [...this.rows].reverse().map(this.view);
  }
  async searchWithCount(contains: string) {
    return [...this.rows].reverse().filter((t) => t.nameKey.includes(contains)).map(this.view);
  }
  async findById(id: Id) {
    const t = this.rows.find((r) => r.id === id);
    return t ? { id: t.id, name: t.name, createdAt: t.createdAt } : null;
  }
  async findByNameKey(nameKey: string) {
    const t = this.rows.find((r) => r.nameKey === nameKey);
    return t ? { id: t.id, name: t.name, createdAt: t.createdAt } : null;
  }
  async rename(id: Id, name: string, nameKey: string, updatedAt?: IsoTimestamp) {
    this.renameCalls.push({ id, name, nameKey, updatedAt });
    const t = this.rows.find((r) => r.id === id);
    if (!t) return false;
    t.name = name;
    t.nameKey = nameKey;
    return true;
  }
  async countActiveUsage(id: Id) {
    return this.rows.find((r) => r.id === id)?.usageCount ?? 0;
  }
  async remove(id: Id) {
    this.removeCalls.push(id);
    const n = this.rows.length;
    this.rows = this.rows.filter((r) => r.id !== id);
    return this.rows.length < n;
  }
}

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Clock, IsoTimestamp } from '@/core/types';
import { systemClock } from '@/infra/clock';
import type { SqlDb } from '@/infra/sqlDb';

export const LAST_SYNC_AT_KEY = 'last_sync_at';
export const LAST_SERVER_CURSOR_KEY = 'last_server_cursor';
const PULL_PAGE_SIZE = 1000;
const PUSH_BATCH_SIZE = 200;
const SERVER_CURSOR_OVERLAP_MS = 1000;

/**
 * Thứ tự topo cha-trước cho cả 11 bảng đồng bộ (`drafts` cuối cùng: không có khóa ngoại).
 * `categories` phải trước `transactions` (trigger `trg_tx_category_kind_ins/upd`),
 * `wallets` & `recurring_rules` trước `transactions`, `budgets` trước `budget_alerts`, `goals` trước `goal_contributions`.
 */
export const SYNC_TABLES_TOPOLOGICAL = [
  'wallets',
  'categories',
  'tags',
  'recurring_rules',
  'transactions',
  'transaction_tags',
  'budgets',
  'budget_alerts',
  'goals',
  'goal_contributions',
  'drafts',
] as const;

/** Bảng có thể chưa được tạo trên Supabase (chưa chạy 0007_drafts.sql): thiếu thì bỏ qua, không làm hỏng đồng bộ. */
export const OPTIONAL_SYNC_TABLES: readonly string[] = ['drafts'];

export type SyncTableName = (typeof SYNC_TABLES_TOPOLOGICAL)[number];

/** Thứ tự xóa tombstone con-trước để không vướng khóa ngoại trên Supabase. */
export const TOMBSTONE_TABLES_REVERSE = [
  'goal_contributions',
  'budget_alerts',
  'budgets',
  'transaction_tags',
  'tags',
  'wallets',
] as const;

export type TombstoneTableName = (typeof TOMBSTONE_TABLES_REVERSE)[number];

interface TableSpec {
  name: SyncTableName;
  pkColumns: readonly string[];
  onConflict: string;
  syncedColumns: readonly string[];
}

const TABLE_SPECS: Record<SyncTableName, TableSpec> = {
  wallets: {
    name: 'wallets',
    pkColumns: ['id'],
    onConflict: 'user_id,id',
    syncedColumns: [
      'user_id', 'id', 'name', 'name_key', 'type', 'initial_balance', 'color',
      'sort_order', 'archived_at', 'created_at', 'updated_at',
    ],
  },
  categories: {
    name: 'categories',
    pkColumns: ['id'],
    onConflict: 'user_id,id',
    syncedColumns: [
      'user_id', 'id', 'code', 'name', 'name_key', 'kind', 'icon', 'color',
      'is_default', 'sort_order', 'archived_at', 'created_at', 'updated_at',
    ],
  },
  tags: {
    name: 'tags',
    pkColumns: ['id'],
    onConflict: 'user_id,id',
    syncedColumns: ['user_id', 'id', 'name', 'name_key', 'created_at', 'updated_at', 'deleted_at'],
  },
  recurring_rules: {
    name: 'recurring_rules',
    pkColumns: ['id'],
    onConflict: 'user_id,id',
    syncedColumns: [
      'user_id', 'id', 'name', 'kind', 'wallet_id', 'category_id', 'amount', 'note',
      'frequency', 'start_on', 'end_on', 'mode', 'remind_days_before', 'next_due_on',
      'paused_at', 'deleted_at', 'created_at', 'updated_at',
    ],
  },
  transactions: {
    name: 'transactions',
    pkColumns: ['id'],
    onConflict: 'user_id,id',
    syncedColumns: [
      'user_id', 'id', 'kind', 'wallet_id', 'category_id', 'amount', 'occurred_on', 'note',
      'transfer_pair_id', 'source', 'recurring_rule_id', 'recurring_due_on',
      'created_at', 'updated_at', 'deleted_at',
    ],
  },
  transaction_tags: {
    name: 'transaction_tags',
    pkColumns: ['transaction_id', 'tag_id'],
    onConflict: 'user_id,transaction_id,tag_id',
    syncedColumns: ['user_id', 'transaction_id', 'tag_id', 'updated_at', 'deleted_at'],
  },
  budgets: {
    name: 'budgets',
    pkColumns: ['id'],
    onConflict: 'user_id,id',
    syncedColumns: ['user_id', 'id', 'category_id', 'period', 'limit_amount', 'created_at', 'updated_at', 'deleted_at'],
  },
  budget_alerts: {
    name: 'budget_alerts',
    pkColumns: ['budget_id', 'period_start', 'level'],
    onConflict: 'user_id,budget_id,period_start,level',
    syncedColumns: ['user_id', 'budget_id', 'period_start', 'level', 'notified_at', 'updated_at', 'deleted_at'],
  },
  goals: {
    name: 'goals',
    pkColumns: ['id'],
    onConflict: 'user_id,id',
    syncedColumns: [
      'user_id', 'id', 'name', 'target_amount', 'start_on', 'deadline_on', 'period',
      'achieved_at', 'archived_at', 'created_at', 'updated_at',
    ],
  },
  goal_contributions: {
    name: 'goal_contributions',
    pkColumns: ['id'],
    onConflict: 'user_id,id',
    syncedColumns: ['user_id', 'id', 'goal_id', 'kind', 'amount', 'contributed_on', 'note', 'created_at', 'updated_at', 'deleted_at'],
  },
  drafts: {
    name: 'drafts',
    pkColumns: ['id'],
    onConflict: 'user_id,id',
    // Không có `image_uri`: đường dẫn ảnh chỉ có nghĩa trên máy đã chụp.
    syncedColumns: [
      'user_id', 'id', 'transaction_id', 'status', 'origin', 'kind', 'amount', 'occurred_on', 'wallet_id',
      'category_id', 'note', 'transfer_suspected', 'transfer_from_wallet_id', 'transfer_to_wallet_id',
      'low_confidence', 'created_at', 'updated_at',
    ],
  },
};

const TOMBSTONE_TABLE_SET = new Set<string>(TOMBSTONE_TABLES_REVERSE);

export type SyncState = 'idle' | 'syncing' | 'offline' | 'error' | 'unauthenticated';

export interface SyncStatus {
  state: SyncState;
  lastSyncAt: string | null;
  pendingCount: number;
  lastError: string | null;
}

export type SyncResult =
  | { ok: true; pushed: number; pulled: number; syncedAt: IsoTimestamp }
  | { ok: false; reason: 'unauthenticated' | 'offline' | 'error'; error?: string };

export interface SyncSession {
  userId: string;
}

export interface SupabaseQueryErrorLike {
  message: string;
  code?: string;
  details?: string;
  hint?: string;
  status?: number;
}

export interface SupabaseQueryResult<T = Record<string, unknown>> {
  data: T[] | null;
  error: SupabaseQueryErrorLike | null;
}

export interface SupabaseTransformBuilder extends PromiseLike<SupabaseQueryResult> {
  order(column: string, options?: { ascending?: boolean }): SupabaseTransformBuilder;
  range(from: number, to: number): SupabaseTransformBuilder;
}

export interface SupabaseSelectBuilder extends SupabaseTransformBuilder {
  eq(column: string, value: string): SupabaseSelectBuilder;
  gte(column: string, value: string): SupabaseSelectBuilder;
}

export interface SupabaseDeleteBuilder extends PromiseLike<{ error: SupabaseQueryErrorLike | null }> {
  eq(column: string, value: string): SupabaseDeleteBuilder;
  lte(column: string, value: string): SupabaseDeleteBuilder;
  lt(column: string, value: string): SupabaseDeleteBuilder;
}

export interface SupabaseTableQuery {
  select(columns: string): SupabaseSelectBuilder;
  upsert(
    values: Record<string, unknown> | Record<string, unknown>[],
    options?: { onConflict?: string },
  ): PromiseLike<{ error: SupabaseQueryErrorLike | null }>;
  delete(): SupabaseDeleteBuilder;
}

export interface SyncSupabaseClient {
  from(table: string): SupabaseTableQuery;
  rpc?(fn: string): PromiseLike<{ data: unknown; error: SupabaseQueryErrorLike | null }>;
}

export interface SyncServiceDeps {
  db: SqlDb;
  supabase: SyncSupabaseClient | SupabaseClient;
  getSession: () => Promise<SyncSession | null>;
  clock?: Clock;
  onSynced?: (info: { pushed: number; pulled: number }) => void;
}

export interface SyncService {
  syncNow(): Promise<SyncResult>;
  getStatus(): Promise<SyncStatus>;
  subscribe(cb: (status: SyncStatus) => void): () => void;
}

interface LocalRow extends Record<string, unknown> {
  user_id: string | null;
  synced_at: string | null;
  dirty: number;
  updated_at: string;
}

interface TombstoneRow {
  table_name: string;
  row_id: string;
  user_id: string | null;
  deleted_at: string;
}

interface ParsedTimestamp {
  ms: number;
  subMsNanos: number;
}

/** Phân tích timestamp ISO/Postgres (`Z`, `+00:00`, `+00`, phân số nano/micro giây) để so sánh chính xác. */
function parseIsoTimestamp(raw: string): ParsedTimestamp | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let normalized = trimmed.replace(' ', 'T');
  if (/[+-]\d{2}$/.test(normalized)) {
    normalized += ':00';
  }
  const ms = Date.parse(normalized);
  if (!Number.isFinite(ms)) return null;

  const fracMatch = /\.(\d+)(?:Z|[+-]|$)/.exec(normalized);
  let subMsNanos = 0;
  if (fracMatch) {
    const padded = fracMatch[1].padEnd(9, '0').slice(0, 9);
    subMsNanos = Number(padded.slice(3, 9));
  }
  return { ms, subMsNanos };
}

/** So sánh hai mốc thời gian theo thứ tự thời gian thực, hỗ trợ cả Postgres `+00:00` lẫn UTC `Z` và sub-ms. */
export function compareTimestamps(a: string, b: string): number {
  if (a === b) return 0;
  const pa = parseIsoTimestamp(a);
  const pb = parseIsoTimestamp(b);
  if (pa && pb) {
    if (pa.ms !== pb.ms) return pa.ms < pb.ms ? -1 : 1;
    if (pa.subMsNanos !== pb.subMsNanos) return pa.subMsNanos < pb.subMsNanos ? -1 : 1;
    return 0;
  }
  return a < b ? -1 : 1;
}

function subtractMsIso(raw: string, deltaMs: number): string {
  const parsed = parseIsoTimestamp(raw);
  if (!parsed) return raw;
  return new Date(parsed.ms - deltaMs).toISOString();
}

function maxTimestamp(...values: (string | null | undefined)[]): string {
  let best = '';
  for (const v of values) {
    if (!v) continue;
    if (!best || compareTimestamps(v, best) > 0) best = v;
  }
  return best;
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'object' && err !== null && 'message' in err) {
    return String((err as { message: unknown }).message);
  }
  return String(err);
}

function isNetworkFailure(err: unknown): boolean {
  const obj = typeof err === 'object' && err !== null ? (err as SupabaseQueryErrorLike) : null;
  if (obj?.status === 0) return true;
  const msg = getErrorMessage(err).toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('network request failed') ||
    msg.includes('networkerror') ||
    msg.includes('fetch failed') ||
    msg.includes('fetcherror') ||
    msg.includes('econnrefused') ||
    msg.includes('enotfound') ||
    msg.includes('etimedout') ||
    msg.includes('eai_again') ||
    msg.includes('enetunreach') ||
    msg.includes('ehostunreach') ||
    msg.includes('socket hang up') ||
    msg.includes('timeout') ||
    msg.includes('network error') ||
    msg.includes('offline')
  );
}

function isAuthFailure(err: unknown): boolean {
  const obj = typeof err === 'object' && err !== null ? (err as SupabaseQueryErrorLike) : null;
  const code = (obj?.code ?? '').toUpperCase();
  const msg = getErrorMessage(err).toLowerCase();
  return (
    obj?.status === 401 ||
    code === 'PGRST301' ||
    code === 'PGRST302' ||
    msg.includes('jwt expired') ||
    msg.includes('invalid jwt') ||
    msg.includes('not authenticated')
  );
}

function isUniqueViolationError(err: SupabaseQueryErrorLike | null | undefined): boolean {
  if (!err) return false;
  const code = (err.code ?? '').toUpperCase();
  const msg = (err.message ?? '').toLowerCase();
  return code === '23505' || msg.includes('duplicate key value violates unique constraint');
}

function isForeignKeyViolationError(err: SupabaseQueryErrorLike | null | undefined): boolean {
  if (!err) return false;
  const code = (err.code ?? '').toUpperCase();
  const msg = (err.message ?? '').toLowerCase();
  return code === '23503' || msg.includes('violates foreign key constraint');
}

interface ParentRefSpec {
  fkColumn: string;
  parentTable: SyncTableName;
}

const PARENT_REFS: Partial<Record<SyncTableName, readonly ParentRefSpec[]>> = {
  recurring_rules: [
    { fkColumn: 'wallet_id', parentTable: 'wallets' },
    { fkColumn: 'category_id', parentTable: 'categories' },
  ],
  transactions: [
    { fkColumn: 'wallet_id', parentTable: 'wallets' },
    { fkColumn: 'category_id', parentTable: 'categories' },
    { fkColumn: 'recurring_rule_id', parentTable: 'recurring_rules' },
  ],
  transaction_tags: [
    { fkColumn: 'transaction_id', parentTable: 'transactions' },
    { fkColumn: 'tag_id', parentTable: 'tags' },
  ],
  budgets: [{ fkColumn: 'category_id', parentTable: 'categories' }],
  budget_alerts: [{ fkColumn: 'budget_id', parentTable: 'budgets' }],
  goal_contributions: [{ fkColumn: 'goal_id', parentTable: 'goals' }],
};

class SyncStageError extends Error {
  readonly kind: 'offline' | 'unauthenticated' | 'error';
  readonly code: string | undefined;
  constructor(kind: 'offline' | 'unauthenticated' | 'error', message: string, code?: string) {
    super(message);
    this.kind = kind;
    this.code = code;
  }
}

function toStageError(err: unknown): SyncStageError {
  if (err instanceof SyncStageError) return err;
  const msg = getErrorMessage(err);
  if (isNetworkFailure(err)) return new SyncStageError('offline', msg);
  if (isAuthFailure(err)) return new SyncStageError('unauthenticated', msg);
  return new SyncStageError('error', msg, (err as SupabaseQueryErrorLike | null)?.code);
}

/** PostgREST / Postgres báo bảng chưa tồn tại. */
const isMissingTable = (err: SyncStageError): boolean => err.code === 'PGRST205' || err.code === '42P01';

function parseTombstonePk(table: TombstoneTableName, rowId: string): Record<string, string> {
  if (table === 'transaction_tags') {
    const idx = rowId.indexOf(':');
    if (idx <= 0 || idx === rowId.length - 1) {
      throw new SyncStageError('error', `Invalid transaction_tags tombstone id: ${rowId}`);
    }
    return {
      transaction_id: rowId.slice(0, idx),
      tag_id: rowId.slice(idx + 1),
    };
  }
  if (table === 'budget_alerts') {
    const lastIdx = rowId.lastIndexOf(':');
    const secondLastIdx = lastIdx > 0 ? rowId.lastIndexOf(':', lastIdx - 1) : -1;
    if (secondLastIdx <= 0 || lastIdx >= rowId.length - 1) {
      throw new SyncStageError('error', `Invalid budget_alerts tombstone id: ${rowId}`);
    }
    return {
      budget_id: rowId.slice(0, secondLastIdx),
      period_start: rowId.slice(secondLastIdx + 1, lastIdx),
      level: rowId.slice(lastIdx + 1),
    };
  }
  return { id: rowId };
}

function buildTombstoneRowId(table: SyncTableName, row: Record<string, unknown>): string | null {
  if (!TOMBSTONE_TABLE_SET.has(table)) return null;
  if (table === 'transaction_tags') {
    return `${String(row.transaction_id)}:${String(row.tag_id)}`;
  }
  if (table === 'budget_alerts') {
    return `${String(row.budget_id)}:${String(row.period_start)}:${String(row.level)}`;
  }
  return String(row.id);
}

function pkWhereSql(pkColumns: readonly string[]): string {
  return pkColumns.map((col) => `${col} = ?`).join(' AND ');
}

function pkParams(pkColumns: readonly string[], row: Record<string, unknown>): unknown[] {
  return pkColumns.map((col) => row[col]);
}

function buildDisambiguatedLabel(original: string, rowId: string, maxLen: number): string {
  const suffix = ` (${rowId.slice(-4) || '2'})`;
  const trimmedBase = original.slice(0, Math.max(1, maxLen - suffix.length)).trim();
  return `${trimmedBase}${suffix}`;
}

function isRowUnchanged(
  spec: TableSpec,
  existing: LocalRow,
  remote: Record<string, unknown>,
  userId: string,
): boolean {
  if (existing.dirty !== 0) return false;
  for (const col of spec.syncedColumns) {
    const localVal = existing[col] === undefined ? null : existing[col];
    const remoteVal = col === 'user_id' ? userId : (remote[col] === undefined ? null : remote[col]);
    if (localVal !== remoteVal) return false;
  }
  return true;
}

export function createSyncService(deps: SyncServiceDeps): SyncService {
  const { db, getSession, onSynced } = deps;
  const supabase = deps.supabase as SyncSupabaseClient;
  const clock = deps.clock ?? systemClock;

  let inFlight: Promise<SyncResult> | null = null;
  let trailingPromise: Promise<SyncResult> | null = null;
  let resolveTrailing: ((result: SyncResult) => void) | null = null;
  let lastKnownState: Exclude<SyncState, 'syncing'> = 'idle';
  let lastError: string | null = null;
  /** Bảng tùy chọn mà máy chủ chưa có, theo lượt đồng bộ gần nhất. */
  let missingTables = new Set<SyncTableName>();
  const listeners = new Set<(status: SyncStatus) => void>();

  async function readSyncState(key: string): Promise<string | null> {
    const row = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM sync_state WHERE key = ?',
      [key],
    );
    return row ? row.value : null;
  }

  async function writeSyncState(key: string, value: string, updatedAt: string = value): Promise<void> {
    await db.runAsync(
      'INSERT INTO sync_state (key, value, updated_at) VALUES (?, ?, ?) ' +
        'ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at',
      [key, value, updatedAt],
    );
  }

  async function countPending(userId: string | null): Promise<number> {
    let total = 0;
    const whereClause = userId ? '(user_id = ? OR user_id IS NULL) AND dirty = 1' : 'dirty = 1';
    const params = userId ? [userId] : [];
    for (const table of SYNC_TABLES_TOPOLOGICAL) {
      if (missingTables.has(table)) continue;
      const row = await db.getFirstAsync<{ n: number }>(
        `SELECT COUNT(*) AS n FROM ${table} WHERE ${whereClause}`,
        params,
      );
      total += row?.n ?? 0;
    }
    const tombSql = userId
      ? 'SELECT COUNT(*) AS n FROM sync_tombstones WHERE user_id = ? OR user_id IS NULL'
      : 'SELECT COUNT(*) AS n FROM sync_tombstones';
    const tombRow = await db.getFirstAsync<{ n: number }>(tombSql, params);
    total += tombRow?.n ?? 0;
    return total;
  }

  async function computeStatus(overrideState?: SyncState): Promise<SyncStatus> {
    const session = await getSession().catch(() => null);
    const [lastSyncAt, pendingCount] = await Promise.all([
      readSyncState(LAST_SYNC_AT_KEY),
      countPending(session?.userId ?? null),
    ]);
    const state: SyncState =
      overrideState ??
      (inFlight !== null
        ? 'syncing'
        : session === null
          ? 'unauthenticated'
          : lastKnownState);
    return {
      state,
      lastSyncAt,
      pendingCount,
      lastError: state === 'unauthenticated' ? null : lastError,
    };
  }

  async function emitStatus(overrideState?: SyncState): Promise<void> {
    if (listeners.size === 0) return;
    try {
      const status = await computeStatus(overrideState);
      for (const cb of [...listeners]) {
        try {
          cb(status);
        } catch {
          // Không để lỗi UI làm gián đoạn luồng đồng bộ.
        }
      }
    } catch {
      // Bỏ qua lỗi đọc trạng thái trong khi phát sự kiện.
    }
  }

  /** Xóa cứng một dòng `transactions` cục bộ trùng lặp (gọi khi ĐÃ ở trong giao dịch SQLite). */
  async function hardDeleteLocalTransactionInline(txId: string): Promise<void> {
    await db.runAsync('DROP TRIGGER IF EXISTS trg_tx_no_hard_delete');
    await db.runAsync('DELETE FROM transactions WHERE id = ?', [txId]);
    await db.runAsync(
      "CREATE TRIGGER trg_tx_no_hard_delete BEFORE DELETE ON transactions BEGIN SELECT RAISE(ABORT, 'HARD_DELETE_FORBIDDEN'); END",
    );
    await db.runAsync(
      "DELETE FROM sync_tombstones WHERE table_name = 'transaction_tags' AND instr(row_id, ?) = 1",
      [`${txId}:`],
    );
  }

  /** Xóa cục bộ ngân sách xung đột và dọn tombstone giả do trigger AFTER DELETE tạo ra. */
  async function deleteLocalBudgetWithoutTombstone(budgetId: string): Promise<number> {
    const childAlerts = await db.getAllAsync<{ budget_id: string; period_start: string; level: string }>(
      'SELECT budget_id, period_start, level FROM budget_alerts WHERE budget_id = ?',
      [budgetId],
    );
    const res = await db.runAsync('DELETE FROM budgets WHERE id = ?', [budgetId]);
    await db.runAsync(
      "DELETE FROM sync_tombstones WHERE table_name = 'budgets' AND row_id = ?",
      [budgetId],
    );
    for (const a of childAlerts) {
      await db.runAsync(
        "DELETE FROM sync_tombstones WHERE table_name = 'budget_alerts' AND row_id = ?",
        [`${a.budget_id}:${a.period_start}:${a.level}`],
      );
    }
    return res.changes;
  }

  /** Xóa cục bộ thẻ xung đột và dọn tombstone giả (gồm liên kết transaction_tags bị CASCADE) tạo ra. */
  async function deleteLocalTagWithoutTombstone(tagId: string): Promise<number> {
    const childLinks = await db.getAllAsync<{ transaction_id: string; tag_id: string }>(
      'SELECT transaction_id, tag_id FROM transaction_tags WHERE tag_id = ?',
      [tagId],
    );
    const res = await db.runAsync('DELETE FROM tags WHERE id = ?', [tagId]);
    await db.runAsync(
      "DELETE FROM sync_tombstones WHERE table_name = 'tags' AND row_id = ?",
      [tagId],
    );
    for (const link of childLinks) {
      await db.runAsync(
        "DELETE FROM sync_tombstones WHERE table_name = 'transaction_tags' AND row_id = ?",
        [`${link.transaction_id}:${link.tag_id}`],
      );
    }
    return res.changes;
  }

  async function fetchServerSyncCursor(): Promise<string | null> {
    if (typeof supabase.rpc !== 'function') return null;
    try {
      const res = await supabase.rpc('get_server_sync_cursor');
      if (res.error) {
        if (isNetworkFailure(res.error) || isAuthFailure(res.error)) {
          throw toStageError(res.error);
        }
        return null;
      }
      return typeof res.data === 'string' && res.data.length > 0 ? res.data : null;
    } catch (e) {
      if (e instanceof SyncStageError || isNetworkFailure(e) || isAuthFailure(e)) {
        throw toStageError(e);
      }
      return null;
    }
  }

  async function fetchRemoteRowsByServerCursor(
    table: string,
    userId: string,
    lastServerCursor: string | null,
  ): Promise<Record<string, unknown>[]> {
    const allRows: Record<string, unknown>[] = [];
    for (let offset = 0; ; offset += PULL_PAGE_SIZE) {
      let q = supabase.from(table).select('*').eq('user_id', userId);
      if (lastServerCursor !== null) {
        q = q.gte('server_updated_at', lastServerCursor);
      }
      const ordered = q.order('server_updated_at', { ascending: true });
      const paged = ordered.range(offset, offset + PULL_PAGE_SIZE - 1);

      let res: SupabaseQueryResult;
      try {
        res = await paged;
      } catch (e) {
        throw toStageError(e);
      }
      if (res.error) throw toStageError(res.error);

      const batch = res.data ?? [];
      allRows.push(...batch);
      if (batch.length < PULL_PAGE_SIZE) break;
    }
    return allRows;
  }

  async function resolvePullUniqueConflicts(
    table: SyncTableName,
    remote: Record<string, unknown>,
    userId: string,
    syncTimestamp: IsoTimestamp,
  ): Promise<'apply' | 'skip'> {
    const remoteUpdatedAt = String(remote.updated_at ?? '');

    if (table === 'wallets' && remote.archived_at == null) {
      const conflict = await db.getFirstAsync<{ id: string; name: string; name_key: string; updated_at: string }>(
        'SELECT id, name, name_key, updated_at FROM wallets WHERE name_key = ? AND archived_at IS NULL AND id != ?',
        [remote.name_key, remote.id],
      );
      if (conflict) {
        const newName = buildDisambiguatedLabel(conflict.name, conflict.id, 40);
        const newNameKey = `${conflict.name_key} (${conflict.id.slice(-4) || '2'})`;
        const bumped = maxTimestamp(conflict.updated_at, remoteUpdatedAt, syncTimestamp);
        await db.runAsync(
          'UPDATE wallets SET name = ?, name_key = ?, updated_at = ?, dirty = 1 WHERE id = ?',
          [newName, newNameKey, bumped, conflict.id],
        );
      }
      return 'apply';
    }

    if (table === 'categories') {
      if (remote.code != null) {
        const codeConflict = await db.getFirstAsync<{ id: string; updated_at: string }>(
          'SELECT id, updated_at FROM categories WHERE code = ? AND id != ?',
          [remote.code, remote.id],
        );
        if (codeConflict) {
          const bumped = maxTimestamp(codeConflict.updated_at, remoteUpdatedAt, syncTimestamp);
          await db.runAsync(
            'UPDATE categories SET code = NULL, updated_at = ?, dirty = 1 WHERE id = ?',
            [bumped, codeConflict.id],
          );
        }
      }
      if (remote.archived_at == null) {
        const conflict = await db.getFirstAsync<{ id: string; name: string; name_key: string; updated_at: string }>(
          'SELECT id, name, name_key, updated_at FROM categories WHERE kind = ? AND name_key = ? AND archived_at IS NULL AND id != ?',
          [remote.kind, remote.name_key, remote.id],
        );
        if (conflict) {
          const newName = buildDisambiguatedLabel(conflict.name, conflict.id, 30);
          const newNameKey = `${conflict.name_key} (${conflict.id.slice(-4) || '2'})`;
          const bumped = maxTimestamp(conflict.updated_at, remoteUpdatedAt, syncTimestamp);
          await db.runAsync(
            'UPDATE categories SET name = ?, name_key = ?, updated_at = ?, dirty = 1 WHERE id = ?',
            [newName, newNameKey, bumped, conflict.id],
          );
        }
      }
      return 'apply';
    }

    if (table === 'tags') {
      const conflict = await db.getFirstAsync<{ id: string; name: string; name_key: string; updated_at: string }>(
        'SELECT id, name, name_key, updated_at FROM tags WHERE name_key = ? AND id != ?',
        [remote.name_key, remote.id],
      );
      if (conflict) {
        const newName = buildDisambiguatedLabel(conflict.name, conflict.id, 20);
        const newNameKey = `${conflict.name_key} (${conflict.id.slice(-4) || '2'})`;
        const bumped = maxTimestamp(conflict.updated_at, remoteUpdatedAt, syncTimestamp);
        await db.runAsync(
          'UPDATE tags SET name = ?, name_key = ?, updated_at = ?, dirty = 1 WHERE id = ?',
          [newName, newNameKey, bumped, conflict.id],
        );
      }
      return 'apply';
    }

    if (table === 'budgets') {
      const conflict = await db.getFirstAsync<{ id: string; dirty: number; updated_at: string }>(
        'SELECT id, dirty, updated_at FROM budgets WHERE category_id = ? AND period = ? AND id != ?',
        [remote.category_id, remote.period, remote.id],
      );
      if (conflict) {
        if (conflict.dirty === 1 && compareTimestamps(conflict.updated_at, remoteUpdatedAt) > 0) {
          // Giữ ngân sách cục bộ mới hơn và lên lịch xóa bản ghi remote cũ trước khi upsert bản cục bộ.
          await db.runAsync(
            "INSERT OR REPLACE INTO sync_tombstones (table_name, row_id, user_id, deleted_at) VALUES ('budgets', ?, ?, ?)",
            [String(remote.id), userId, conflict.updated_at],
          );
          return 'skip';
        }
        await deleteLocalBudgetWithoutTombstone(conflict.id);
      }
      return 'apply';
    }

    if (table === 'transactions') {
      if (remote.recurring_rule_id != null && remote.recurring_due_on != null) {
        const conflict = await db.getFirstAsync<{ id: string; dirty: number }>(
          'SELECT id, dirty FROM transactions WHERE recurring_rule_id = ? AND recurring_due_on = ? AND id != ?',
          [remote.recurring_rule_id, remote.recurring_due_on, remote.id],
        );
        if (conflict) {
          await hardDeleteLocalTransactionInline(conflict.id);
        }
      }
      if (remote.transfer_pair_id != null) {
        const conflict = await db.getFirstAsync<{ id: string; dirty: number }>(
          'SELECT id, dirty FROM transactions WHERE transfer_pair_id = ? AND kind = ? AND id != ?',
          [remote.transfer_pair_id, remote.kind, remote.id],
        );
        if (conflict) {
          await hardDeleteLocalTransactionInline(conflict.id);
        }
      }
    }

    return 'apply';
  }

  function buildUpsertSql(spec: TableSpec): {
    allCols: string[];
    upsertSql: string;
    wherePk: string;
  } {
    const allCols = [...spec.syncedColumns, 'synced_at', 'dirty'];
    const placeholders = allCols.map(() => '?').join(', ');
    const conflictTarget = spec.pkColumns.join(', ');
    const updateCols = allCols.filter((c) => !spec.pkColumns.includes(c));
    const updateClause = updateCols.map((c) => `${c} = excluded.${c}`).join(', ');
    const upsertSql =
      `INSERT INTO ${spec.name} (${allCols.join(', ')}) VALUES (${placeholders}) ` +
      `ON CONFLICT(${conflictTarget}) DO UPDATE SET ${updateClause}`;
    return { allCols, upsertSql, wherePk: pkWhereSql(spec.pkColumns) };
  }

  async function applySingleRemoteRow(
    spec: TableSpec,
    remote: Record<string, unknown>,
    userId: string,
    syncedAt: IsoTimestamp,
    pulledTombstoneDeletedAt?: Map<SyncTableName, Map<string, string>>,
  ): Promise<boolean> {
    const { upsertSql, wherePk } = buildUpsertSql(spec);
    const pkVals = pkParams(spec.pkColumns, remote);
    const existing = await db.getFirstAsync<LocalRow>(
      `SELECT * FROM ${spec.name} WHERE ${wherePk}`,
      pkVals,
    );

    const remoteUpdatedAt = String(remote.updated_at ?? '');

    // Kiểm tra tombstone cloud cùng lượt kéo và tombstone cục bộ cho các bảng cho phép xóa cứng.
    const tombRowId = buildTombstoneRowId(spec.name, remote);
    if (tombRowId !== null) {
      const remoteTombDeletedAt = pulledTombstoneDeletedAt?.get(spec.name)?.get(tombRowId);
      if (remoteTombDeletedAt && compareTimestamps(remoteTombDeletedAt, remoteUpdatedAt) >= 0) {
        return false;
      }

      const tomb = await db.getFirstAsync<{ deleted_at: string }>(
        'SELECT deleted_at FROM sync_tombstones WHERE table_name = ? AND row_id = ? AND (user_id = ? OR user_id IS NULL)',
        [spec.name, tombRowId, userId],
      );
      if (tomb) {
        if (compareTimestamps(remoteUpdatedAt, tomb.deleted_at) > 0) {
          // Bản ghi trên cloud mới hơn thời điểm xóa cục bộ -> gỡ tombstone lỗi thời và nhận bản mới.
          await db.runAsync(
            'DELETE FROM sync_tombstones WHERE table_name = ? AND row_id = ? AND deleted_at = ?',
            [spec.name, tombRowId, tomb.deleted_at],
          );
        } else {
          // Xóa cục bộ mới hơn hoặc bằng bản remote -> giữ tombstone để pushTombstones xóa trên cloud.
          return false;
        }
      }
    }

    if (existing && existing.dirty === 1 && compareTimestamps(existing.updated_at, remoteUpdatedAt) > 0) {
      // Last-Write-Wins: giữ bản sửa cục bộ mới hơn đang chờ đẩy.
      return false;
    }

    // Bỏ qua cập nhật no-op khi con trỏ chồng lấn kéo lại dòng không đổi.
    if (existing && isRowUnchanged(spec, existing, remote, userId)) {
      return false;
    }

    const action = await resolvePullUniqueConflicts(spec.name, remote, userId, syncedAt);
    if (action === 'skip') return false;

    // Bỏ qua dòng budget_alerts mồ côi nếu ngân sách cha không tồn tại cục bộ (ví dụ vừa bị bỏ qua do xung đột UNIQUE hoặc tombstone).
    if (spec.name === 'budget_alerts') {
      const parent = await db.getFirstAsync<{ id: string }>('SELECT id FROM budgets WHERE id = ?', [remote.budget_id]);
      if (!parent) return false;
    }

    // Tránh kích hoạt trigger trg_*_dirty_upd khi syncedAt trùng khớp OLD.synced_at (ví dụ cùng ms / đồng hồ giả).
    if (existing && existing.dirty === 0 && existing.synced_at === syncedAt) {
      await db.runAsync(`UPDATE ${spec.name} SET dirty = 1 WHERE ${wherePk}`, pkVals);
    }

    const values = [
      ...spec.syncedColumns.map((col) => {
        if (col === 'user_id') return userId;
        return remote[col] === undefined ? null : remote[col];
      }),
      syncedAt,
      0,
    ];
    await db.runAsync(upsertSql, values);
    return true;
  }

  async function applyPulledTable(
    spec: TableSpec,
    remoteRows: Record<string, unknown>[],
    userId: string,
    syncedAt: IsoTimestamp,
    pulledTombstoneDeletedAt?: Map<SyncTableName, Map<string, string>>,
  ): Promise<number> {
    if (remoteRows.length === 0) return 0;

    let applied = 0;
    await db.withTransactionAsync(async () => {
      for (const remote of remoteRows) {
        if (await applySingleRemoteRow(spec, remote, userId, syncedAt, pulledTombstoneDeletedAt)) {
          applied++;
        }
      }
    });

    return applied;
  }

  async function isWalletReferencedLocally(walletId: string): Promise<boolean> {
    const row = await db.getFirstAsync(
      'SELECT 1 AS x FROM transactions WHERE wallet_id = ? UNION ALL SELECT 1 FROM recurring_rules WHERE wallet_id = ? LIMIT 1',
      [walletId, walletId],
    );
    return !!row;
  }

  /** Đặt updated_at mới hơn mốc xóa để bản sống thắng tombstone (Last-Write-Wins). */
  async function reviveLocalWallet(walletId: string, deletedAt: string): Promise<void> {
    const afterDelete = new Date(Date.parse(deletedAt) + 1).toISOString();
    await db.runAsync('UPDATE wallets SET updated_at = ?, dirty = 1 WHERE id = ?', [
      maxTimestamp(afterDelete, clock.now()),
      walletId,
    ]);
  }

  /**
   * Ví đã xóa trên máy này nhưng cloud có giao dịch / định kỳ dùng nó (thiết bị khác ghi): hủy lệnh xóa,
   * tải ví về lại. Ngược lại, bỏ bản ví cũ vừa kéo để nó không gây xung đột trùng tên với ví tạo lại.
   */
  async function keepWalletsUsedRemotely(
    userId: string,
    fetchedByTable: Map<SyncTableName, Record<string, unknown>[]>,
  ): Promise<void> {
    const tombs = await db.getAllAsync<{ row_id: string; deleted_at: string }>(
      "SELECT row_id, deleted_at FROM sync_tombstones WHERE table_name = 'wallets' AND (user_id = ? OR user_id IS NULL)",
      [userId],
    );
    for (const tomb of tombs) {
      const fetchOne = async (table: string, column: string) => {
        let res: SupabaseQueryResult;
        try {
          res = await supabase
            .from(table)
            .select('*')
            .eq('user_id', userId)
            .eq(column, tomb.row_id)
            .order('server_updated_at', { ascending: true })
            .range(0, 0);
        } catch (e) {
          throw toStageError(e);
        }
        if (res.error) throw toStageError(res.error);
        return res.data?.[0];
      };
      const used =
        (await fetchOne('transactions', 'wallet_id')) ?? (await fetchOne('recurring_rules', 'wallet_id'));
      const rest = (fetchedByTable.get('wallets') ?? []).filter(
        (w) => w.id !== tomb.row_id || compareTimestamps(String(w.updated_at ?? ''), tomb.deleted_at) > 0,
      );
      if (used) {
        const wallet = await fetchOne('wallets', 'id');
        if (wallet) {
          await db.runAsync("DELETE FROM sync_tombstones WHERE table_name = 'wallets' AND row_id = ?", [tomb.row_id]);
          fetchedByTable.set('wallets', [...rest.filter((w) => w.id !== tomb.row_id), wallet]);
          continue;
        }
      }
      fetchedByTable.set('wallets', rest);
    }
  }

  async function applyPulledTombstones(
    remoteTombstones: Record<string, unknown>[],
    pulledRowUpdatedAt: Map<SyncTableName, Map<string, string>>,
  ): Promise<number> {
    if (remoteTombstones.length === 0) return 0;

    let removedCount = 0;
    await db.withTransactionAsync(async () => {
      for (const table of TOMBSTONE_TABLES_REVERSE) {
        const group = remoteTombstones.filter((r) => r.table_name === table);
        if (group.length === 0) continue;

        const spec = TABLE_SPECS[table];
        const wherePk = pkWhereSql(spec.pkColumns);
        const tableLiveMap = pulledRowUpdatedAt.get(table);

        for (const tomb of group) {
          const rowId = String(tomb.row_id ?? '');
          const deletedAt = String(tomb.deleted_at ?? '');
          if (!rowId || !deletedAt) continue;

          // Nếu trong cùng lượt kéo đã có bản ghi sống mới hơn mốc xóa thì giữ bản ghi sống.
          const liveUpdatedAt = tableLiveMap?.get(rowId);
          if (liveUpdatedAt && compareTimestamps(liveUpdatedAt, deletedAt) > 0) {
            continue;
          }

          // Ví đang được giao dịch / định kỳ trên máy này dùng thì KHÔNG xóa: giữ lại và đẩy ngược lên cloud.
          if (table === 'wallets' && (await isWalletReferencedLocally(rowId))) {
            await reviveLocalWallet(rowId, deletedAt);
            continue;
          }

          const pkMap = parseTombstonePk(table, rowId);
          const pkVals = pkParams(spec.pkColumns, pkMap);
          const localRow = await db.getFirstAsync<{ dirty: number; updated_at: string }>(
            `SELECT dirty, updated_at FROM ${table} WHERE ${wherePk}`,
            pkVals,
          );
          if (!localRow) continue;

          if (localRow.dirty === 1 && compareTimestamps(localRow.updated_at, deletedAt) > 0) {
            continue;
          }

          if (table === 'budgets') {
            const changes = await deleteLocalBudgetWithoutTombstone(rowId);
            if (changes > 0) removedCount++;
          } else if (table === 'tags') {
            const changes = await deleteLocalTagWithoutTombstone(rowId);
            if (changes > 0) removedCount++;
          } else {
            const res = await db.runAsync(`DELETE FROM ${table} WHERE ${wherePk}`, pkVals);
            await db.runAsync(
              'DELETE FROM sync_tombstones WHERE table_name = ? AND row_id = ?',
              [table, rowId],
            );
            if (res.changes > 0) removedCount++;
          }
        }
      }
    });

    return removedCount;
  }

  function rowToPayload(spec: TableSpec, row: LocalRow, userId: string): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (const col of spec.syncedColumns) {
      out[col] = col === 'user_id' ? userId : row[col];
    }
    return out;
  }

  async function markRowSynced(
    spec: TableSpec,
    row: { updated_at: string; [key: string]: unknown },
    userId: string,
    syncedAt: IsoTimestamp,
  ): Promise<void> {
    const wherePk = pkWhereSql(spec.pkColumns);
    // Tránh kích hoạt trigger trg_*_dirty_upd khi user_id/synced_at đã khớp ở cùng ms (ví dụ fixedClock).
    if (row.dirty === 0 && row.synced_at === syncedAt && row.user_id !== userId) {
      await db.runAsync(`UPDATE ${spec.name} SET dirty = 1 WHERE ${wherePk}`, pkParams(spec.pkColumns, row));
    }
    // Chỉ đánh dấu sạch nếu dòng chưa bị chỉnh sửa thêm trong lúc chờ mạng và bỏ qua UPDATE no-op.
    await db.runAsync(
      `UPDATE ${spec.name} SET user_id = ?, dirty = 0, synced_at = ? ` +
        `WHERE ${wherePk} AND updated_at = ? AND (dirty != 0 OR user_id IS NOT ? OR synced_at IS NOT ?)`,
      [userId, syncedAt, ...pkParams(spec.pkColumns, row), row.updated_at, userId, syncedAt],
    );
  }

  async function cleanOlderCloudTombstone(
    spec: TableSpec,
    row: { updated_at: string; [key: string]: unknown },
    userId: string,
  ): Promise<void> {
    const tombRowId = buildTombstoneRowId(spec.name, row);
    if (tombRowId === null) return;
    let res: { error: SupabaseQueryErrorLike | null };
    try {
      res = await supabase
        .from('sync_tombstones')
        .delete()
        .eq('user_id', userId)
        .eq('table_name', spec.name)
        .eq('row_id', tombRowId)
        .lt('deleted_at', String(row.updated_at));
    } catch (e) {
      throw toStageError(e);
    }
    if (res.error) throw toStageError(res.error);
  }

  /** Bảo vệ dự phòng khi hai thiết bị vừa đẩy song song đúng khoảng giữa PULL và PUSH gây lỗi 23505. */
  async function recoverRowUniqueConflictOnPush(
    spec: TableSpec,
    row: LocalRow,
    userId: string,
    syncedAt: IsoTimestamp,
    originalErr: SupabaseQueryErrorLike,
  ): Promise<boolean> {
    if (spec.name === 'wallets' || spec.name === 'categories' || spec.name === 'tags') {
      const bumped = maxTimestamp(row.updated_at, syncedAt);
      const updatedRow: LocalRow = { ...row, updated_at: bumped };

      if (spec.name === 'wallets') {
        const newName = buildDisambiguatedLabel(String(row.name), String(row.id), 40);
        const newNameKey = `${String(row.name_key)} (${String(row.id).slice(-4) || '2'})`;
        updatedRow.name = newName;
        updatedRow.name_key = newNameKey;
        await db.runAsync(
          'UPDATE wallets SET name = ?, name_key = ?, updated_at = ?, dirty = 1 WHERE id = ?',
          [newName, newNameKey, bumped, row.id],
        );
      } else if (spec.name === 'categories') {
        const newName = buildDisambiguatedLabel(String(row.name), String(row.id), 30);
        const newNameKey = `${String(row.name_key)} (${String(row.id).slice(-4) || '2'})`;
        updatedRow.name = newName;
        updatedRow.name_key = newNameKey;
        updatedRow.code = null;
        await db.runAsync(
          'UPDATE categories SET code = NULL, name = ?, name_key = ?, updated_at = ?, dirty = 1 WHERE id = ?',
          [newName, newNameKey, bumped, row.id],
        );
      } else {
        const newName = buildDisambiguatedLabel(String(row.name), String(row.id), 20);
        const newNameKey = `${String(row.name_key)} (${String(row.id).slice(-4) || '2'})`;
        updatedRow.name = newName;
        updatedRow.name_key = newNameKey;
        await db.runAsync(
          'UPDATE tags SET name = ?, name_key = ?, updated_at = ?, dirty = 1 WHERE id = ?',
          [newName, newNameKey, bumped, row.id],
        );
      }

      const retry = await supabase
        .from(spec.name)
        .upsert(rowToPayload(spec, updatedRow, userId), { onConflict: spec.onConflict });
      if (retry.error) throw toStageError(retry.error);
      await cleanOlderCloudTombstone(spec, updatedRow, userId);
      await markRowSynced(spec, updatedRow, userId, syncedAt);
      return true;
    }

    if (spec.name === 'budgets') {
      const q = await supabase
        .from('budgets')
        .select('*')
        .eq('user_id', userId)
        .eq('category_id', String(row.category_id))
        .eq('period', String(row.period));
      if (q.error) throw toStageError(q.error);
      const remoteBudget = q.data?.[0];
      if (!remoteBudget || remoteBudget.id === row.id) throw toStageError(originalErr);

      const remoteUpdatedAt = String(remoteBudget.updated_at ?? '');
      if (compareTimestamps(row.updated_at, remoteUpdatedAt) > 0) {
        const del = await supabase
          .from('budgets')
          .delete()
          .eq('user_id', userId)
          .eq('id', String(remoteBudget.id))
          .lte('updated_at', row.updated_at);
        if (del.error) throw toStageError(del.error);

        const tombUpsert = await supabase.from('sync_tombstones').upsert(
          {
            user_id: userId,
            table_name: 'budgets',
            row_id: String(remoteBudget.id),
            deleted_at: row.updated_at,
          },
          { onConflict: 'user_id,table_name,row_id' },
        );
        if (tombUpsert.error) throw toStageError(tombUpsert.error);

        const retry = await supabase
          .from('budgets')
          .upsert(rowToPayload(spec, row, userId), { onConflict: spec.onConflict });
        if (retry.error) throw toStageError(retry.error);
        await cleanOlderCloudTombstone(spec, row, userId);
        await markRowSynced(spec, row, userId, syncedAt);
        return true;
      }

      await db.withTransactionAsync(async () => {
        await deleteLocalBudgetWithoutTombstone(String(row.id));
        await applySingleRemoteRow(spec, remoteBudget, userId, syncedAt);
      });
      return false;
    }

    if (spec.name === 'transactions') {
      let q = supabase.from('transactions').select('*').eq('user_id', userId);
      if (row.recurring_rule_id != null && row.recurring_due_on != null) {
        q = q
          .eq('recurring_rule_id', String(row.recurring_rule_id))
          .eq('recurring_due_on', String(row.recurring_due_on));
      } else if (row.transfer_pair_id != null) {
        q = q
          .eq('transfer_pair_id', String(row.transfer_pair_id))
          .eq('kind', String(row.kind));
      } else {
        throw toStageError(originalErr);
      }

      const res = await q;
      if (res.error) throw toStageError(res.error);
      const remoteTx = res.data?.[0];
      if (!remoteTx || remoteTx.id === row.id) throw toStageError(originalErr);

      await db.withTransactionAsync(async () => {
        await hardDeleteLocalTransactionInline(String(row.id));
        await applySingleRemoteRow(spec, remoteTx, userId, syncedAt);
      });
      return false;
    }

    throw toStageError(originalErr);
  }

  /** Tự phục hồi lỗi khóa ngoại 23503 bằng cách đẩy các bản ghi cha cùng user còn thiếu trên cloud theo thứ tự topo. */
  async function ensureParentsPushedForRow(
    tableName: SyncTableName,
    row: LocalRow,
    userId: string,
    syncedAt: IsoTimestamp,
    visited: Set<string>,
  ): Promise<boolean> {
    const refs = PARENT_REFS[tableName];
    if (!refs || refs.length === 0) return false;

    let pushedAny = false;
    for (const ref of refs) {
      const fkVal = row[ref.fkColumn];
      if (fkVal == null || fkVal === '') continue;
      const parentId = String(fkVal);
      const visitKey = `${ref.parentTable}:${parentId}`;
      if (visited.has(visitKey)) continue;
      visited.add(visitKey);

      const parentRow = await db.getFirstAsync<LocalRow>(
        `SELECT * FROM ${ref.parentTable} WHERE id = ? AND (user_id = ? OR user_id IS NULL)`,
        [parentId, userId],
      );
      if (!parentRow) continue;

      if (await ensureParentsPushedForRow(ref.parentTable, parentRow, userId, syncedAt, visited)) {
        pushedAny = true;
      }

      const parentSpec = TABLE_SPECS[ref.parentTable];
      let parentRes: { error: SupabaseQueryErrorLike | null };
      try {
        parentRes = await supabase
          .from(parentSpec.name)
          .upsert(rowToPayload(parentSpec, parentRow, userId), { onConflict: parentSpec.onConflict });
      } catch (e) {
        throw toStageError(e);
      }

      if (!parentRes.error) {
        await cleanOlderCloudTombstone(parentSpec, parentRow, userId);
        await markRowSynced(parentSpec, parentRow, userId, syncedAt);
        pushedAny = true;
      } else if (isUniqueViolationError(parentRes.error)) {
        await recoverRowUniqueConflictOnPush(parentSpec, parentRow, userId, syncedAt, parentRes.error);
        pushedAny = true;
      } else {
        throw toStageError(parentRes.error);
      }
    }
    return pushedAny;
  }

  async function pushDirtyTable(
    spec: TableSpec,
    userId: string,
    syncedAt: IsoTimestamp,
    healedParents: Set<string> = new Set<string>(),
  ): Promise<number> {
    const dirtyRows = await db.getAllAsync<LocalRow>(
      `SELECT * FROM ${spec.name} WHERE (user_id = ? OR user_id IS NULL) AND dirty = 1`,
      [userId],
    );
    if (dirtyRows.length === 0) return 0;

    let pushed = 0;
    for (let i = 0; i < dirtyRows.length; i += PUSH_BATCH_SIZE) {
      const chunk = dirtyRows.slice(i, i + PUSH_BATCH_SIZE);
      const payload = chunk.map((row) => rowToPayload(spec, row, userId));

      let res: { error: SupabaseQueryErrorLike | null };
      try {
        res = await supabase.from(spec.name).upsert(payload, { onConflict: spec.onConflict });
      } catch (e) {
        throw toStageError(e);
      }

      if (!res.error) {
        for (const row of chunk) {
          await cleanOlderCloudTombstone(spec, row, userId);
        }
        await db.withTransactionAsync(async () => {
          for (const row of chunk) {
            await markRowSynced(spec, row, userId, syncedAt);
          }
        });
        pushed += chunk.length;
        continue;
      }

      if (!isUniqueViolationError(res.error) && !isForeignKeyViolationError(res.error)) {
        throw toStageError(res.error);
      }

      // Xung đột duy nhất hoặc thiếu khóa ngoại đồng thời: hạ về từng dòng để không chặn cả lô.
      for (const row of chunk) {
        let singleRes: { error: SupabaseQueryErrorLike | null };
        try {
          singleRes = await supabase
            .from(spec.name)
            .upsert(rowToPayload(spec, row, userId), { onConflict: spec.onConflict });
        } catch (e) {
          throw toStageError(e);
        }

        if (!singleRes.error) {
          await cleanOlderCloudTombstone(spec, row, userId);
          await markRowSynced(spec, row, userId, syncedAt);
          pushed++;
          continue;
        }

        if (isUniqueViolationError(singleRes.error)) {
          try {
            const pushedRecovered = await recoverRowUniqueConflictOnPush(
              spec,
              row,
              userId,
              syncedAt,
              singleRes.error,
            );
            if (pushedRecovered) pushed++;
          } catch (e) {
            throw toStageError(e);
          }
          continue;
        }

        if (isForeignKeyViolationError(singleRes.error)) {
          const pushedParents = await ensureParentsPushedForRow(
            spec.name,
            row,
            userId,
            syncedAt,
            healedParents,
          );
          if (!pushedParents) {
            throw toStageError(singleRes.error);
          }
          let retryRes: { error: SupabaseQueryErrorLike | null };
          try {
            retryRes = await supabase
              .from(spec.name)
              .upsert(rowToPayload(spec, row, userId), { onConflict: spec.onConflict });
          } catch (e) {
            throw toStageError(e);
          }
          if (retryRes.error) {
            throw toStageError(retryRes.error);
          }
          await cleanOlderCloudTombstone(spec, row, userId);
          await markRowSynced(spec, row, userId, syncedAt);
          pushed++;
          continue;
        }

        throw toStageError(singleRes.error);
      }
    }
    return pushed;
  }

  async function pushTombstones(userId: string): Promise<number> {
    const rows = await db.getAllAsync<TombstoneRow>(
      'SELECT table_name, row_id, user_id, deleted_at FROM sync_tombstones WHERE user_id = ? OR user_id IS NULL',
      [userId],
    );
    if (rows.length === 0) return 0;

    let pushed = 0;
    for (const table of TOMBSTONE_TABLES_REVERSE) {
      const group = rows.filter((r) => r.table_name === table);
      for (const tomb of group) {
        const pkMap = parseTombstonePk(table, tomb.row_id);
        let q = supabase.from(table).delete().eq('user_id', userId);
        for (const [col, val] of Object.entries(pkMap)) {
          q = q.eq(col, val);
        }
        q = q.lte('updated_at', tomb.deleted_at);

        let res: { error: SupabaseQueryErrorLike | null };
        try {
          res = await q;
        } catch (e) {
          throw toStageError(e);
        }
        // Thiết bị khác vừa ghi giao dịch vào ví này: giữ tombstone, lượt sau `keepWalletsUsedRemotely` hủy lệnh xóa.
        if (table === 'wallets' && isForeignKeyViolationError(res.error)) continue;
        if (res.error) throw toStageError(res.error);

        let tombRes: { error: SupabaseQueryErrorLike | null };
        try {
          tombRes = await supabase.from('sync_tombstones').upsert(
            {
              user_id: userId,
              table_name: tomb.table_name,
              row_id: tomb.row_id,
              deleted_at: tomb.deleted_at,
            },
            { onConflict: 'user_id,table_name,row_id' },
          );
        } catch (e) {
          throw toStageError(e);
        }
        // Supabase chưa chạy migration 0004 (CHECK chưa nhận 'wallets'): giữ tombstone để thử lại, không chặn đồng bộ.
        if (table === 'wallets' && tombRes.error?.code === '23514') continue;
        if (tombRes.error) throw toStageError(tombRes.error);

        await db.runAsync(
          'DELETE FROM sync_tombstones WHERE table_name = ? AND row_id = ? AND deleted_at = ?',
          [tomb.table_name, tomb.row_id, tomb.deleted_at],
        );
        pushed++;
      }
    }
    return pushed;
  }

  async function verifySessionOwner(expectedUserId: string): Promise<boolean> {
    const activeSession = await getSession().catch(() => null);
    if (!activeSession || activeSession.userId !== expectedUserId) {
      lastKnownState = activeSession ? 'idle' : 'unauthenticated';
      lastError = null;
      await emitStatus(lastKnownState);
      return false;
    }
    return true;
  }

  async function runSync(): Promise<SyncResult> {
    const session = await getSession().catch(() => null);
    if (!session?.userId) {
      lastKnownState = 'unauthenticated';
      lastError = null;
      await emitStatus('unauthenticated');
      return { ok: false, reason: 'unauthenticated' };
    }

    const userId = session.userId;
    await emitStatus('syncing');

    const syncTimestamp = clock.now();
    let pushed = 0;
    let pulled = 0;

    try {
      // 1. Lấy con trỏ thời gian máy chủ và tải toàn bộ các bảng + sync_tombstones trước khi sửa SQLite.
      const lastServerCursor = await readSyncState(LAST_SERVER_CURSOR_KEY);
      const serverCursorBeforePull = await fetchServerSyncCursor();
      let maxObservedServerUpdatedAt: string | null = null;
      const fetchedByTable = new Map<SyncTableName, Record<string, unknown>[]>();
      const pulledRowUpdatedAt = new Map<SyncTableName, Map<string, string>>();
      const pulledTombstoneDeletedAt = new Map<SyncTableName, Map<string, string>>();

      const trackServerTs = (row: Record<string, unknown>) => {
        if (typeof row.server_updated_at === 'string' && row.server_updated_at.length > 0) {
          if (
            maxObservedServerUpdatedAt === null ||
            compareTimestamps(row.server_updated_at, maxObservedServerUpdatedAt) > 0
          ) {
            maxObservedServerUpdatedAt = row.server_updated_at;
          }
        }
      };

      const missing = new Set<SyncTableName>();
      for (const table of SYNC_TABLES_TOPOLOGICAL) {
        let remoteRows: Record<string, unknown>[];
        try {
          remoteRows = await fetchRemoteRowsByServerCursor(table, userId, lastServerCursor);
        } catch (e) {
          const err = toStageError(e);
          if (!OPTIONAL_SYNC_TABLES.includes(table) || !isMissingTable(err)) throw err;
          missing.add(table);
          continue;
        }
        fetchedByTable.set(table, remoteRows);
        for (const row of remoteRows) {
          trackServerTs(row);
          if (TOMBSTONE_TABLE_SET.has(table)) {
            const tombRowId = buildTombstoneRowId(table, row);
            if (tombRowId !== null) {
              let map = pulledRowUpdatedAt.get(table);
              if (!map) {
                map = new Map<string, string>();
                pulledRowUpdatedAt.set(table, map);
              }
              const upd = String(row.updated_at ?? '');
              const prev = map.get(tombRowId);
              if (!prev || compareTimestamps(upd, prev) > 0) {
                map.set(tombRowId, upd);
              }
            }
          }
        }
      }

      missingTables = missing;

      const remoteTombstones = await fetchRemoteRowsByServerCursor('sync_tombstones', userId, lastServerCursor);
      for (const tomb of remoteTombstones) {
        trackServerTs(tomb);
        const tableName = String(tomb.table_name ?? '');
        const rowId = String(tomb.row_id ?? '');
        const deletedAt = String(tomb.deleted_at ?? '');
        if (TOMBSTONE_TABLE_SET.has(tableName) && rowId && deletedAt) {
          const tName = tableName as SyncTableName;
          let map = pulledTombstoneDeletedAt.get(tName);
          if (!map) {
            map = new Map<string, string>();
            pulledTombstoneDeletedAt.set(tName, map);
          }
          const prev = map.get(rowId);
          if (!prev || compareTimestamps(deletedAt, prev) > 0) {
            map.set(rowId, deletedAt);
          }
        }
      }

      // Bảo vệ chống race signOut / đổi tài khoản trong lúc chờ tải mạng trước khi ghi SQLite.
      if (!(await verifySessionOwner(userId))) {
        return { ok: false, reason: 'unauthenticated' };
      }

      await keepWalletsUsedRemotely(userId, fetchedByTable);

      // 2. Áp dụng tombstones xóa cứng TRƯỚC khi upsert bảng sống (tránh đụng unique name_key/budget cũ chưa xóa).
      pulled += await applyPulledTombstones(remoteTombstones, pulledRowUpdatedAt);
      for (const table of SYNC_TABLES_TOPOLOGICAL) {
        pulled += await applyPulledTable(
          TABLE_SPECS[table],
          fetchedByTable.get(table) ?? [],
          userId,
          syncTimestamp,
          pulledTombstoneDeletedAt,
        );
      }

      if (!(await verifySessionOwner(userId))) {
        return { ok: false, reason: 'unauthenticated' };
      }

      // 3. PUSH tombstones con-trước (xóa dòng cloud + ghi lên `public.sync_tombstones`), rồi đẩy bảng dirty cha-trước.
      pushed += await pushTombstones(userId);
      const healedParents = new Set<string>();
      for (const table of SYNC_TABLES_TOPOLOGICAL) {
        if (missingTables.has(table)) continue;
        pushed += await pushDirtyTable(TABLE_SPECS[table], userId, syncTimestamp, healedParents);
      }

      if (!(await verifySessionOwner(userId))) {
        return { ok: false, reason: 'unauthenticated' };
      }

      // 4. Cập nhật con trỏ server đơn điệu (từ đồng hồ Postgres, trừ 1000ms an toàn, không bao giờ dùng clock thiết bị).
      let nextServerCursor: string | null = null;
      if (serverCursorBeforePull !== null) {
        const overlapped = subtractMsIso(serverCursorBeforePull, SERVER_CURSOR_OVERLAP_MS);
        nextServerCursor =
          lastServerCursor !== null && compareTimestamps(overlapped, lastServerCursor) < 0
            ? lastServerCursor
            : overlapped;
      } else if (maxObservedServerUpdatedAt !== null) {
        nextServerCursor =
          lastServerCursor !== null && compareTimestamps(maxObservedServerUpdatedAt, lastServerCursor) < 0
            ? lastServerCursor
            : maxObservedServerUpdatedAt;
      }
      if (nextServerCursor !== null) {
        await writeSyncState(LAST_SERVER_CURSOR_KEY, nextServerCursor);
      }
      await writeSyncState(LAST_SYNC_AT_KEY, syncTimestamp);

      lastKnownState = 'idle';
      lastError = null;
      await emitStatus('idle');

      if (onSynced) {
        try {
          onSynced({ pushed, pulled });
        } catch {
          // Bỏ qua lỗi callback UI sau khi đồng bộ thành công.
        }
      }

      return { ok: true, pushed, pulled, syncedAt: syncTimestamp };
    } catch (err) {
      const stageErr = toStageError(err);
      if (stageErr.kind === 'offline') {
        lastKnownState = 'offline';
        lastError = stageErr.message;
        await emitStatus('offline');
        return { ok: false, reason: 'offline', error: stageErr.message };
      }
      if (stageErr.kind === 'unauthenticated') {
        lastKnownState = 'unauthenticated';
        lastError = stageErr.message;
        await emitStatus('unauthenticated');
        return { ok: false, reason: 'unauthenticated', error: stageErr.message };
      }
      lastKnownState = 'error';
      lastError = stageErr.message;
      await emitStatus('error');
      return { ok: false, reason: 'error', error: stageErr.message };
    }
  }

  function startCycle(): Promise<SyncResult> {
    const p = runSync().then(
      (result) => {
        if (resolveTrailing) {
          const resFn = resolveTrailing;
          resolveTrailing = null;
          trailingPromise = null;
          const next = startCycle();
          void next.then(resFn, (err) => {
            resFn({ ok: false, reason: 'error', error: getErrorMessage(err) });
          });
        } else {
          inFlight = null;
        }
        return result;
      },
      (err) => {
        if (resolveTrailing) {
          const resFn = resolveTrailing;
          resolveTrailing = null;
          trailingPromise = null;
          const next = startCycle();
          void next.then(resFn, (nextErr) => {
            resFn({ ok: false, reason: 'error', error: getErrorMessage(nextErr) });
          });
        } else {
          inFlight = null;
        }
        return { ok: false, reason: 'error', error: getErrorMessage(err) } as SyncResult;
      },
    );
    inFlight = p;
    return p;
  }

  return {
    syncNow(): Promise<SyncResult> {
      if (inFlight !== null) {
        if (trailingPromise === null) {
          trailingPromise = new Promise<SyncResult>((resolve) => {
            resolveTrailing = resolve;
          });
        }
        return trailingPromise;
      }
      return startCycle();
    },

    getStatus(): Promise<SyncStatus> {
      return computeStatus();
    },

    subscribe(cb: (status: SyncStatus) => void): () => void {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
  };
}

/** Bản không đồng bộ (chỉ ngoại tuyến) dùng làm mặc định khi chưa cấu hình Supabase. */
export function createNoopSyncService(): SyncService {
  const status: SyncStatus = {
    state: 'unauthenticated',
    lastSyncAt: null,
    pendingCount: 0,
    lastError: null,
  };
  return {
    async syncNow() {
      return { ok: false, reason: 'unauthenticated' };
    },
    async getStatus() {
      return status;
    },
    subscribe() {
      return () => {};
    },
  };
}

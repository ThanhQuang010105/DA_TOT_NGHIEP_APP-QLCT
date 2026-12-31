import { isIsoDate } from '@/core/date';
import { t, type ViKey } from '@/core/i18n/vi';
import { vnd, type AppError, type Id, type Result } from '@/core/types';
import type {
  CreateTransactionInput,
  FieldErrors,
  Transaction,
  TransactionChangeEvent,
  TransactionCursor,
  TransactionFilter,
  TransactionService,
  TransactionServiceDeps,
  TransactionSnapshot,
  TagInput,
  UpdateTransactionInput,
} from '../types';
import { getFormDefaults } from './formDefaults';
import { normalizeNote, normalizeTagList, validateTransactionDraft } from './validateDraft';

export const DEFAULT_PAGE_SIZE = 30;
export const MAX_PAGE_SIZE = 100;

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (code: string): Result<never> => ({
  ok: false,
  error: { code, message: t(`error.${code}` as ViKey) },
});
const validationFailed = (errors: FieldErrors): Result<never> => {
  const error: AppError = {
    code: 'VALIDATION_FAILED',
    message: t('error.VALIDATION_FAILED'),
    fields: errors as Record<string, { code: string; message: string }>,
  };
  return { ok: false, error };
};

const snapshot = (tx: Transaction): TransactionSnapshot => ({
  kind: tx.kind,
  categoryId: tx.categoryId,
  walletId: tx.walletId,
  occurredOn: tx.occurredOn,
  amount: tx.amount,
});

export function createTransactionService(deps: TransactionServiceDeps): TransactionService {
  const { repo, categories, wallets, settings, clock, newId, onChanged } = deps;

  /** Lỗi trong onChanged không làm thất bại thao tác đã lưu (BR-F01-12). */
  const emit = async (e: TransactionChangeEvent) => {
    if (!onChanged) return;
    try {
      await onChanged(e);
    } catch (err) {
      console.warn('onChanged lỗi, bỏ qua:', err);
    }
  };

  const newTags = (names: readonly string[]): TagInput[] =>
    normalizeTagList(names).map((n) => ({ id: newId.next(), name: n.name, nameKey: n.nameKey }));

  const contextFor = async (
    categoryId: Id | null,
    walletId: Id | null,
    existing?: { categoryId: Id | null; walletId: Id },
  ) => {
    const c = categoryId ? await categories.findById(categoryId) : null;
    const w = walletId ? await wallets.getWallet(walletId) : null;
    return {
      today: clock.today(),
      category: c ? { kind: c.kind, archived: c.archivedAt !== null } : null,
      wallet: w ? { archived: w.archivedAt !== null } : null,
      existing,
    };
  };

  /** Dòng đang sống (chưa xóa mềm) hoặc null. */
  const findLive = async (id: Id) => {
    const tx = await repo.findById(id);
    return tx && tx.deletedAt === null ? tx : null;
  };

  /** Với chuyển ví: các id còn sống của cả cặp, transfer_out trước. */
  const idsOfPair = async (tx: Transaction): Promise<Transaction[]> => {
    if (!tx.transferPairId) return [tx];
    return (await repo.findPair(tx.transferPairId)).filter((r) => r.deletedAt === null);
  };

  return {
    getFormDefaults: (kind) => getFormDefaults({ repo, categories, wallets, settings, clock }, kind),

    async create(input: CreateTransactionInput) {
      const { id, ...draft } = input;
      const errors = validateTransactionDraft(draft, await contextFor(draft.categoryId, draft.walletId));
      if (Object.keys(errors).length > 0) return validationFailed(errors);

      const now = clock.now();
      const row: Transaction = {
        id,
        kind: draft.kind,
        walletId: draft.walletId!,
        categoryId: draft.categoryId!,
        amount: vnd(draft.amount!),
        occurredOn: draft.occurredOn as Transaction['occurredOn'],
        note: normalizeNote(draft.note),
        transferPairId: null,
        source: draft.source ?? 'manual',
        recurringRuleId: null,
        recurringDueOn: null,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      };
      const res = await repo.create(row, newTags(draft.tagNames));
      if (res === 'duplicate') {
        // Bấm lưu hai lần (DEC-21): trả bản đã có, không phát sự kiện.
        return ok((await repo.findById(id)) ?? row);
      }
      await emit({ action: 'create', before: null, after: snapshot(row) });
      return ok(row);
    },

    async get(id) {
      const tx = await findLive(id);
      if (!tx) return fail('TRANSACTION_NOT_FOUND');
      const tags = await repo.getTagNames([id]);
      return ok({ transaction: tx, tagNames: tags.get(id) ?? [] });
    },

    async update(id: Id, input: UpdateTransactionInput) {
      const old = await findLive(id);
      if (!old) return fail('TRANSACTION_NOT_FOUND');
      if (old.kind !== 'expense' && old.kind !== 'income') return fail('USE_TRANSFER_UPDATE');

      const ctx = await contextFor(input.categoryId, input.walletId, {
        categoryId: old.categoryId,
        walletId: old.walletId,
      });
      const errors = validateTransactionDraft(input, ctx);
      if (Object.keys(errors).length > 0) return validationFailed(errors);

      const updatedAt = clock.now();
      const done = await repo.update(
        id,
        {
          kind: input.kind,
          walletId: input.walletId!,
          categoryId: input.categoryId!,
          amount: vnd(input.amount!),
          occurredOn: input.occurredOn as Transaction['occurredOn'],
          note: normalizeNote(input.note),
        },
        newTags(input.tagNames),
        updatedAt,
      );
      if (!done) return fail('TRANSACTION_NOT_FOUND');
      const fresh = (await repo.findById(id))!;
      await emit({ action: 'update', before: snapshot(old), after: snapshot(fresh) });
      return ok(fresh);
    },

    async remove(id) {
      const tx = await findLive(id);
      if (!tx) return fail('TRANSACTION_NOT_FOUND');
      const rows = await idsOfPair(tx);
      const now = clock.now();
      await repo.setDeleted(rows.map((r) => r.id), now, now);
      const head = rows.find((r) => r.kind !== 'transfer_in') ?? tx;
      await emit({ action: 'remove', before: snapshot(head), after: null });
      return ok({ removedIds: rows.map((r) => r.id) });
    },

    async restore(ids) {
      const deleted: Transaction[] = [];
      for (const id of ids) {
        const tx = await repo.findById(id);
        if (tx && tx.deletedAt !== null) deleted.push(tx);
      }
      const now = clock.now();
      await repo.setDeleted(ids, null, now);
      for (const tx of deleted) {
        if (tx.kind === 'transfer_in') continue; // một sự kiện cho mỗi cặp chuyển ví
        await emit({ action: 'restore', before: null, after: snapshot(tx) });
      }
      return ok(undefined);
    },

    async changeCategory(id: Id, categoryId: Id) {
      const tx = await findLive(id);
      if (!tx) return fail('TRANSACTION_NOT_FOUND');
      if (tx.kind !== 'expense' && tx.kind !== 'income') return fail('TRANSFER_HAS_NO_CATEGORY');
      if (tx.categoryId === categoryId) return ok(tx); // không đổi: không ghi, không phát sự kiện

      const c = await categories.findById(categoryId);
      if (!c) return fail('CATEGORY_NOT_FOUND');
      if (c.kind !== tx.kind) return fail('CATEGORY_KIND_MISMATCH');
      if (c.archivedAt) return fail('CATEGORY_ARCHIVED');

      if (!(await repo.updateCategory(id, categoryId, clock.now()))) return fail('TRANSACTION_NOT_FOUND');
      const fresh = (await repo.findById(id))!;
      await emit({ action: 'update', before: snapshot(tx), after: snapshot(fresh) });
      return ok(fresh);
    },

    async list(filter: TransactionFilter, cursor: TransactionCursor | null, pageSize = DEFAULT_PAGE_SIZE) {
      const bad = (d: string | undefined) => d !== undefined && !isIsoDate(d);
      if (bad(filter.from) || bad(filter.to) || (filter.from && filter.to && filter.from > filter.to)) {
        return fail('INVALID_FILTER');
      }
      const size = Math.min(MAX_PAGE_SIZE, Math.max(1, Math.floor(pageSize) || 1));
      const rows = await repo.list(filter, cursor, size + 1);
      const hasMore = rows.length > size;
      const kept = hasMore ? rows.slice(0, size) : rows;
      const tags = await repo.getTagNames(kept.map((r) => r.transaction.id));
      const last = kept[kept.length - 1]?.transaction;
      return ok({
        items: kept.map((r) => ({
          transaction: r.transaction,
          transferToWalletId: r.transferToWalletId,
          tagNames: tags.get(r.transaction.id) ?? [],
        })),
        nextCursor:
          hasMore && last ? { occurredOn: last.occurredOn, createdAt: last.createdAt, id: last.id } : null,
      });
    },
  };
}

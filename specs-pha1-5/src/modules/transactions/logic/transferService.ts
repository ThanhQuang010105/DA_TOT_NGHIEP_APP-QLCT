import { computeBalance } from '@/core/money';
import { t, type ViKey } from '@/core/i18n/vi';
import { vnd, type AppError, type Id, type Result } from '@/core/types';
import type {
  CreateTransferInput,
  Transaction,
  TransactionChangeEvent,
  TransferDetail,
  TransferFieldErrors,
  TransferService,
  TransferServiceDeps,
  UpdateTransferInput,
} from '../types';
import { normalizeNote } from './validateDraft';
import { validateTransferDraft } from './validateTransfer';

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (code: string): Result<never> => ({
  ok: false,
  error: { code, message: t(`error.${code}` as ViKey) },
});
const validationFailed = (errors: TransferFieldErrors): Result<never> => {
  const error: AppError = {
    code: 'VALIDATION_FAILED',
    message: t('error.VALIDATION_FAILED'),
    fields: errors as Record<string, { code: string; message: string }>,
  };
  return { ok: false, error };
};

const snapshot = (tx: Transaction) => ({
  kind: tx.kind,
  categoryId: tx.categoryId,
  walletId: tx.walletId,
  occurredOn: tx.occurredOn,
  amount: tx.amount,
});

export function createTransferService(deps: TransferServiceDeps): TransferService {
  const { repo, wallets, clock, newId, onChanged } = deps;

  const emit = async (e: TransactionChangeEvent) => {
    if (!onChanged) return;
    try {
      await onChanged(e);
    } catch (err) {
      console.warn('onChanged lỗi, bỏ qua:', err);
    }
  };

  /** Cặp còn sống (đủ hai dòng chưa xóa mềm) hoặc null. */
  const livePair = async (pairId: Id) => {
    const rows = await repo.findPair(pairId);
    const out = rows.find((r) => r.kind === 'transfer_out' && r.deletedAt === null);
    const inn = rows.find((r) => r.kind === 'transfer_in' && r.deletedAt === null);
    return out && inn ? { out, inn } : null;
  };
  const toDetail = (pairId: Id, out: Transaction, inn: Transaction): TransferDetail => ({
    transferPairId: pairId,
    outId: out.id,
    inId: inn.id,
    fromWalletId: out.walletId,
    toWalletId: inn.walletId,
    amount: out.amount,
    occurredOn: out.occurredOn,
    note: out.note,
    createdAt: out.createdAt,
    updatedAt: out.updatedAt,
  });

  const contextFor = async (
    d: { fromWalletId: Id | null; toWalletId: Id | null },
    existing?: { fromWalletId: Id; toWalletId: Id },
  ) => {
    const from = d.fromWalletId ? await wallets.getWallet(d.fromWalletId) : null;
    const to = d.toWalletId ? await wallets.getWallet(d.toWalletId) : null;
    return {
      today: clock.today(),
      from: from ? { archived: from.archivedAt !== null } : null,
      to: to ? { archived: to.archivedAt !== null } : null,
      existing,
    };
  };

  return {
    async create(input: CreateTransferInput) {
      const { id: pairId, ...draft } = input;
      const errors = validateTransferDraft(draft, await contextFor(draft));
      if (Object.keys(errors).length > 0) return validationFailed(errors);

      const now = clock.now();
      const common = {
        categoryId: null,
        amount: vnd(draft.amount!),
        occurredOn: draft.occurredOn as Transaction['occurredOn'],
        note: normalizeNote(draft.note),
        transferPairId: pairId,
        source: 'manual' as const,
        recurringRuleId: null,
        recurringDueOn: null,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      };
      const out: Transaction = { id: newId.next(), kind: 'transfer_out', walletId: draft.fromWalletId!, ...common };
      const inn: Transaction = { id: newId.next(), kind: 'transfer_in', walletId: draft.toWalletId!, ...common };

      const res = await repo.createTransferPair(out, inn);
      if (res === 'duplicate') {
        // Bấm lưu hai lần (DEC-21, BR-F03-17): trả lần chuyển đã có, không phát sự kiện.
        const existing = await livePair(pairId);
        return existing ? ok(toDetail(pairId, existing.out, existing.inn)) : ok(toDetail(pairId, out, inn));
      }
      await emit({ action: 'create', before: null, after: snapshot(out) });
      return ok(toDetail(pairId, out, inn));
    },

    async get(pairId) {
      const pair = await livePair(pairId);
      return pair ? ok(toDetail(pairId, pair.out, pair.inn)) : fail('TRANSFER_NOT_FOUND');
    },

    async update(pairId, input: UpdateTransferInput) {
      const old = await livePair(pairId);
      if (!old) return fail('TRANSFER_NOT_FOUND');

      const errors = validateTransferDraft(
        input,
        await contextFor(input, { fromWalletId: old.out.walletId, toWalletId: old.inn.walletId }),
      );
      if (Object.keys(errors).length > 0) return validationFailed(errors);

      const done = await repo.updateTransferPair(
        pairId,
        {
          fromWalletId: input.fromWalletId!,
          toWalletId: input.toWalletId!,
          amount: vnd(input.amount!),
          occurredOn: input.occurredOn as Transaction['occurredOn'],
          note: normalizeNote(input.note),
        },
        clock.now(),
      );
      if (!done) return fail('TRANSFER_NOT_FOUND');

      const fresh = await livePair(pairId);
      if (!fresh) return fail('TRANSFER_NOT_FOUND');
      await emit({ action: 'update', before: snapshot(old.out), after: snapshot(fresh.out) });
      return ok(toDetail(pairId, fresh.out, fresh.inn));
    },

    async checkSourceBalance({ fromWalletId, amount, excludePairId }) {
      const w = await wallets.getWallet(fromWalletId);
      if (!w) return fail('WALLET_NOT_FOUND');
      const totals = await repo.getFlowTotalsByWallet(excludePairId);
      const f = totals.find((x) => x.walletId === fromWalletId);
      const balanceBefore = computeBalance(w.initialBalance, {
        income: f?.income ?? 0,
        expense: f?.expense ?? 0,
        transferIn: f?.transferIn ?? 0,
        transferOut: f?.transferOut ?? 0,
      });
      const balanceAfter = balanceBefore - amount;
      return ok({ balanceBefore: vnd(balanceBefore), balanceAfter: vnd(balanceAfter), negative: balanceAfter < 0 });
    },
  };
}

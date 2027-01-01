// Hộp giao dịch nháp: thêm, sửa, xác nhận, bỏ, bảo trì. Chỉ `confirm` tạo giao dịch.
import { addDays, validateIsoDateForEntry } from '@/core/date';
import { t, type ViKey } from '@/core/i18n/vi';
import { validateAmount } from '@/core/money';
import type { Id, Result } from '@/core/types';
import { detectUnusualAmount, findLevel1TextDuplicate } from '@/modules/capture';
import { checkExpenseBalanceForForm } from '@/modules/transactions';
import type { Draft, DraftsService, DraftsServiceDeps, DuplicateHit, NewDraftInput } from '../types';

export const DRAFT_NOTE_MAX = 200;
export const DRAFT_TTL_DAYS = 30; // dự kiến

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (code: string): Result<never> => ({
  ok: false,
  error: { code, message: t(`error.${code}` as ViKey) },
});
const fieldFail = (field: string, code: string): Result<never> => ({
  ok: false,
  error: {
    code: 'VALIDATION_FAILED',
    message: t('error.VALIDATION_FAILED'),
    fields: { [field]: { code, message: t(`error.${code}` as ViKey) } },
  },
});

const clip = (s: string | null): string | null => {
  const trimmed = (s ?? '').trim();
  return trimmed === '' ? null : [...trimmed].slice(0, DRAFT_NOTE_MAX).join('');
};

export function createDraftsService(deps: DraftsServiceDeps): DraftsService {
  const { repo, transactions, transfers, balances, categories, clock } = deps;

  // Mọi thao tác ghi chạy tuần tự để chạm đúp "Xác nhận" không lồng hai giao dịch SQLite.
  let queue: Promise<unknown> = Promise.resolve();
  const exclusive = <T>(task: () => Promise<T>): Promise<T> => {
    const next = queue.then(task, task);
    queue = next.catch(() => undefined);
    return next;
  };

  const persist = async (d: Draft, patch: Partial<Draft>): Promise<Draft> => {
    const next: Draft = { ...d, ...patch, updatedAt: clock.now() };
    await repo.save(next);
    return next;
  };

  const exists = async (d: Draft): Promise<boolean> =>
    (await transactions.get(d.transactionId)).ok || (await transfers.get(d.transactionId)).ok;

  const duplicateOf = async (d: Draft): Promise<DuplicateHit | null> => {
    const earlier = (await repo.list(['pending'])).filter(
      (o) => o.id !== d.id && (o.createdAt < d.createdAt || (o.createdAt === d.createdAt && o.id < d.id)),
    );
    const draftHit = findLevel1TextDuplicate(earlier, d);
    if (draftHit) {
      const { id, amount, occurredOn, note } = draftHit;
      return { id, amount, occurredOn, note, isDraft: true };
    }
    const page = await transactions.list(
      { from: addDays(d.occurredOn, -1), to: addDays(d.occurredOn, 1), kinds: [d.kind] },
      null,
      100,
    );
    if (!page.ok) return null;
    const saved = page.value.items
      .map((item) => item.transaction)
      .filter((tx) => tx.id !== d.transactionId)
      .map((tx) => ({ id: tx.id, kind: d.kind, amount: tx.amount, occurredOn: tx.occurredOn, note: tx.note }));
    const hit = findLevel1TextDuplicate(saved, d);
    return hit ? { id: hit.id, amount: hit.amount, occurredOn: hit.occurredOn, note: hit.note, isDraft: false } : null;
  };

  const warningsFor = async (d: Draft) => ({
    duplicate: await duplicateOf(d),
    unusual: d.categoryId ? detectUnusualAmount(d.amount, await categories.getCategoryStats(d.categoryId)) : null,
  });

  const get = async (id: Id): Promise<Result<Draft>> => {
    const d = await repo.findById(id);
    return d ? ok(d) : fail('DRAFT_NOT_FOUND');
  };

  const close = async (d: Draft): Promise<Draft> => persist(d, { status: 'confirmed', imageUri: null });

  const move = async (id: Id, from: Draft['status'], to: Draft['status']): Promise<Result<Draft>> => {
    const d = await repo.findById(id);
    if (!d) return fail('DRAFT_NOT_FOUND');
    if (d.status === to) return ok(d);
    if (d.status !== from) return fail('DRAFT_NOT_PENDING');
    return ok(await persist(d, { status: to }));
  };

  const confirm = async (id: Id, asTransfer: boolean): Promise<Result<Draft>> => {
    const d = await repo.findById(id);
    if (!d) return fail('DRAFT_NOT_FOUND');
    if (d.status === 'confirmed') return ok(d);
    if (d.status !== 'pending') return fail('DRAFT_NOT_PENDING');
    // App tắt giữa chừng hoặc máy khác đã lưu: giao dịch đã có thì chỉ đổi trạng thái.
    if (await exists(d)) return ok(await close(d));

    if (asTransfer) {
      const created = await transfers.create({
        id: d.transactionId,
        fromWalletId: d.transfer?.fromWalletId ?? d.walletId,
        toWalletId: d.transfer?.toWalletId ?? null,
        amount: d.amount,
        occurredOn: d.occurredOn,
        note: d.note,
      });
      if (!created.ok) return created;
      return ok(await close(d));
    }

    if (d.kind === 'expense' && d.walletId) {
      const summary = await balances.getWalletBalances();
      const balance = summary.items.find((item) => item.walletId === d.walletId)?.balance ?? null;
      const check = checkExpenseBalanceForForm({
        kind: d.kind,
        amount: d.amount,
        walletId: d.walletId,
        walletBalance: balance,
        editing: false,
      });
      if (check.insufficient) return fieldFail('walletId', 'DRAFT_INSUFFICIENT_BALANCE');
    }

    const created = await transactions.create({
      id: d.transactionId,
      kind: d.kind,
      amount: d.amount,
      categoryId: d.categoryId,
      walletId: d.walletId,
      occurredOn: d.occurredOn,
      note: d.note,
      tagNames: [],
      source: d.origin === 'receipt' ? 'ocr' : 'chat',
    });
    if (!created.ok) return created;
    if (d.imageUri && deps.attachReceipt) {
      // Lưu ảnh lỗi không được làm hỏng giao dịch đã tạo.
      await deps.attachReceipt(d.transactionId, d.imageUri).catch(() => undefined);
    }
    return ok(await close(d));
  };

  const add = async (input: NewDraftInput): Promise<Result<Draft>> => {
    const existing = await repo.findById(input.id);
    if (existing) return ok(existing);
    const amountError = validateAmount(input.amount);
    if (amountError) return fieldFail('amount', amountError.code);

    const now = clock.now();
    const draft: Draft = {
      ...input,
      note: clip(input.note),
      transfer: input.transfer ?? null,
      lowConfidence: input.lowConfidence ?? false,
      imageUri: input.imageUri ?? null,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    await repo.insert(draft);
    return ok(draft);
  };

  return {
    add: (input) => exclusive(() => add(input)),
    get,
    list: (statuses = ['pending']) => repo.list(statuses),

    async countPending() {
      return (await repo.list(['pending'])).length;
    },

    update: (id, patch) =>
      exclusive(async () => {
        const d = await repo.findById(id);
        if (!d) return fail('DRAFT_NOT_FOUND');
        if (d.status !== 'pending') return fail('DRAFT_NOT_PENDING');
        if (patch.amount !== undefined) {
          const err = validateAmount(patch.amount);
          if (err) return fieldFail('amount', err.code);
        }
        if (patch.occurredOn !== undefined) {
          const code = validateIsoDateForEntry(patch.occurredOn, clock.today());
          if (code) return fieldFail('occurredOn', code);
        }
        const note = patch.note !== undefined ? (patch.note ?? '').trim() : null;
        if (note !== null && [...note].length > DRAFT_NOTE_MAX) return fieldFail('note', 'NOTE_TOO_LONG');
        return ok(await persist(d, { ...patch, ...(note !== null ? { note: note || null } : {}) }));
      }),

    async warningsOf(id) {
      const d = await repo.findById(id);
      return d ? warningsFor(d) : { duplicate: null, unusual: null };
    },

    confirm: (id, options) => exclusive(() => confirm(id, options?.asTransfer ?? false)),

    confirmClean: () =>
      exclusive(async () => {
        let saved = 0;
        let skipped = 0;
        // Cũ trước, mới sau: khoản đến sau mới là khoản bị nghi trùng.
        for (const d of (await repo.list(['pending'])).reverse()) {
          const w = await warningsFor(d);
          if (d.transfer || w.duplicate || w.unusual) {
            skipped += 1;
            continue;
          }
          if ((await confirm(d.id, false)).ok) saved += 1;
          else skipped += 1;
        }
        return { saved, skipped };
      }),

    reject: (id) => exclusive(() => move(id, 'pending', 'rejected')),
    restore: (id) => exclusive(() => move(id, 'rejected', 'pending')),

    close: (id) =>
      exclusive(async () => {
        const d = await repo.findById(id);
        if (d && d.status !== 'confirmed') await close(d);
      }),

    discard: (id) =>
      exclusive(async () => {
        const d = await repo.findById(id);
        if (d?.status === 'pending') await persist(d, { status: 'expired', imageUri: null });
      }),

    maintain: () =>
      exclusive(async () => {
        const limit = Date.parse(clock.now()) - DRAFT_TTL_DAYS * 24 * 60 * 60 * 1000;
        for (const d of await repo.list(['pending', 'rejected'])) {
          if (await exists(d)) await close(d);
          else if (d.status === 'pending' && Date.parse(d.createdAt) < limit) {
            await persist(d, { status: 'expired', imageUri: null });
          }
        }
      }),
  };
}

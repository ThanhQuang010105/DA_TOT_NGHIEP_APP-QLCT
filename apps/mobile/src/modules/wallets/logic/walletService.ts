import { DomainError } from '@/core/errors';
import { t, type ViKey } from '@/core/i18n/vi';
import { normalizeNameKey } from '@/core/text';
import type { AppError, FieldError, Id, Result } from '@/core/types';
import { MAX_ACTIVE_WALLETS } from '@/core/wallet';
import type {
  CreateWalletInput,
  NewWallet,
  UpdateWalletInput,
  Wallet,
  WalletFieldErrors,
  WalletService,
  WalletServiceDeps,
} from '../types';
import { validateWalletDraft } from './validateWallet';

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (code: string, messageKey: ViKey = `error.${code}` as ViKey): Result<never> => ({
  ok: false,
  error: { code, message: t(messageKey) },
});
const validationFailed = (errors: WalletFieldErrors): Result<never> => {
  const fields: Record<string, FieldError> = {};
  for (const [k, v] of Object.entries(errors)) if (v) fields[k] = v;
  const error: AppError = { code: 'VALIDATION_FAILED', message: t('error.VALIDATION_FAILED'), fields };
  return { ok: false, error };
};
const nameTaken = (): FieldError => ({ code: 'WALLET_NAME_TAKEN', message: t('error.WALLET_NAME_TAKEN') });

export function createWalletService({ repo, settings, clock }: WalletServiceDeps): WalletService {
  const reload = async (id: Id, fallback?: Wallet): Promise<Wallet> => (await repo.findById(id)) ?? fallback!;

  const service: WalletService = {
    getWallet: (id) => repo.findById(id),
    listActiveWallets: () => repo.list(false),
    listAllWallets: () => repo.list(true),

    async create(input: CreateWalletInput) {
      // Bấm lưu hai lần: trả bản đã có (DEC-21), trước cả kiểm tra tên (tên trùng chính nó).
      const existing = await repo.findById(input.id);
      if (existing) return ok(existing);

      const { errors, value } = validateWalletDraft(input);
      if (value) {
        if (await repo.findActiveByNameKey(value.nameKey)) errors.name = nameTaken();
      }
      if (!value || errors.name) return validationFailed(errors);

      if ((await repo.countActive()) >= MAX_ACTIVE_WALLETS) return fail('WALLET_LIMIT');

      const now = clock.now();
      const row: NewWallet = {
        id: input.id,
        name: value.name,
        nameKey: value.nameKey,
        type: value.type,
        initialBalance: value.initialBalance,
        color: value.color,
        sortOrder: (await repo.maxSortOrder()) + 1,
        archivedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      try {
        const res = await repo.insert(row);
        if (res === 'duplicate') return ok(await reload(input.id, row));
      } catch (e) {
        if (e instanceof DomainError && e.code === 'WALLET_NAME_TAKEN') {
          return validationFailed({ name: nameTaken() });
        }
        throw e;
      }
      return ok(await reload(input.id, row));
    },

    async update(id: Id, input: UpdateWalletInput) {
      const w = await repo.findById(id);
      if (!w) return fail('WALLET_NOT_FOUND');
      if (w.archivedAt) return fail('WALLET_ARCHIVED_READONLY');

      const { errors, value } = validateWalletDraft(input);
      if (value) {
        const other = await repo.findActiveByNameKey(value.nameKey);
        if (other && other.id !== id) errors.name = nameTaken();
      }
      if (!value || errors.name) return validationFailed(errors);

      try {
        const done = await repo.update(
          id,
          {
            name: value.name,
            nameKey: value.nameKey,
            type: value.type,
            initialBalance: value.initialBalance,
            color: value.color,
          },
          clock.now(),
        );
        if (!done) return fail('WALLET_NOT_FOUND');
      } catch (e) {
        if (e instanceof DomainError && e.code === 'WALLET_NAME_TAKEN') {
          return validationFailed({ name: nameTaken() });
        }
        throw e;
      }
      return ok(await reload(id));
    },

    async archive(id) {
      const w = await repo.findById(id);
      if (!w) return fail('WALLET_NOT_FOUND');
      if (w.archivedAt) return ok(w);
      if ((await repo.countActive()) <= 1) return fail('WALLET_LAST_ACTIVE');

      const now = clock.now();
      try {
        if (!await repo.setArchived(id, now, now)) return fail('WALLET_NOT_FOUND');
      } catch (e) {
        if (e instanceof DomainError && e.code === 'WALLET_LAST_ACTIVE') return fail('WALLET_LAST_ACTIVE');
        throw e;
      }
      if ((await settings.get('default_wallet_id')) === id) await settings.set('default_wallet_id', '');
      return ok(await reload(id));
    },

    async canDelete(id) {
      const w = await repo.findById(id);
      if (!w) return false;
      if (!w.archivedAt && (await repo.countActive()) <= 1) return false;
      return !(await repo.isReferenced(id));
    },

    async remove(id) {
      const w = await repo.findById(id);
      if (!w) return fail('WALLET_NOT_FOUND');
      if (!w.archivedAt && (await repo.countActive()) <= 1) return fail('WALLET_LAST_ACTIVE');
      if (await repo.isReferenced(id)) return fail('WALLET_IN_USE');
      try {
        if (!(await repo.remove(id))) return fail('WALLET_NOT_FOUND');
      } catch (e) {
        if (e instanceof DomainError && e.code === 'WALLET_IN_USE') return fail('WALLET_IN_USE');
        if (e instanceof DomainError && e.code === 'WALLET_LAST_ACTIVE') return fail('WALLET_LAST_ACTIVE');
        throw e;
      }
      if ((await settings.get('default_wallet_id')) === id) await settings.set('default_wallet_id', '');
      return ok(undefined);
    },

    async restore(id) {
      const w = await repo.findById(id);
      if (!w) return fail('WALLET_NOT_FOUND');
      if (!w.archivedAt) return ok(w);
      if (await repo.findActiveByNameKey(normalizeNameKey(w.name))) return fail('WALLET_RESTORE_CONFLICT');
      try {
        if (!await repo.setArchived(id, null, clock.now())) return fail('WALLET_NOT_FOUND');
      } catch (e) {
        if (e instanceof DomainError && e.code === 'WALLET_RESTORE_CONFLICT') return fail('WALLET_RESTORE_CONFLICT');
        throw e;
      }
      return ok(await reload(id));
    },

    async setDefault(id) {
      const w = await repo.findById(id);
      if (!w) return fail('WALLET_NOT_FOUND');
      if (w.archivedAt) return fail('WALLET_ARCHIVED', 'error.WALLET_ARCHIVED_DEFAULT');
      await settings.set('default_wallet_id', id);
      return ok(undefined);
    },

    async getDefaultWalletId() {
      const saved = await settings.get('default_wallet_id');
      if (saved) {
        const w = await repo.findById(saved);
        if (w && !w.archivedAt) return w.id;
      }
      const first = (await repo.list(false))[0];
      return first ? first.id : null;
    },
  };
  return service;
}

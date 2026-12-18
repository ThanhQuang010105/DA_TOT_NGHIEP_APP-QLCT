import { DomainError } from '@/core/errors';
import { t, type ViKey } from '@/core/i18n/vi';
import { MAX_ACTIVE_CATEGORIES_PER_KIND } from '@/core/palette';
import { normalizeNameKey } from '@/core/text';
import type { AppError, FieldError, Id, Result } from '@/core/types';
import type {
  Category,
  CategoryService,
  CategoryServiceDeps,
  CreateCategoryInput,
  NewCategory,
  UpdateCategoryInput,
} from '../types';
import { validateCategoryDraft, type CategoryFieldErrors } from './validateCategory';

/** Hạng mục dự phòng không được lưu trữ (DEC-25); bảo vệ theo `code`, không theo tên. */
export const PROTECTED_CATEGORY_CODES: readonly string[] = ['other_expense', 'other_income'];

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (code: string): Result<never> => ({
  ok: false,
  error: { code, message: t(`error.${code}` as ViKey) },
});
const validationFailed = (errors: CategoryFieldErrors): Result<never> => {
  const fields: Record<string, FieldError> = {};
  for (const [k, v] of Object.entries(errors)) if (v) fields[k] = v;
  const error: AppError = { code: 'VALIDATION_FAILED', message: t('error.VALIDATION_FAILED'), fields };
  return { ok: false, error };
};
const nameTaken = (): FieldError => ({ code: 'CATEGORY_NAME_TAKEN', message: t('error.CATEGORY_NAME_TAKEN') });

export function createCategoryService({ repo, clock }: CategoryServiceDeps): CategoryService {
  const reload = async (id: Id, fallback?: Category) => (await repo.findById(id)) ?? fallback!;

  return {
    list: (kind, opts) => repo.list(kind, opts?.includeArchived ?? false),

    async get(id) {
      const c = await repo.findById(id);
      return c ? ok(c) : fail('CATEGORY_NOT_FOUND');
    },

    async create(input: CreateCategoryInput) {
      // Bấm lưu hai lần (DEC-21): trả bản đã có, trước cả kiểm tra tên (tên trùng chính nó).
      const existing = await repo.findById(input.id);
      if (existing) return ok(existing);

      const { errors, value } = validateCategoryDraft(input);
      if (value && (await repo.findActiveByNameKey(input.kind, value.nameKey))) errors.name = nameTaken();
      if (!value || errors.name) return validationFailed(errors);

      if ((await repo.countActive(input.kind)) >= MAX_ACTIVE_CATEGORIES_PER_KIND) return fail('CATEGORY_LIMIT');

      const now = clock.now();
      const row: NewCategory = {
        id: input.id,
        code: null,
        name: value.name,
        nameKey: value.nameKey,
        kind: input.kind,
        icon: value.icon,
        color: value.color,
        isDefault: false,
        sortOrder: (await repo.maxSortOrder(input.kind)) + 1,
        archivedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      try {
        await repo.insert(row);
      } catch (e) {
        if (e instanceof DomainError && e.code === 'CATEGORY_NAME_TAKEN') return validationFailed({ name: nameTaken() });
        throw e;
      }
      return ok(await reload(input.id, row));
    },

    async update(id: Id, input: UpdateCategoryInput) {
      const c = await repo.findById(id);
      if (!c) return fail('CATEGORY_NOT_FOUND');
      if (c.archivedAt) return fail('CATEGORY_ARCHIVED_READONLY');

      const { errors, value } = validateCategoryDraft(input);
      if (value) {
        const other = await repo.findActiveByNameKey(c.kind, value.nameKey);
        if (other && other.id !== id) errors.name = nameTaken();
      }
      if (!value || errors.name) return validationFailed(errors);

      const done = await repo.update(
        id,
        { name: value.name, nameKey: value.nameKey, icon: value.icon, color: value.color },
        clock.now(),
      );
      if (!done) return fail('CATEGORY_NOT_FOUND');
      return ok(await reload(id));
    },

    async archive(id) {
      const c = await repo.findById(id);
      if (!c) return fail('CATEGORY_NOT_FOUND');
      if (c.code !== null && PROTECTED_CATEGORY_CODES.includes(c.code)) return fail('CATEGORY_PROTECTED');
      if (c.archivedAt) return ok(c);
      const now = clock.now();
      await repo.setArchived(id, now, now);
      return ok(await reload(id));
    },

    async restore(id) {
      const c = await repo.findById(id);
      if (!c) return fail('CATEGORY_NOT_FOUND');
      if (!c.archivedAt) return ok(c);
      if (await repo.findActiveByNameKey(c.kind, normalizeNameKey(c.name))) return fail('CATEGORY_RESTORE_CONFLICT');
      try {
        await repo.setArchived(id, null, clock.now());
      } catch (e) {
        if (e instanceof DomainError && e.code === 'CATEGORY_RESTORE_CONFLICT') return fail('CATEGORY_RESTORE_CONFLICT');
        throw e;
      }
      return ok(await reload(id));
    },
  };
}

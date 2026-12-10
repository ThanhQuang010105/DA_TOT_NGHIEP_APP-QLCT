import { t, type ViKey } from '@/core/i18n/vi';
import { TAG_SUGGESTION_LIMIT } from '@/core/palette';
import { compareNamesVi, normalizeNameKey, normalizeTagName, validateTagName } from '@/core/text';
import type { Result } from '@/core/types';
import type { TagService, TagServiceDeps, TagWithCount } from '../types';

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (code: string): Result<never> => ({
  ok: false,
  error: { code, message: t(`error.${code}` as ViKey) },
});

export function createTagService({ repo, clock }: TagServiceDeps): TagService {
  const byName = (a: TagWithCount, b: TagWithCount) => compareNamesVi(a.name, b.name);

  return {
    // Thứ tự tiếng Việt do logic quyết định, không dựa vào thứ tự SQL (BR-F02-16).
    async list() {
      return [...(await repo.listWithCount())].sort(byName);
    },

    async search(query, excludeNames = []) {
      const key = normalizeNameKey(normalizeTagName(query));
      const found = key === '' ? await repo.listWithCount() : await repo.searchWithCount(key);
      const excluded = new Set(excludeNames.map((n) => normalizeNameKey(normalizeTagName(n))));
      return found
        .filter((g) => !excluded.has(normalizeNameKey(g.name)))
        .sort((a, b) => b.usageCount - a.usageCount || byName(a, b))
        .slice(0, TAG_SUGGESTION_LIMIT);
    },

    async rename(id, newName) {
      const tag = await repo.findById(id);
      if (!tag) return fail('TAG_NOT_FOUND');
      const code = validateTagName(newName);
      if (code) return fail(code);
      const name = normalizeTagName(newName);
      const nameKey = normalizeNameKey(name);
      const other = await repo.findByNameKey(nameKey);
      if (other && other.id !== id) return fail('TAG_NAME_TAKEN'); // không gộp tự động (BR-F02-10)
      if (!(await repo.rename(id, name, nameKey, clock?.now()))) return fail('TAG_NOT_FOUND');
      return ok((await repo.findById(id))!);
    },

    async remove(id) {
      if (!(await repo.findById(id))) return fail('TAG_NOT_FOUND');
      const detachedFrom = await repo.countActiveUsage(id);
      if (!(await repo.remove(id))) return fail('TAG_NOT_FOUND');
      return ok({ detachedFrom });
    },
  };
}

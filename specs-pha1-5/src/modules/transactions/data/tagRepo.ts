import { DomainError, isUniqueViolation } from '@/core/errors';
import type { SqlDb } from '@/infra/sqlDb';
import type { IsoTimestamp } from '@/core/types';
import type { Tag, TagRepo, TagWithCount } from '../types';

interface TagRow {
  id: string;
  name: string;
  created_at: string;
}

const toTag = (r: TagRow): Tag => ({ id: r.id, name: r.name, createdAt: r.created_at as IsoTimestamp });

/** Thoát ký tự đặc biệt của LIKE (dấu gạch chéo ngược, %, _) để tìm theo nghĩa đen. */
export const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => '\\' + c);

const COUNT_SQL =
  'SELECT g.id, g.name, g.created_at, COUNT(t.id) AS usage_count FROM tags g ' +
  'LEFT JOIN transaction_tags tt ON tt.tag_id = g.id ' +
  'LEFT JOIN transactions t ON t.id = tt.transaction_id AND t.deleted_at IS NULL ';

export function createTagRepo(db: SqlDb): TagRepo {
  const withCount = (r: TagRow & { usage_count: number }): TagWithCount => ({
    ...toTag(r),
    usageCount: r.usage_count,
  });

  return {
    async listWithCount() {
      const rows = await db.getAllAsync<TagRow & { usage_count: number }>(COUNT_SQL + 'GROUP BY g.id');
      return rows.map(withCount);
    },

    async searchWithCount(nameKeyContains) {
      const rows = await db.getAllAsync<TagRow & { usage_count: number }>(
        COUNT_SQL + "WHERE g.name_key LIKE ? ESCAPE '\\' GROUP BY g.id",
        ['%' + escapeLike(nameKeyContains) + '%'],
      );
      return rows.map(withCount);
    },

    async findById(id) {
      const r = await db.getFirstAsync<TagRow>('SELECT id, name, created_at FROM tags WHERE id = ?', [id]);
      return r ? toTag(r) : null;
    },

    async findByNameKey(nameKey) {
      const r = await db.getFirstAsync<TagRow>('SELECT id, name, created_at FROM tags WHERE name_key = ?', [nameKey]);
      return r ? toTag(r) : null;
    },

    async rename(id, name, nameKey, updatedAt) {
      try {
        const res = updatedAt
          ? await db.runAsync('UPDATE tags SET name = ?, name_key = ?, updated_at = ? WHERE id = ?', [name, nameKey, updatedAt, id])
          : await db.runAsync('UPDATE tags SET name = ?, name_key = ? WHERE id = ?', [name, nameKey, id]);
        return res.changes > 0;
      } catch (e) {
        if (isUniqueViolation(e, 'tags.name_key')) throw new DomainError('TAG_NAME_TAKEN', e);
        throw e;
      }
    },

    async countActiveUsage(id) {
      const r = await db.getFirstAsync<{ n: number }>(
        'SELECT COUNT(*) AS n FROM transaction_tags tt JOIN transactions t ON t.id = tt.transaction_id AND t.deleted_at IS NULL ' +
          'WHERE tt.tag_id = ?',
        [id],
      );
      return r?.n ?? 0;
    },

    async remove(id) {
      const res = await db.runAsync('DELETE FROM tags WHERE id = ?', [id]);
      return res.changes > 0;
    },
  };
}

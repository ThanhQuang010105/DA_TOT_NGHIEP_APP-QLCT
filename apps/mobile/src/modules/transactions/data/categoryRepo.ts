import { DomainError, isUniqueViolation } from '@/core/errors';
import type { SqlDb } from '@/infra/sqlDb';
import type { CategoryKind, IsoTimestamp } from '@/core/types';
import type { Category, CategoryRepo } from '../types';

interface CategoryRow {
  id: string;
  code: string | null;
  name: string;
  kind: CategoryKind;
  icon: string;
  color: string;
  is_default: number;
  sort_order: number;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

const toCategory = (r: CategoryRow): Category => ({
  id: r.id,
  code: r.code,
  name: r.name,
  kind: r.kind,
  icon: r.icon,
  color: r.color,
  isDefault: r.is_default === 1,
  sortOrder: r.sort_order,
  archivedAt: r.archived_at as IsoTimestamp | null,
  createdAt: r.created_at as IsoTimestamp,
  updatedAt: r.updated_at as IsoTimestamp,
});

export function createCategoryRepo(db: SqlDb): CategoryRepo {
  return {
    async list(kind, includeArchived) {
      const rows = await db.getAllAsync<CategoryRow>(
        'SELECT * FROM categories WHERE kind = ? AND (? = 1 OR archived_at IS NULL) ORDER BY sort_order, created_at, id',
        [kind, includeArchived ? 1 : 0],
      );
      return rows.map(toCategory);
    },

    async findById(id) {
      const r = await db.getFirstAsync<CategoryRow>('SELECT * FROM categories WHERE id = ?', [id]);
      return r ? toCategory(r) : null;
    },

    async findActiveByNameKey(kind, nameKey) {
      const r = await db.getFirstAsync<CategoryRow>(
        'SELECT * FROM categories WHERE kind = ? AND name_key = ? AND archived_at IS NULL',
        [kind, nameKey],
      );
      return r ? toCategory(r) : null;
    },

    async countActive(kind) {
      const r = await db.getFirstAsync<{ n: number }>(
        'SELECT COUNT(*) AS n FROM categories WHERE kind = ? AND archived_at IS NULL',
        [kind],
      );
      return r?.n ?? 0;
    },

    async maxSortOrder(kind) {
      const r = await db.getFirstAsync<{ m: number }>(
        'SELECT COALESCE(MAX(sort_order), 0) AS m FROM categories WHERE kind = ?',
        [kind],
      );
      return r?.m ?? 0;
    },

    async firstActive(kind) {
      const r = await db.getFirstAsync<CategoryRow>(
        'SELECT * FROM categories WHERE kind = ? AND archived_at IS NULL ORDER BY sort_order, created_at, id LIMIT 1',
        [kind],
      );
      return r ? toCategory(r) : null;
    },

    async insert(row) {
      try {
        await db.runAsync(
          'INSERT INTO categories (id, code, name, name_key, kind, icon, color, is_default, sort_order, archived_at, created_at, updated_at) ' +
            'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [
            row.id, row.code, row.name, row.nameKey, row.kind, row.icon, row.color,
            row.isDefault ? 1 : 0, row.sortOrder, row.archivedAt, row.createdAt, row.updatedAt,
          ],
        );
        return 'created';
      } catch (e) {
        // Cả khóa chính lẫn (kind, name_key) cùng trùng (bấm lưu hai lần): có id sẵn thì là lưu trùng (DEC-21).
        if (isUniqueViolation(e, 'categories.id')) return 'duplicate';
        if (isUniqueViolation(e, 'categories.name_key')) {
          if (await db.getFirstAsync('SELECT 1 AS x FROM categories WHERE id = ?', [row.id])) return 'duplicate';
          throw new DomainError('CATEGORY_NAME_TAKEN', e);
        }
        throw e;
      }
    },

    async update(id, patch, updatedAt) {
      try {
        const res = await db.runAsync(
          'UPDATE categories SET name = ?, name_key = ?, icon = ?, color = ?, updated_at = ? WHERE id = ?',
          [patch.name, patch.nameKey, patch.icon, patch.color, updatedAt, id],
        );
        return res.changes > 0;
      } catch (e) {
        if (isUniqueViolation(e, 'categories.name_key')) throw new DomainError('CATEGORY_NAME_TAKEN', e);
        throw e;
      }
    },

    async setArchived(id, archivedAt, updatedAt) {
      try {
        const res = await db.runAsync('UPDATE categories SET archived_at = ?, updated_at = ? WHERE id = ?', [
          archivedAt,
          updatedAt,
          id,
        ]);
        return res.changes > 0;
      } catch (e) {
        if (isUniqueViolation(e, 'categories.name_key')) throw new DomainError('CATEGORY_RESTORE_CONFLICT', e);
        throw e;
      }
    },
  };
}

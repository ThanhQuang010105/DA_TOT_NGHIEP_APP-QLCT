import { DomainError, isUniqueViolation } from '@/core/errors';
import type { SqlDb } from '@/infra/sqlDb';
import type { IsoTimestamp, Vnd, WalletType } from '@/core/types';
import type { Wallet, WalletRepo } from '../types';

interface WalletRow {
  id: string;
  name: string;
  type: WalletType;
  initial_balance: number;
  color: string;
  sort_order: number;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

const toWallet = (r: WalletRow): Wallet => ({
  id: r.id,
  name: r.name,
  type: r.type,
  initialBalance: r.initial_balance as Vnd,
  color: r.color,
  sortOrder: r.sort_order,
  archivedAt: r.archived_at as IsoTimestamp | null,
  createdAt: r.created_at as IsoTimestamp,
  updatedAt: r.updated_at as IsoTimestamp,
});

export function createWalletRepo(db: SqlDb): WalletRepo {
  return {
    async list(includeArchived) {
      const rows = await db.getAllAsync<WalletRow>(
        'SELECT * FROM wallets WHERE (? = 1 OR archived_at IS NULL) ORDER BY sort_order, created_at, id',
        [includeArchived ? 1 : 0],
      );
      return rows.map(toWallet);
    },

    async findById(id) {
      const r = await db.getFirstAsync<WalletRow>('SELECT * FROM wallets WHERE id = ?', [id]);
      return r ? toWallet(r) : null;
    },

    async findActiveByNameKey(nameKey) {
      const r = await db.getFirstAsync<WalletRow>(
        'SELECT * FROM wallets WHERE name_key = ? AND archived_at IS NULL',
        [nameKey],
      );
      return r ? toWallet(r) : null;
    },

    async countActive() {
      const r = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM wallets WHERE archived_at IS NULL');
      return r?.n ?? 0;
    },

    async maxSortOrder() {
      const r = await db.getFirstAsync<{ m: number }>('SELECT COALESCE(MAX(sort_order), 0) AS m FROM wallets');
      return r?.m ?? 0;
    },

    async insert(row) {
      try {
        await db.runAsync(
          'INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, archived_at, created_at, updated_at) ' +
            'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [
            row.id, row.name, row.nameKey, row.type, row.initialBalance, row.color,
            row.sortOrder, row.archivedAt, row.createdAt, row.updatedAt,
          ],
        );
        return 'created';
      } catch (e) {
        // SQLite không đảm bảo báo ràng buộc nào trước khi cả khóa chính lẫn name_key cùng trùng
        // (bấm lưu hai lần): có id sẵn thì luôn là lưu trùng (DEC-21).
        if (isUniqueViolation(e, 'wallets.id')) return 'duplicate';
        if (isUniqueViolation(e, 'wallets.name_key')) {
          const same = await db.getFirstAsync('SELECT 1 AS x FROM wallets WHERE id = ?', [row.id]);
          if (same) return 'duplicate';
          throw new DomainError('WALLET_NAME_TAKEN', e);
        }
        throw e;
      }
    },

    async update(id, patch, updatedAt) {
      try {
        const res = await db.runAsync(
          'UPDATE wallets SET name = ?, name_key = ?, type = ?, initial_balance = ?, color = ?, updated_at = ? WHERE id = ?',
          [patch.name, patch.nameKey, patch.type, patch.initialBalance, patch.color, updatedAt, id],
        );
        return res.changes > 0;
      } catch (e) {
        if (isUniqueViolation(e, 'wallets.name_key')) throw new DomainError('WALLET_NAME_TAKEN', e);
        throw e;
      }
    },

    async isReferenced(id) {
      // Chỉ hỏi "có dòng con không" trên hai bảng có khóa ngoại tới ví; không đọc dữ liệu của module khác.
      const row = await db.getFirstAsync(
        'SELECT 1 AS x FROM transactions WHERE wallet_id = ? UNION ALL SELECT 1 FROM recurring_rules WHERE wallet_id = ? LIMIT 1',
        [id, id],
      );
      return !!row;
    },

    async remove(id) {
      let changes: number;
      try {
        // Kiểm tra ngay trong DELETE để luôn còn ít nhất một ví đang dùng.
        const res = await db.runAsync(
          'DELETE FROM wallets WHERE id = ? AND (archived_at IS NOT NULL OR (SELECT COUNT(*) FROM wallets WHERE archived_at IS NULL) > 1)',
          [id],
        );
        changes = res.changes;
      } catch (e) {
        if (/FOREIGN KEY constraint failed/i.test(String((e as Error)?.message))) throw new DomainError('WALLET_IN_USE', e);
        throw e;
      }
      if (changes === 0 && (await db.getFirstAsync('SELECT 1 AS x FROM wallets WHERE id = ?', [id]))) {
        throw new DomainError('WALLET_LAST_ACTIVE');
      }
      return changes > 0;
    },

    async setArchived(id, archivedAt, updatedAt) {
      try {
        // Kiểm tra ngay trong UPDATE để hai lần lưu trữ đồng thời vẫn giữ lại ít nhất một ví.
        const res = await db.runAsync(
          'UPDATE wallets SET archived_at = ?, updated_at = ? WHERE id = ? ' +
            'AND (? IS NULL OR archived_at IS NOT NULL OR (SELECT COUNT(*) FROM wallets WHERE archived_at IS NULL) > 1)',
          [archivedAt, updatedAt, id, archivedAt],
        );
        if (res.changes === 0 && archivedAt !== null && (await db.getFirstAsync('SELECT 1 FROM wallets WHERE id = ?', [id]))) {
          throw new DomainError('WALLET_LAST_ACTIVE');
        }
        return res.changes > 0;
      } catch (e) {
        if (isUniqueViolation(e, 'wallets.name_key')) throw new DomainError('WALLET_RESTORE_CONFLICT', e);
        throw e;
      }
    },
  };
}

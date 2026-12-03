// Migration 0002: bổ sung cột xác thực & đồng bộ đám mây (user_id, synced_at, dirty),
// bảng sync_state / sync_tombstones và trigger theo dõi thay đổi cục bộ.
export const sql0002 = `-- migrations/0002_auth_sync.sql  (user_version: 1 -> 2)

-- 1. Cột đồng bộ trên toàn bộ 10 bảng dữ liệu người dùng
ALTER TABLE wallets ADD COLUMN user_id TEXT;
ALTER TABLE wallets ADD COLUMN synced_at TEXT;
ALTER TABLE wallets ADD COLUMN dirty INTEGER NOT NULL DEFAULT 1;

ALTER TABLE categories ADD COLUMN user_id TEXT;
ALTER TABLE categories ADD COLUMN synced_at TEXT;
ALTER TABLE categories ADD COLUMN dirty INTEGER NOT NULL DEFAULT 1;

ALTER TABLE recurring_rules ADD COLUMN user_id TEXT;
ALTER TABLE recurring_rules ADD COLUMN synced_at TEXT;
ALTER TABLE recurring_rules ADD COLUMN dirty INTEGER NOT NULL DEFAULT 1;

ALTER TABLE transactions ADD COLUMN user_id TEXT;
ALTER TABLE transactions ADD COLUMN synced_at TEXT;
ALTER TABLE transactions ADD COLUMN dirty INTEGER NOT NULL DEFAULT 1;

ALTER TABLE tags ADD COLUMN user_id TEXT;
ALTER TABLE tags ADD COLUMN synced_at TEXT;
ALTER TABLE tags ADD COLUMN dirty INTEGER NOT NULL DEFAULT 1;
ALTER TABLE tags ADD COLUMN updated_at TEXT NOT NULL DEFAULT '1970-01-01T00:00:00.000Z';
ALTER TABLE tags ADD COLUMN deleted_at TEXT;
UPDATE tags SET updated_at = created_at;

ALTER TABLE transaction_tags ADD COLUMN user_id TEXT;
ALTER TABLE transaction_tags ADD COLUMN synced_at TEXT;
ALTER TABLE transaction_tags ADD COLUMN dirty INTEGER NOT NULL DEFAULT 1;
ALTER TABLE transaction_tags ADD COLUMN updated_at TEXT NOT NULL DEFAULT '1970-01-01T00:00:00.000Z';
ALTER TABLE transaction_tags ADD COLUMN deleted_at TEXT;
UPDATE transaction_tags SET updated_at = COALESCE(
  (SELECT updated_at FROM transactions WHERE id = transaction_tags.transaction_id),
  strftime('%Y-%m-%dT%H:%M:%fZ','now')
);

ALTER TABLE budgets ADD COLUMN user_id TEXT;
ALTER TABLE budgets ADD COLUMN synced_at TEXT;
ALTER TABLE budgets ADD COLUMN dirty INTEGER NOT NULL DEFAULT 1;
ALTER TABLE budgets ADD COLUMN deleted_at TEXT;

ALTER TABLE budget_alerts ADD COLUMN user_id TEXT;
ALTER TABLE budget_alerts ADD COLUMN synced_at TEXT;
ALTER TABLE budget_alerts ADD COLUMN dirty INTEGER NOT NULL DEFAULT 1;
ALTER TABLE budget_alerts ADD COLUMN updated_at TEXT NOT NULL DEFAULT '1970-01-01T00:00:00.000Z';
ALTER TABLE budget_alerts ADD COLUMN deleted_at TEXT;
UPDATE budget_alerts SET updated_at = notified_at;

ALTER TABLE goals ADD COLUMN user_id TEXT;
ALTER TABLE goals ADD COLUMN synced_at TEXT;
ALTER TABLE goals ADD COLUMN dirty INTEGER NOT NULL DEFAULT 1;

ALTER TABLE goal_contributions ADD COLUMN user_id TEXT;
ALTER TABLE goal_contributions ADD COLUMN synced_at TEXT;
ALTER TABLE goal_contributions ADD COLUMN dirty INTEGER NOT NULL DEFAULT 1;
ALTER TABLE goal_contributions ADD COLUMN updated_at TEXT NOT NULL DEFAULT '1970-01-01T00:00:00.000Z';
ALTER TABLE goal_contributions ADD COLUMN deleted_at TEXT;
UPDATE goal_contributions SET updated_at = created_at;

-- 2. Bảng trạng thái đồng bộ & tombstone xóa cứng
CREATE TABLE sync_state (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL
) WITHOUT ROWID;

CREATE TABLE sync_tombstones (
  table_name TEXT NOT NULL,
  row_id     TEXT NOT NULL,
  user_id    TEXT,
  deleted_at TEXT NOT NULL,
  PRIMARY KEY (table_name, row_id)
) WITHOUT ROWID;

-- 3. Trigger tự đánh dấu dirty = 1 khi dữ liệu đã đồng bộ bị sửa cục bộ
CREATE TRIGGER trg_wallets_dirty_upd AFTER UPDATE ON wallets
WHEN OLD.dirty = 0 AND NEW.dirty = 0 AND NEW.synced_at IS OLD.synced_at
BEGIN
  UPDATE wallets SET dirty = 1 WHERE id = NEW.id;
END;

CREATE TRIGGER trg_categories_dirty_upd AFTER UPDATE ON categories
WHEN OLD.dirty = 0 AND NEW.dirty = 0 AND NEW.synced_at IS OLD.synced_at
BEGIN
  UPDATE categories SET dirty = 1 WHERE id = NEW.id;
END;

CREATE TRIGGER trg_recurring_rules_dirty_upd AFTER UPDATE ON recurring_rules
WHEN OLD.dirty = 0 AND NEW.dirty = 0 AND NEW.synced_at IS OLD.synced_at
BEGIN
  UPDATE recurring_rules SET dirty = 1 WHERE id = NEW.id;
END;

CREATE TRIGGER trg_transactions_dirty_upd AFTER UPDATE ON transactions
WHEN OLD.dirty = 0 AND NEW.dirty = 0 AND NEW.synced_at IS OLD.synced_at
BEGIN
  UPDATE transactions SET dirty = 1 WHERE id = NEW.id;
END;

CREATE TRIGGER trg_tags_dirty_upd AFTER UPDATE ON tags
WHEN OLD.dirty = 0 AND NEW.dirty = 0 AND NEW.synced_at IS OLD.synced_at
BEGIN
  UPDATE tags SET dirty = 1 WHERE id = NEW.id;
END;

CREATE TRIGGER trg_transaction_tags_dirty_upd AFTER UPDATE ON transaction_tags
WHEN OLD.dirty = 0 AND NEW.dirty = 0 AND NEW.synced_at IS OLD.synced_at
BEGIN
  UPDATE transaction_tags SET dirty = 1 WHERE transaction_id = NEW.transaction_id AND tag_id = NEW.tag_id;
END;

CREATE TRIGGER trg_budgets_dirty_upd AFTER UPDATE ON budgets
WHEN OLD.dirty = 0 AND NEW.dirty = 0 AND NEW.synced_at IS OLD.synced_at
BEGIN
  UPDATE budgets SET dirty = 1 WHERE id = NEW.id;
END;

CREATE TRIGGER trg_budget_alerts_dirty_upd AFTER UPDATE ON budget_alerts
WHEN OLD.dirty = 0 AND NEW.dirty = 0 AND NEW.synced_at IS OLD.synced_at
BEGIN
  UPDATE budget_alerts SET dirty = 1 WHERE budget_id = NEW.budget_id AND period_start = NEW.period_start AND level = NEW.level;
END;

CREATE TRIGGER trg_goals_dirty_upd AFTER UPDATE ON goals
WHEN OLD.dirty = 0 AND NEW.dirty = 0 AND NEW.synced_at IS OLD.synced_at
BEGIN
  UPDATE goals SET dirty = 1 WHERE id = NEW.id;
END;

CREATE TRIGGER trg_goal_contributions_dirty_upd AFTER UPDATE ON goal_contributions
WHEN OLD.dirty = 0 AND NEW.dirty = 0 AND NEW.synced_at IS OLD.synced_at
BEGIN
  UPDATE goal_contributions SET dirty = 1 WHERE id = NEW.id;
END;

-- 4. Trigger ghi nhận tombstone khi xóa cứng trên các bảng cho phép xóa
CREATE TRIGGER trg_budgets_delete_tombstone AFTER DELETE ON budgets
BEGIN
  INSERT OR REPLACE INTO sync_tombstones (table_name, row_id, user_id, deleted_at)
  VALUES ('budgets', OLD.id, OLD.user_id, strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;

CREATE TRIGGER trg_budget_alerts_delete_tombstone AFTER DELETE ON budget_alerts
BEGIN
  INSERT OR REPLACE INTO sync_tombstones (table_name, row_id, user_id, deleted_at)
  VALUES ('budget_alerts', OLD.budget_id || ':' || OLD.period_start || ':' || OLD.level, OLD.user_id, strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;

CREATE TRIGGER trg_tags_delete_tombstone AFTER DELETE ON tags
BEGIN
  INSERT OR REPLACE INTO sync_tombstones (table_name, row_id, user_id, deleted_at)
  VALUES ('tags', OLD.id, OLD.user_id, strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;

CREATE TRIGGER trg_transaction_tags_delete_tombstone AFTER DELETE ON transaction_tags
BEGIN
  INSERT OR REPLACE INTO sync_tombstones (table_name, row_id, user_id, deleted_at)
  VALUES ('transaction_tags', OLD.transaction_id || ':' || OLD.tag_id, OLD.user_id, strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;

CREATE TRIGGER trg_goal_contributions_delete_tombstone AFTER DELETE ON goal_contributions
BEGIN
  INSERT OR REPLACE INTO sync_tombstones (table_name, row_id, user_id, deleted_at)
  VALUES ('goal_contributions', OLD.id, OLD.user_id, strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;

PRAGMA user_version = 2;
`;

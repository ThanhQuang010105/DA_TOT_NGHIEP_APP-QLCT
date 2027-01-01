// Migration 0005: Hộp giao dịch nháp. Mọi khoản từ chat / ảnh nằm ở đây cho tới khi người dùng xác nhận.
export const sql0005 = `-- migrations/0005_drafts.sql  (user_version: 4 -> 5)

CREATE TABLE drafts (
  id                      TEXT PRIMARY KEY,
  transaction_id          TEXT NOT NULL,
  status                  TEXT NOT NULL CHECK (status IN ('pending','confirmed','rejected','expired')),
  origin                  TEXT NOT NULL CHECK (origin IN ('chat','receipt','voice')),
  kind                    TEXT NOT NULL CHECK (kind IN ('expense','income')),
  amount                  INTEGER NOT NULL CHECK (amount BETWEEN 1 AND 99999999999),
  occurred_on             TEXT NOT NULL,
  wallet_id               TEXT,
  category_id             TEXT,
  note                    TEXT CHECK (note IS NULL OR length(note) <= 200),
  transfer_suspected      INTEGER NOT NULL DEFAULT 0 CHECK (transfer_suspected IN (0,1)),
  transfer_from_wallet_id TEXT,
  transfer_to_wallet_id   TEXT,
  low_confidence          INTEGER NOT NULL DEFAULT 0 CHECK (low_confidence IN (0,1)),
  image_uri               TEXT,
  created_at              TEXT NOT NULL,
  updated_at              TEXT NOT NULL,
  user_id                 TEXT,
  synced_at               TEXT,
  dirty                   INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX ix_drafts_status ON drafts (status, created_at);

CREATE TRIGGER trg_drafts_dirty_upd AFTER UPDATE ON drafts
WHEN OLD.dirty = 0 AND NEW.dirty = 0 AND NEW.synced_at IS OLD.synced_at
BEGIN
  UPDATE drafts SET dirty = 1 WHERE id = NEW.id;
END;

PRAGMA user_version = 5;
`;

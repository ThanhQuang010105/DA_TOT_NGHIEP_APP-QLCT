// Migration 0003: bảng cục bộ lưu ảnh hóa đơn gắn với giao dịch (offline-first + đồng bộ Supabase Storage bucket `receipts`).
export const sql0003 = `-- migrations/0003_receipt_images.sql  (user_version: 2 -> 3)

CREATE TABLE receipt_images (
  transaction_id TEXT PRIMARY KEY REFERENCES transactions(id) ON DELETE CASCADE,
  local_uri      TEXT,
  storage_path   TEXT,
  uploaded_at    TEXT,
  updated_at     TEXT NOT NULL
) WITHOUT ROWID;

CREATE INDEX ix_receipt_images_pending_upload ON receipt_images(uploaded_at) WHERE uploaded_at IS NULL AND local_uri IS NOT NULL;

PRAGMA user_version = 3;
`;

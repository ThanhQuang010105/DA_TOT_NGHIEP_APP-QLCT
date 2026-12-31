/** Cho phép xóa ví chưa dùng: ghi tombstone để lệnh xóa được đồng bộ (không kéo ví cũ về lại). */
export const sql0003 = `
CREATE TRIGGER trg_wallets_delete_tombstone AFTER DELETE ON wallets
BEGIN
  INSERT OR REPLACE INTO sync_tombstones (table_name, row_id, user_id, deleted_at)
  VALUES ('wallets', OLD.id, OLD.user_id, strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;

PRAGMA user_version = 3;
`;

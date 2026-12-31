-- Cho phép ghi tombstone của ví (xóa ví chưa có giao dịch) để lan truyền giữa các thiết bị.
-- PHẢI chạy trên Supabase TRƯỚC khi phát hành bản app có nút "Xóa ví".
ALTER TABLE public.sync_tombstones DROP CONSTRAINT IF EXISTS sync_tombstones_table_name_check;
ALTER TABLE public.sync_tombstones ADD CONSTRAINT sync_tombstones_table_name_check
  CHECK (table_name IN ('budgets', 'budget_alerts', 'tags', 'transaction_tags', 'goal_contributions', 'wallets'));

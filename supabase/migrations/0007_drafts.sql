-- Hộp giao dịch nháp (đồng bộ). Chạy trên Supabase TRƯỚC khi muốn đồng bộ bản nháp giữa các máy.
-- Chưa chạy thì app vẫn đồng bộ các bảng khác, bản nháp chỉ nằm trên máy.
-- Cột `image_uri` không có ở đây: đường dẫn ảnh chỉ có nghĩa trên máy đã chụp.

CREATE TABLE public.drafts (
  user_id                 uuid NOT NULL DEFAULT auth.uid(),
  id                      TEXT NOT NULL,
  transaction_id          TEXT NOT NULL,
  status                  TEXT NOT NULL CHECK (status IN ('pending','confirmed','rejected','expired')),
  origin                  TEXT NOT NULL CHECK (origin IN ('chat','receipt','voice')),
  kind                    TEXT NOT NULL CHECK (kind IN ('expense','income')),
  amount                  BIGINT NOT NULL CHECK (amount BETWEEN 1 AND 99999999999),
  occurred_on             TEXT NOT NULL,
  wallet_id               TEXT,
  category_id             TEXT,
  note                    TEXT CHECK (note IS NULL OR char_length(note) <= 200),
  transfer_suspected      INTEGER NOT NULL DEFAULT 0 CHECK (transfer_suspected IN (0,1)),
  transfer_from_wallet_id TEXT,
  transfer_to_wallet_id   TEXT,
  low_confidence          INTEGER NOT NULL DEFAULT 0 CHECK (low_confidence IN (0,1)),
  created_at              TEXT NOT NULL,
  updated_at              TEXT NOT NULL,
  server_updated_at       timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (user_id, id)
);
CREATE INDEX ix_drafts_user_server_updated ON public.drafts (user_id, server_updated_at);
ALTER TABLE public.drafts ENABLE ROW LEVEL SECURITY;
CREATE POLICY drafts_owner_all ON public.drafts
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.drafts TO authenticated;
CREATE TRIGGER trg_drafts_sync_lww_guard
  BEFORE INSERT OR UPDATE ON public.drafts
  FOR EACH ROW EXECUTE FUNCTION public.trg_sync_lww_guard();
ALTER TABLE public.drafts REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.drafts;

-- Supabase migration: cloud sync_tombstones propagation + monotonic server_updated_at cursor
-- Target project: xotvsoaarzmwenmkrnje (PostgreSQL 17.12)

-- 1. Cloud tombstones table for hard-delete propagation across devices
CREATE TABLE IF NOT EXISTS public.sync_tombstones (
  user_id           uuid NOT NULL DEFAULT auth.uid(),
  table_name        text NOT NULL CHECK (table_name IN ('budgets', 'budget_alerts', 'tags', 'transaction_tags', 'goal_contributions')),
  row_id            text NOT NULL,
  deleted_at        text NOT NULL,
  server_updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (user_id, table_name, row_id)
);

CREATE INDEX IF NOT EXISTS ix_sync_tombstones_user_server_updated
  ON public.sync_tombstones (user_id, server_updated_at);

ALTER TABLE public.sync_tombstones ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.sync_tombstones TO authenticated;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'sync_tombstones'
      AND policyname = 'sync_tombstones_owner_all'
  ) THEN
    CREATE POLICY sync_tombstones_owner_all ON public.sync_tombstones
      FOR ALL TO authenticated
      USING ((select auth.uid()) = user_id)
      WITH CHECK ((select auth.uid()) = user_id);
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.trg_sync_tombstones_lww_and_server_ts()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.deleted_at < OLD.deleted_at THEN
    RETURN OLD;
  END IF;
  NEW.server_updated_at := clock_timestamp();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_sync_tombstones_server_ts
  BEFORE INSERT OR UPDATE ON public.sync_tombstones
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_sync_tombstones_lww_and_server_ts();

ALTER TABLE public.sync_tombstones REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'sync_tombstones'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.sync_tombstones;
  END IF;
END $$;

-- 2. Add monotonic server_updated_at column & index to all 10 synced tables
ALTER TABLE public.wallets            ADD COLUMN IF NOT EXISTS server_updated_at timestamptz NOT NULL DEFAULT clock_timestamp();
ALTER TABLE public.categories         ADD COLUMN IF NOT EXISTS server_updated_at timestamptz NOT NULL DEFAULT clock_timestamp();
ALTER TABLE public.tags               ADD COLUMN IF NOT EXISTS server_updated_at timestamptz NOT NULL DEFAULT clock_timestamp();
ALTER TABLE public.recurring_rules    ADD COLUMN IF NOT EXISTS server_updated_at timestamptz NOT NULL DEFAULT clock_timestamp();
ALTER TABLE public.transactions       ADD COLUMN IF NOT EXISTS server_updated_at timestamptz NOT NULL DEFAULT clock_timestamp();
ALTER TABLE public.transaction_tags   ADD COLUMN IF NOT EXISTS server_updated_at timestamptz NOT NULL DEFAULT clock_timestamp();
ALTER TABLE public.budgets            ADD COLUMN IF NOT EXISTS server_updated_at timestamptz NOT NULL DEFAULT clock_timestamp();
ALTER TABLE public.budget_alerts      ADD COLUMN IF NOT EXISTS server_updated_at timestamptz NOT NULL DEFAULT clock_timestamp();
ALTER TABLE public.goals              ADD COLUMN IF NOT EXISTS server_updated_at timestamptz NOT NULL DEFAULT clock_timestamp();
ALTER TABLE public.goal_contributions ADD COLUMN IF NOT EXISTS server_updated_at timestamptz NOT NULL DEFAULT clock_timestamp();

CREATE INDEX IF NOT EXISTS ix_wallets_user_server_updated            ON public.wallets (user_id, server_updated_at);
CREATE INDEX IF NOT EXISTS ix_categories_user_server_updated         ON public.categories (user_id, server_updated_at);
CREATE INDEX IF NOT EXISTS ix_tags_user_server_updated               ON public.tags (user_id, server_updated_at);
CREATE INDEX IF NOT EXISTS ix_recurring_rules_user_server_updated    ON public.recurring_rules (user_id, server_updated_at);
CREATE INDEX IF NOT EXISTS ix_transactions_user_server_updated       ON public.transactions (user_id, server_updated_at);
CREATE INDEX IF NOT EXISTS ix_transaction_tags_user_server_updated   ON public.transaction_tags (user_id, server_updated_at);
CREATE INDEX IF NOT EXISTS ix_budgets_user_server_updated            ON public.budgets (user_id, server_updated_at);
CREATE INDEX IF NOT EXISTS ix_budget_alerts_user_server_updated      ON public.budget_alerts (user_id, server_updated_at);
CREATE INDEX IF NOT EXISTS ix_goals_user_server_updated              ON public.goals (user_id, server_updated_at);
CREATE INDEX IF NOT EXISTS ix_goal_contributions_user_server_updated ON public.goal_contributions (user_id, server_updated_at);

-- 3. Update LWW guard function to also stamp monotonic server_updated_at on INSERT/accepted UPDATE
CREATE OR REPLACE FUNCTION public.trg_sync_lww_guard()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.updated_at < OLD.updated_at THEN
    RETURN OLD;
  END IF;
  NEW.server_updated_at := clock_timestamp();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_wallets_sync_lww_guard
  BEFORE INSERT OR UPDATE ON public.wallets
  FOR EACH ROW EXECUTE FUNCTION public.trg_sync_lww_guard();

CREATE OR REPLACE TRIGGER trg_categories_sync_lww_guard
  BEFORE INSERT OR UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.trg_sync_lww_guard();

CREATE OR REPLACE TRIGGER trg_tags_sync_lww_guard
  BEFORE INSERT OR UPDATE ON public.tags
  FOR EACH ROW EXECUTE FUNCTION public.trg_sync_lww_guard();

CREATE OR REPLACE TRIGGER trg_recurring_rules_sync_lww_guard
  BEFORE INSERT OR UPDATE ON public.recurring_rules
  FOR EACH ROW EXECUTE FUNCTION public.trg_sync_lww_guard();

CREATE OR REPLACE TRIGGER trg_transactions_sync_lww_guard
  BEFORE INSERT OR UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.trg_sync_lww_guard();

CREATE OR REPLACE TRIGGER trg_transaction_tags_sync_lww_guard
  BEFORE INSERT OR UPDATE ON public.transaction_tags
  FOR EACH ROW EXECUTE FUNCTION public.trg_sync_lww_guard();

CREATE OR REPLACE TRIGGER trg_budgets_sync_lww_guard
  BEFORE INSERT OR UPDATE ON public.budgets
  FOR EACH ROW EXECUTE FUNCTION public.trg_sync_lww_guard();

CREATE OR REPLACE TRIGGER trg_budget_alerts_sync_lww_guard
  BEFORE INSERT OR UPDATE ON public.budget_alerts
  FOR EACH ROW EXECUTE FUNCTION public.trg_sync_lww_guard();

CREATE OR REPLACE TRIGGER trg_goals_sync_lww_guard
  BEFORE INSERT OR UPDATE ON public.goals
  FOR EACH ROW EXECUTE FUNCTION public.trg_sync_lww_guard();

CREATE OR REPLACE TRIGGER trg_goal_contributions_sync_lww_guard
  BEFORE INSERT OR UPDATE ON public.goal_contributions
  FOR EACH ROW EXECUTE FUNCTION public.trg_sync_lww_guard();

-- 4. RPC to fetch authoritative server sync cursor timestamp
CREATE OR REPLACE FUNCTION public.get_server_sync_cursor()
RETURNS timestamptz
LANGUAGE sql
VOLATILE
SET search_path = ''
AS $$
  SELECT clock_timestamp();
$$;

GRANT EXECUTE ON FUNCTION public.get_server_sync_cursor() TO authenticated;

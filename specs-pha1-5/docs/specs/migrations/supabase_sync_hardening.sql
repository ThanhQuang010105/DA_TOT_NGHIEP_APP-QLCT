-- Supabase hardening migration for ChiTieu (project: xotvsoaarzmwenmkrnje)
-- 1) Server-side Last-Write-Wins (LWW) BEFORE UPDATE guard on all 10 synced tables
-- 2) REPLICA IDENTITY FULL + idempotent supabase_realtime publication for all 10 synced tables

CREATE OR REPLACE FUNCTION public.trg_sync_lww_guard()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.updated_at < OLD.updated_at THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  t text;
  tables text[] := ARRAY[
    'wallets',
    'categories',
    'tags',
    'recurring_rules',
    'transactions',
    'transaction_tags',
    'budgets',
    'budget_alerts',
    'goals',
    'goal_contributions'
  ];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON public.%I;', 'trg_' || t || '_sync_lww_guard', t);
    EXECUTE format(
      'CREATE TRIGGER %I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.trg_sync_lww_guard();',
      'trg_' || t || '_sync_lww_guard',
      t
    );

    EXECUTE format('ALTER TABLE public.%I REPLICA IDENTITY FULL;', t);
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = t
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I;', t);
    END IF;
  END LOOP;
END $$;

-- Verification queries (run after applying migration):
-- 1) Confirm BEFORE UPDATE LWW triggers on all 10 tables:
-- SELECT event_object_table AS table_name, trigger_name, action_timing, event_manipulation
-- FROM information_schema.triggers
-- WHERE trigger_schema = 'public' AND trigger_name LIKE 'trg_%_sync_lww_guard'
-- ORDER BY event_object_table;
--
-- 2) Confirm all 10 tables are in supabase_realtime publication with REPLICA IDENTITY FULL ('f'):
-- SELECT p.tablename, c.relreplident
-- FROM pg_publication_tables p
-- JOIN pg_class c ON c.relname = p.tablename
-- JOIN pg_namespace n ON n.oid = c.relnamespace AND n.nspname = p.schemaname
-- WHERE p.pubname = 'supabase_realtime' AND p.schemaname = 'public'
-- ORDER BY p.tablename;

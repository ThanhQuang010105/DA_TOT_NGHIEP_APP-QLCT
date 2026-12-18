-- Remote Supabase PostgreSQL schema for ChiTieu offline-first multi-user sync
-- Target project: xotvsoaarzmwenmkrnje
-- Every table uses composite PK (user_id, ...) so per-user default IDs (e.g. cat_food) never collide,
-- composite FKs (user_id, <fk_id>) to isolate tenant references, and (select auth.uid()) RLS policies.

CREATE TABLE public.wallets (
  user_id         uuid NOT NULL DEFAULT auth.uid(),
  id              TEXT NOT NULL,
  name            TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 40 AND name = btrim(name)),
  name_key        TEXT NOT NULL CHECK (char_length(name_key) >= 1),
  type            TEXT NOT NULL CHECK (type IN ('cash','bank','e_wallet')),
  initial_balance BIGINT NOT NULL DEFAULT 0 CHECK (initial_balance BETWEEN 0 AND 99999999999),
  color           TEXT NOT NULL DEFAULT '#2E7D32' CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
  sort_order      INTEGER NOT NULL DEFAULT 0,
  archived_at     TEXT,
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL,
  PRIMARY KEY (user_id, id)
);
CREATE UNIQUE INDEX ux_wallets_user_name_key ON public.wallets (user_id, name_key) WHERE archived_at IS NULL;
CREATE INDEX ix_wallets_user_updated ON public.wallets (user_id, updated_at);

CREATE TABLE public.categories (
  user_id     uuid NOT NULL DEFAULT auth.uid(),
  id          TEXT NOT NULL,
  code        TEXT,
  name        TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 30 AND name = btrim(name)),
  name_key    TEXT NOT NULL CHECK (char_length(name_key) >= 1),
  kind        TEXT NOT NULL CHECK (kind IN ('expense','income')),
  icon        TEXT NOT NULL,
  color       TEXT NOT NULL CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
  is_default  INTEGER NOT NULL DEFAULT 0 CHECK (is_default IN (0,1)),
  sort_order  INTEGER NOT NULL DEFAULT 0,
  archived_at TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  PRIMARY KEY (user_id, id)
);
CREATE UNIQUE INDEX ux_categories_user_code ON public.categories (user_id, code) WHERE code IS NOT NULL;
CREATE UNIQUE INDEX ux_categories_user_kind_name ON public.categories (user_id, kind, name_key) WHERE archived_at IS NULL;
CREATE INDEX ix_categories_user_updated ON public.categories (user_id, updated_at);

CREATE TABLE public.tags (
  user_id    uuid NOT NULL DEFAULT auth.uid(),
  id         TEXT NOT NULL,
  name       TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 20 AND name = btrim(name)),
  name_key   TEXT NOT NULL CHECK (char_length(name_key) >= 1),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT,
  PRIMARY KEY (user_id, id),
  UNIQUE (user_id, name_key)
);
CREATE INDEX ix_tags_user_updated ON public.tags (user_id, updated_at);

CREATE TABLE public.recurring_rules (
  user_id            uuid NOT NULL DEFAULT auth.uid(),
  id                 TEXT NOT NULL,
  name               TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 40 AND name = btrim(name)),
  kind               TEXT NOT NULL CHECK (kind IN ('expense','income')),
  wallet_id          TEXT NOT NULL,
  category_id        TEXT NOT NULL,
  amount             BIGINT NOT NULL CHECK (amount BETWEEN 1 AND 99999999999),
  note               TEXT CHECK (note IS NULL OR char_length(note) <= 200),
  frequency          TEXT NOT NULL CHECK (frequency IN ('weekly','monthly','yearly')),
  start_on           TEXT NOT NULL CHECK (start_on ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  end_on             TEXT CHECK (end_on IS NULL OR (end_on ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' AND end_on >= start_on)),
  mode               TEXT NOT NULL CHECK (mode IN ('auto','remind')),
  remind_days_before INTEGER NOT NULL DEFAULT 1 CHECK (remind_days_before BETWEEN 0 AND 7),
  next_due_on        TEXT NOT NULL CHECK (next_due_on ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  paused_at          TEXT,
  deleted_at         TEXT,
  created_at         TEXT NOT NULL,
  updated_at         TEXT NOT NULL,
  PRIMARY KEY (user_id, id),
  FOREIGN KEY (user_id, wallet_id) REFERENCES public.wallets (user_id, id),
  FOREIGN KEY (user_id, category_id) REFERENCES public.categories (user_id, id)
);
CREATE INDEX ix_recurring_rules_user_updated ON public.recurring_rules (user_id, updated_at);
CREATE INDEX ix_recurring_rules_user_wallet ON public.recurring_rules (user_id, wallet_id);
CREATE INDEX ix_recurring_rules_user_category ON public.recurring_rules (user_id, category_id);

CREATE TABLE public.transactions (
  user_id           uuid NOT NULL DEFAULT auth.uid(),
  id                TEXT NOT NULL,
  kind              TEXT NOT NULL CHECK (kind IN ('expense','income','transfer_out','transfer_in')),
  wallet_id         TEXT NOT NULL,
  category_id       TEXT,
  amount            BIGINT NOT NULL CHECK (amount BETWEEN 1 AND 99999999999),
  occurred_on       TEXT NOT NULL CHECK (occurred_on BETWEEN '2000-01-01' AND '2099-12-31' AND occurred_on ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  note              TEXT CHECK (note IS NULL OR char_length(note) <= 200),
  transfer_pair_id  TEXT,
  source            TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual','recurring','chat','voice','ocr','notification')),
  recurring_rule_id TEXT,
  recurring_due_on  TEXT CHECK (recurring_due_on IS NULL OR recurring_due_on ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  created_at        TEXT NOT NULL,
  updated_at        TEXT NOT NULL,
  deleted_at        TEXT,
  CHECK ((kind IN ('transfer_out','transfer_in')) = (transfer_pair_id IS NOT NULL)),
  CHECK ((kind IN ('expense','income')) = (category_id IS NOT NULL)),
  CHECK ((source = 'recurring') = (recurring_rule_id IS NOT NULL)),
  CHECK ((recurring_rule_id IS NULL) = (recurring_due_on IS NULL)),
  PRIMARY KEY (user_id, id),
  FOREIGN KEY (user_id, wallet_id) REFERENCES public.wallets (user_id, id),
  FOREIGN KEY (user_id, category_id) REFERENCES public.categories (user_id, id),
  FOREIGN KEY (user_id, recurring_rule_id) REFERENCES public.recurring_rules (user_id, id)
);
CREATE UNIQUE INDEX ux_transactions_user_transfer_pair ON public.transactions (user_id, transfer_pair_id, kind) WHERE transfer_pair_id IS NOT NULL;
CREATE UNIQUE INDEX ux_transactions_user_recurring_occurrence ON public.transactions (user_id, recurring_rule_id, recurring_due_on) WHERE recurring_rule_id IS NOT NULL;
CREATE INDEX ix_transactions_user_updated ON public.transactions (user_id, updated_at);
CREATE INDEX ix_transactions_user_wallet ON public.transactions (user_id, wallet_id);
CREATE INDEX ix_transactions_user_category ON public.transactions (user_id, category_id) WHERE category_id IS NOT NULL;
CREATE INDEX ix_transactions_user_recurring ON public.transactions (user_id, recurring_rule_id) WHERE recurring_rule_id IS NOT NULL;

CREATE TABLE public.transaction_tags (
  user_id        uuid NOT NULL DEFAULT auth.uid(),
  transaction_id TEXT NOT NULL,
  tag_id         TEXT NOT NULL,
  updated_at     TEXT NOT NULL,
  deleted_at     TEXT,
  PRIMARY KEY (user_id, transaction_id, tag_id),
  FOREIGN KEY (user_id, transaction_id) REFERENCES public.transactions (user_id, id) ON DELETE CASCADE,
  FOREIGN KEY (user_id, tag_id) REFERENCES public.tags (user_id, id) ON DELETE CASCADE
);
CREATE INDEX ix_transaction_tags_user_updated ON public.transaction_tags (user_id, updated_at);
CREATE INDEX ix_transaction_tags_user_tag ON public.transaction_tags (user_id, tag_id);

CREATE TABLE public.budgets (
  user_id      uuid NOT NULL DEFAULT auth.uid(),
  id           TEXT NOT NULL,
  category_id  TEXT NOT NULL,
  period       TEXT NOT NULL CHECK (period IN ('week','month')),
  limit_amount BIGINT NOT NULL CHECK (limit_amount BETWEEN 1 AND 99999999999),
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL,
  deleted_at   TEXT,
  PRIMARY KEY (user_id, id),
  UNIQUE (user_id, category_id, period),
  FOREIGN KEY (user_id, category_id) REFERENCES public.categories (user_id, id)
);
CREATE INDEX ix_budgets_user_updated ON public.budgets (user_id, updated_at);
CREATE INDEX ix_budgets_user_category ON public.budgets (user_id, category_id);

CREATE TABLE public.budget_alerts (
  user_id      uuid NOT NULL DEFAULT auth.uid(),
  budget_id    TEXT NOT NULL,
  period_start TEXT NOT NULL CHECK (period_start ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  level        TEXT NOT NULL CHECK (level IN ('warn','over')),
  notified_at  TEXT NOT NULL,
  updated_at   TEXT NOT NULL,
  deleted_at   TEXT,
  PRIMARY KEY (user_id, budget_id, period_start, level),
  FOREIGN KEY (user_id, budget_id) REFERENCES public.budgets (user_id, id) ON DELETE CASCADE
);
CREATE INDEX ix_budget_alerts_user_updated ON public.budget_alerts (user_id, updated_at);

CREATE TABLE public.goals (
  user_id       uuid NOT NULL DEFAULT auth.uid(),
  id            TEXT NOT NULL,
  name          TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 40 AND name = btrim(name)),
  target_amount BIGINT NOT NULL CHECK (target_amount BETWEEN 1 AND 99999999999),
  start_on      TEXT NOT NULL CHECK (start_on ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  deadline_on   TEXT NOT NULL CHECK (deadline_on ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' AND deadline_on > start_on),
  period        TEXT NOT NULL DEFAULT 'month' CHECK (period IN ('week','month')),
  achieved_at   TEXT,
  archived_at   TEXT,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  PRIMARY KEY (user_id, id)
);
CREATE INDEX ix_goals_user_updated ON public.goals (user_id, updated_at);

CREATE TABLE public.goal_contributions (
  user_id        uuid NOT NULL DEFAULT auth.uid(),
  id             TEXT NOT NULL,
  goal_id        TEXT NOT NULL,
  kind           TEXT NOT NULL CHECK (kind IN ('deposit','withdraw')),
  amount         BIGINT NOT NULL CHECK (amount BETWEEN 1 AND 99999999999),
  contributed_on TEXT NOT NULL CHECK (contributed_on ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  note           TEXT CHECK (note IS NULL OR char_length(note) <= 200),
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL,
  deleted_at     TEXT,
  PRIMARY KEY (user_id, id),
  FOREIGN KEY (user_id, goal_id) REFERENCES public.goals (user_id, id) ON DELETE CASCADE
);
CREATE INDEX ix_goal_contributions_user_updated ON public.goal_contributions (user_id, updated_at);
CREATE INDEX ix_goal_contributions_user_goal ON public.goal_contributions (user_id, goal_id);

-- Row-Level Security (RLS) on all 10 tables
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recurring_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transaction_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goal_contributions ENABLE ROW LEVEL SECURITY;

CREATE POLICY wallets_owner_all ON public.wallets
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY categories_owner_all ON public.categories
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY tags_owner_all ON public.tags
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY recurring_rules_owner_all ON public.recurring_rules
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY transactions_owner_all ON public.transactions
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY transaction_tags_owner_all ON public.transaction_tags
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY budgets_owner_all ON public.budgets
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY budget_alerts_owner_all ON public.budget_alerts
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY goals_owner_all ON public.goals
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY goal_contributions_owner_all ON public.goal_contributions
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.wallets,
  public.categories,
  public.tags,
  public.recurring_rules,
  public.transactions,
  public.transaction_tags,
  public.budgets,
  public.budget_alerts,
  public.goals,
  public.goal_contributions
TO authenticated;

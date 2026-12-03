// SAO CHÉP NGUYÊN VĂN từ docs/specs/migrations/0001_init.sql (test migrate.test.ts kiểm hai bản khớp).
// Không sửa tay: migration đã phát hành không được sửa (01-data-model.md §8.4).
export const sql0001 = `-- migrations/0001_init.sql  (user_version: 0 -> 1)
-- Bảng theo thứ tự phụ thuộc khóa ngoại.

CREATE TABLE wallets (
  id              TEXT PRIMARY KEY,
  name            TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 40 AND name = trim(name)),
  name_key        TEXT NOT NULL CHECK (length(name_key) >= 1),
  type            TEXT NOT NULL CHECK (type IN ('cash','bank','e_wallet')),
  initial_balance INTEGER NOT NULL DEFAULT 0 CHECK (initial_balance BETWEEN 0 AND 99999999999),
  color           TEXT NOT NULL DEFAULT '#2E7D32'
                  CHECK (color GLOB '#[0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]'),
  sort_order      INTEGER NOT NULL DEFAULT 0,
  archived_at     TEXT,
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL
);
CREATE UNIQUE INDEX ux_wallets_name_key ON wallets(name_key) WHERE archived_at IS NULL;

CREATE TABLE categories (
  id          TEXT PRIMARY KEY,
  code        TEXT UNIQUE,
  name        TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 30 AND name = trim(name)),
  name_key    TEXT NOT NULL CHECK (length(name_key) >= 1),
  kind        TEXT NOT NULL CHECK (kind IN ('expense','income')),
  icon        TEXT NOT NULL,
  color       TEXT NOT NULL
              CHECK (color GLOB '#[0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]'),
  is_default  INTEGER NOT NULL DEFAULT 0 CHECK (is_default IN (0,1)),
  sort_order  INTEGER NOT NULL DEFAULT 0,
  archived_at TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE UNIQUE INDEX ux_categories_kind_name ON categories(kind, name_key) WHERE archived_at IS NULL;

CREATE TABLE recurring_rules (
  id                 TEXT PRIMARY KEY,
  name               TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 40 AND name = trim(name)),
  kind               TEXT NOT NULL CHECK (kind IN ('expense','income')),
  wallet_id          TEXT NOT NULL REFERENCES wallets(id),
  category_id        TEXT NOT NULL REFERENCES categories(id),
  amount             INTEGER NOT NULL CHECK (amount BETWEEN 1 AND 99999999999),
  note               TEXT CHECK (note IS NULL OR length(note) <= 200),
  frequency          TEXT NOT NULL CHECK (frequency IN ('weekly','monthly','yearly')),
  start_on           TEXT NOT NULL CHECK (date(start_on) IS start_on),
  end_on             TEXT CHECK (end_on IS NULL OR (date(end_on) IS end_on AND end_on >= start_on)),
  mode               TEXT NOT NULL CHECK (mode IN ('auto','remind')),
  remind_days_before INTEGER NOT NULL DEFAULT 1 CHECK (remind_days_before BETWEEN 0 AND 7),
  next_due_on        TEXT NOT NULL CHECK (date(next_due_on) IS next_due_on),
  paused_at          TEXT,
  deleted_at         TEXT,
  created_at         TEXT NOT NULL,
  updated_at         TEXT NOT NULL
);
CREATE INDEX ix_recurring_active ON recurring_rules(next_due_on) WHERE deleted_at IS NULL AND paused_at IS NULL;

CREATE TABLE transactions (
  id                TEXT PRIMARY KEY,
  kind              TEXT NOT NULL CHECK (kind IN ('expense','income','transfer_out','transfer_in')),
  wallet_id         TEXT NOT NULL REFERENCES wallets(id),
  category_id       TEXT REFERENCES categories(id),
  amount            INTEGER NOT NULL CHECK (amount BETWEEN 1 AND 99999999999),
  occurred_on       TEXT NOT NULL
                    CHECK (occurred_on BETWEEN '2000-01-01' AND '2099-12-31' AND date(occurred_on) IS occurred_on),
  note              TEXT CHECK (note IS NULL OR length(note) <= 200),
  transfer_pair_id  TEXT,
  source            TEXT NOT NULL DEFAULT 'manual'
                    CHECK (source IN ('manual','recurring','chat','voice','ocr','notification')),
  recurring_rule_id TEXT REFERENCES recurring_rules(id),
  recurring_due_on  TEXT CHECK (recurring_due_on IS NULL OR date(recurring_due_on) IS recurring_due_on),
  created_at        TEXT NOT NULL CHECK (created_at GLOB '????-??-??T??:??:??.???Z'),
  updated_at        TEXT NOT NULL CHECK (updated_at GLOB '????-??-??T??:??:??.???Z'),
  deleted_at        TEXT CHECK (deleted_at IS NULL OR deleted_at GLOB '????-??-??T??:??:??.???Z'),
  CHECK ((kind IN ('transfer_out','transfer_in')) = (transfer_pair_id IS NOT NULL)),
  CHECK ((kind IN ('expense','income')) = (category_id IS NOT NULL)),
  CHECK ((source = 'recurring') = (recurring_rule_id IS NOT NULL)),
  CHECK ((recurring_rule_id IS NULL) = (recurring_due_on IS NULL))
);
CREATE INDEX ix_tx_date ON transactions(occurred_on DESC, created_at DESC, id DESC) WHERE deleted_at IS NULL;
CREATE INDEX ix_tx_wallet_date ON transactions(wallet_id, occurred_on DESC) WHERE deleted_at IS NULL;
CREATE INDEX ix_tx_category_date ON transactions(category_id, occurred_on DESC)
  WHERE deleted_at IS NULL AND category_id IS NOT NULL;
CREATE UNIQUE INDEX ux_tx_transfer_pair ON transactions(transfer_pair_id, kind) WHERE transfer_pair_id IS NOT NULL;
CREATE UNIQUE INDEX ux_tx_recurring_occurrence ON transactions(recurring_rule_id, recurring_due_on)
  WHERE recurring_rule_id IS NOT NULL;

CREATE TRIGGER trg_tx_no_hard_delete BEFORE DELETE ON transactions
BEGIN
  SELECT RAISE(ABORT, 'HARD_DELETE_FORBIDDEN');
END;

CREATE TRIGGER trg_tx_category_kind_ins BEFORE INSERT ON transactions
WHEN NEW.category_id IS NOT NULL
BEGIN
  SELECT RAISE(ABORT, 'CATEGORY_KIND_MISMATCH')
  WHERE (SELECT kind FROM categories WHERE id = NEW.category_id) <> NEW.kind;
END;

CREATE TRIGGER trg_tx_category_kind_upd BEFORE UPDATE OF kind, category_id ON transactions
WHEN NEW.category_id IS NOT NULL
BEGIN
  SELECT RAISE(ABORT, 'CATEGORY_KIND_MISMATCH')
  WHERE (SELECT kind FROM categories WHERE id = NEW.category_id) <> NEW.kind;
END;

CREATE TABLE tags (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 20 AND name = trim(name)),
  name_key   TEXT NOT NULL UNIQUE CHECK (length(name_key) >= 1),
  created_at TEXT NOT NULL
);

CREATE TABLE transaction_tags (
  transaction_id TEXT NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  tag_id         TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (transaction_id, tag_id)
) WITHOUT ROWID;
CREATE INDEX ix_transaction_tags_tag ON transaction_tags(tag_id);

CREATE TABLE budgets (
  id           TEXT PRIMARY KEY,
  category_id  TEXT NOT NULL REFERENCES categories(id),
  period       TEXT NOT NULL CHECK (period IN ('week','month')),
  limit_amount INTEGER NOT NULL CHECK (limit_amount BETWEEN 1 AND 99999999999),
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL,
  UNIQUE (category_id, period)
);

CREATE TABLE budget_alerts (
  budget_id    TEXT NOT NULL REFERENCES budgets(id) ON DELETE CASCADE,
  period_start TEXT NOT NULL CHECK (date(period_start) IS period_start),
  level        TEXT NOT NULL CHECK (level IN ('warn','over')),
  notified_at  TEXT NOT NULL,
  PRIMARY KEY (budget_id, period_start, level)
) WITHOUT ROWID;

CREATE TABLE goals (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 40 AND name = trim(name)),
  target_amount INTEGER NOT NULL CHECK (target_amount BETWEEN 1 AND 99999999999),
  start_on      TEXT NOT NULL CHECK (date(start_on) IS start_on),
  deadline_on   TEXT NOT NULL CHECK (date(deadline_on) IS deadline_on AND deadline_on > start_on),
  period        TEXT NOT NULL DEFAULT 'month' CHECK (period IN ('week','month')),
  achieved_at   TEXT,
  archived_at   TEXT,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

CREATE TABLE goal_contributions (
  id             TEXT PRIMARY KEY,
  goal_id        TEXT NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  kind           TEXT NOT NULL CHECK (kind IN ('deposit','withdraw')),
  amount         INTEGER NOT NULL CHECK (amount BETWEEN 1 AND 99999999999),
  contributed_on TEXT NOT NULL CHECK (date(contributed_on) IS contributed_on),
  note           TEXT CHECK (note IS NULL OR length(note) <= 200),
  created_at     TEXT NOT NULL
);
CREATE INDEX ix_goal_contributions_goal ON goal_contributions(goal_id, contributed_on);

CREATE TABLE settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL
) WITHOUT ROWID;

-- Dữ liệu khởi tạo: danh mục mặc định (id cố định, code ổn định)
INSERT INTO categories (id, code, name, name_key, kind, icon, color, is_default, sort_order, created_at, updated_at) VALUES
 ('cat_food',          'food',          'Ăn uống',            'ăn uống',            'expense', 'utensils',     '#F57C00', 1,  1, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 ('cat_transport',     'transport',     'Di chuyển',          'di chuyển',          'expense', 'bike',         '#1976D2', 1,  2, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 ('cat_housing',       'housing',       'Nhà ở',              'nhà ở',              'expense', 'home',         '#6D4C41', 1,  3, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 ('cat_utilities',     'utilities',     'Hóa đơn & tiện ích', 'hóa đơn & tiện ích', 'expense', 'receipt',      '#0097A7', 1,  4, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 ('cat_shopping',      'shopping',      'Mua sắm',            'mua sắm',            'expense', 'shopping-bag', '#C2185B', 1,  5, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 ('cat_entertainment', 'entertainment', 'Giải trí',           'giải trí',           'expense', 'gamepad',      '#7B1FA2', 1,  6, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 ('cat_health',        'health',        'Sức khỏe',           'sức khỏe',           'expense', 'heart-pulse',  '#D32F2F', 1,  7, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 ('cat_education',     'education',     'Học tập',            'học tập',            'expense', 'book',         '#303F9F', 1,  8, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 ('cat_gifts',         'gifts',         'Quà tặng & hiếu hỉ', 'quà tặng & hiếu hỉ', 'expense', 'gift',         '#E64A19', 1,  9, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 ('cat_other_expense', 'other_expense', 'Khác',               'khác',               'expense', 'ellipsis',     '#616161', 1, 10, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 ('cat_salary',        'salary',        'Lương',              'lương',              'income',  'wallet',       '#2E7D32', 1,  1, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 ('cat_bonus',         'bonus',         'Thưởng',             'thưởng',             'income',  'award',        '#388E3C', 1,  2, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 ('cat_side_income',   'side_income',   'Làm thêm',           'làm thêm',           'income',  'briefcase',    '#00796B', 1,  3, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 ('cat_allowance',     'allowance',     'Gia đình hỗ trợ',    'gia đình hỗ trợ',    'income',  'users',        '#689F38', 1,  4, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 ('cat_investment',    'investment',    'Lãi & đầu tư',       'lãi & đầu tư',       'income',  'trending-up',  '#0288D1', 1,  5, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 ('cat_other_income',  'other_income',  'Khác',               'khác',               'income',  'ellipsis',     '#616161', 1,  6, strftime('%Y-%m-%dT%H:%M:%fZ','now'), strftime('%Y-%m-%dT%H:%M:%fZ','now'));

PRAGMA user_version = 1;
`;

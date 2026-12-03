# 01-data-model.md — Mô hình dữ liệu SQLite

> Đường dẫn: `docs/specs/01-data-model.md` · Pha 1 · Phạm vi: 7 tính năng cơ bản (F01–F07) + nền tảng.
> DDL ở mục 3 đã được chạy thử trên SQLite 3.53 với 37 phép thử ràng buộc (chặn đúng, cho phép đúng). Khi viết migration, sao chép nguyên khối SQL này.

## 1. Nguyên tắc

| # | Nguyên tắc | Mã |
|---|---|---|
| 1 | Tiền là số nguyên đồng (`INTEGER`), không có số lẻ. Cột `amount` luôn dương; hướng tiền do cột `kind` quyết định. | DEC-04 |
| 2 | Giao dịch không bao giờ bị xóa cứng. Xóa là đặt `deleted_at`. Trigger chặn `DELETE` trên `transactions`. | DEC-07, DEC-08 |
| 3 | Chuyển ví là 2 dòng `transfer_out` + `transfer_in` cùng `transfer_pair_id`. Báo cáo và phân tích chi tiêu chỉ tính `kind = 'expense'`, nên tự bỏ qua cả hai dòng chuyển. | DEC-06 |
| 4 | Số dư ví không lưu thành cột. Luôn tính từ `initial_balance` và các giao dịch chưa xóa. | DEC-09 |
| 5 | Ngày nghiệp vụ là chuỗi `YYYY-MM-DD` (lịch địa phương, múi giờ Asia/Ho_Chi_Minh). Mốc thời gian hệ thống là chuỗi ISO 8601 UTC có mili giây, dạng `YYYY-MM-DDTHH:MM:SS.sssZ`. | DEC-05 |
| 6 | Mọi `id` là `TEXT` do tham số `IdGenerator` tạo (logic không tự sinh id). Danh mục mặc định dùng id cố định. | DEC-19 |
| 7 | Mỗi module sở hữu bảng của mình; module khác chỉ đọc qua `index.ts` của module đó (xem `00-overview.md` mục 5). | DEC-01 |

## 2. Sơ đồ quan hệ

```
wallets 1──* transactions *──1 categories
                  │  │
                  │  └──* transaction_tags *──1 tags
                  └──0..1 recurring_rules (wallet_id, category_id → wallets, categories)

categories 1──* budgets 1──* budget_alerts
goals 1──* goal_contributions
settings (khóa–giá trị, không quan hệ)
```

Quyền sở hữu bảng (theo module; chiều phụ thuộc `transactions → wallets` ở `00-overview.md` mục 5.5):

| Module | Bảng sở hữu |
|---|---|
| wallets | `wallets` |
| transactions | `transactions`, `categories`, `tags`, `transaction_tags` |
| budgets | `budgets`, `budget_alerts` |
| recurring | `recurring_rules` |
| goals | `goals`, `goal_contributions` |
| (dùng chung, qua `SettingsStore` ở `infra`) | `settings` |

Câu SQL của một module chỉ đụng bảng do module đó sở hữu. Các khóa ngoại giữa module khác nhau (ví dụ `transactions.wallet_id → wallets.id`) vẫn được cơ sở dữ liệu kiểm tra.

Không có bảng `users`: dữ liệu cá nhân chỉ có một chủ là người cầm máy (DEC-03). Các module `reports`, `insights`, `capture`, `trips` không có bảng trong đợt này.

## 3. DDL (migration 0001)

Cấu hình kết nối, thực hiện mỗi lần mở cơ sở dữ liệu, trước mọi truy vấn:

```sql
PRAGMA foreign_keys = ON;      -- bắt buộc, SQLite mặc định TẮT cho mỗi kết nối (DEC-20)
PRAGMA journal_mode = WAL;
```

Nội dung migration:

```sql
-- migrations/0001_init.sql  (user_version: 0 -> 1)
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
```

### 3.1 Giải thích ràng buộc quan trọng

| Ràng buộc | Mục đích | Hành vi khi vi phạm |
|---|---|---|
| `CHECK ((kind IN ('transfer_out','transfer_in')) = (transfer_pair_id IS NOT NULL))` | Dòng chuyển ví luôn có mã cặp; dòng thu/chi không bao giờ có | Lỗi `CHECK constraint failed` |
| `CHECK ((kind IN ('expense','income')) = (category_id IS NOT NULL))` | Thu/chi bắt buộc có hạng mục; chuyển ví không có hạng mục | Lỗi `CHECK constraint failed` |
| Trigger `trg_tx_category_kind_*` | Chi chỉ dùng hạng mục loại `expense`; thu chỉ dùng loại `income` | Lỗi `CATEGORY_KIND_MISMATCH` |
| `ux_tx_transfer_pair (transfer_pair_id, kind)` | Mỗi cặp chuyển có đúng 1 dòng out và 1 dòng in | Lỗi `UNIQUE constraint failed` |
| `ux_tx_recurring_occurrence (recurring_rule_id, recurring_due_on)` | Một kỳ của một quy tắc định kỳ chỉ sinh 1 giao dịch (chống trùng khi bù kỳ). Không lọc `deleted_at`, nên kỳ đã bị xóa mềm không tự sinh lại | Lỗi `UNIQUE constraint failed`; logic coi là "đã xử lý" |
| `date(x) IS x` | Bắt ngày không tồn tại (ví dụ `2026-02-30`) và ngày sai dạng (`2026-2-3`). Phải dùng `IS`, không dùng `=`, vì `date()` trả `NULL` khi ngày sai và `CHECK` coi `NULL` là hợp lệ | Lỗi `CHECK constraint failed` |
| Trigger `trg_tx_no_hard_delete` (DEC-24) | Thi hành quy ước "không xóa cứng giao dịch" ngay ở cơ sở dữ liệu | Lỗi `HARD_DELETE_FORBIDDEN` |
| `name_key` + chỉ mục duy nhất một phần (DEC-10) | Không trùng tên ví, hạng mục (cùng loại), thẻ. Không dùng `lower()` của SQLite vì nó chỉ hạ chữ hoa ASCII, không xử lý "Ă", "Đ", "Ô" | Lỗi `UNIQUE constraint failed` |

Giới hạn khác (`amount` tối đa 99.999.999.999đ, độ dài tên, ghi chú ≤ 200 ký tự) nằm trong `CHECK`. Logic phải kiểm tra trước và trả thông báo tiếng Việt, không để người dùng thấy lỗi SQLite (xem mục 6).

### 3.2 Chỉ mục và lý do

| Chỉ mục | Phục vụ |
|---|---|
| `ix_tx_date` | Danh sách giao dịch mới nhất trước, phân trang theo con trỏ (F01), báo cáo theo khoảng ngày (F05) |
| `ix_tx_wallet_date` | Lịch sử và số dư theo ví (F03) |
| `ix_tx_category_date` | Tổng chi theo hạng mục trong kỳ (F04, F05) |
| `ix_recurring_active` | Tìm quy tắc đến hạn khi mở app (F06) |
| `ix_goal_contributions_goal` | Tính tiến độ mục tiêu (F07) |
| `ix_transaction_tags_tag` | Lọc giao dịch theo thẻ (F02) |

Chỉ mục một phần (`WHERE deleted_at IS NULL`) giữ chỉ mục nhỏ và khớp với mọi truy vấn của app, vì mọi truy vấn đều loại giao dịch đã xóa mềm.

## 4. Dữ liệu khởi tạo

### 4.1 Danh mục mặc định (nằm trong migration 0001)

`is_default = 1`. Cột `code` là mã ổn định, không đổi tên theo giao diện (để module `capture` đợt sau ánh xạ). Cột `icon` là khóa tên biểu tượng; thư viện biểu tượng chưa chốt (PRP-04), nên lớp `ui` có bảng ánh xạ khóa sang biểu tượng.

| Loại | code | Tên hiển thị | Màu |
|---|---|---|---|
| expense | food | Ăn uống | #F57C00 |
| expense | transport | Di chuyển | #1976D2 |
| expense | housing | Nhà ở | #6D4C41 |
| expense | utilities | Hóa đơn & tiện ích | #0097A7 |
| expense | shopping | Mua sắm | #C2185B |
| expense | entertainment | Giải trí | #7B1FA2 |
| expense | health | Sức khỏe | #D32F2F |
| expense | education | Học tập | #303F9F |
| expense | gifts | Quà tặng & hiếu hỉ | #E64A19 |
| expense | other_expense | Khác | #616161 |
| income | salary | Lương | #2E7D32 |
| income | bonus | Thưởng | #388E3C |
| income | side_income | Làm thêm | #00796B |
| income | allowance | Gia đình hỗ trợ | #689F38 |
| income | investment | Lãi & đầu tư | #0288D1 |
| income | other_income | Khác | #616161 |

Quy tắc (DEC-25): không cho lưu trữ (`archived_at`) hai hạng mục `other_expense` và `other_income`, vì chúng là hạng mục dự phòng (DEC-25). Quy tắc này nằm ở `logic`, không ở DB.

### 4.2 Không có ví mặc định

Ví đầu tiên do người dùng tạo ở màn hình khởi tạo lần đầu (nền tảng, mô tả ở `10-navigation-and-ui.md`). Gợi ý điền sẵn: tên "Tiền mặt", loại `cash`, số dư đầu 0đ.

### 4.3 Khóa trong `settings` (đọc/ghi qua `SettingsStore`, kiểu chuỗi)

| key | Giá trị | Mặc định khi chưa có dòng | Ý nghĩa |
|---|---|---|---|
| `onboarded` | `'1'` | coi như `'0'` | Đã qua màn hình khởi tạo lần đầu |
| `default_wallet_id` | id ví | ví chưa lưu trữ có `sort_order` nhỏ nhất | Ví chọn sẵn khi ghi giao dịch |
| `budget_alerts_enabled` | `'1'` hoặc `'0'` | `'1'` | Bật/tắt thông báo ngân sách |
| `bill_reminders_enabled` | `'1'` hoặc `'0'` | `'1'` | Bật/tắt nhắc hóa đơn |
| `reminder_hour` | `'0'`–`'23'` | `'9'` | Giờ gửi nhắc (giờ địa phương). Mặc định, người dùng chỉnh trong Cài đặt |
| `last_recurring_run_on` | `YYYY-MM-DD` | không có | Ngày lần chạy bù kỳ gần nhất |

## 5. Kiểu TypeScript

Hai nhóm kiểu: **Row** (khớp cột, `snake_case`, chỉ lớp `data` dùng) và **Domain** (`camelCase`, `logic` và `ui` dùng). Lớp `data` chịu trách nhiệm ánh xạ. Ánh xạ cố định: cột `*_at` thành `IsoTimestamp | null`, cột `is_default` (0/1) thành `boolean`, tên cột `snake_case` thành `camelCase`.

```ts
// src/core/types.ts: kiểu cơ sở (hàm thuần, không phụ thuộc gì)
declare const vndBrand: unique symbol;
declare const isoDateBrand: unique symbol;
declare const isoTimestampBrand: unique symbol;

export type Vnd = number & { readonly [vndBrand]: true };                 // số nguyên đồng
export type IsoDate = string & { readonly [isoDateBrand]: true };         // 'YYYY-MM-DD'
export type IsoTimestamp = string & { readonly [isoTimestampBrand]: true };// 'YYYY-MM-DDTHH:MM:SS.sssZ'
export type Id = string;

/** Tạo Vnd; ném RangeError('VND_NOT_INTEGER') nếu không phải số nguyên an toàn. */
export function vnd(n: number): Vnd;

export const MAX_AMOUNT: Vnd;      // 99_999_999_999
export type WalletType = 'cash' | 'bank' | 'e_wallet';
export type CategoryKind = 'expense' | 'income';
export type TransactionKind = 'expense' | 'income' | 'transfer_out' | 'transfer_in';
export type TransactionSource = 'manual' | 'recurring' | 'chat' | 'voice' | 'ocr' | 'notification';
export type BudgetPeriod = 'week' | 'month';
export type Frequency = 'weekly' | 'monthly' | 'yearly';
export type RecurringMode = 'auto' | 'remind';
export type ContributionKind = 'deposit' | 'withdraw';
export type AlertLevel = 'warn' | 'over';

// Cổng (port) tiêm vào logic
export interface Clock {
  now(): IsoTimestamp;   // UTC, có mili giây
  today(): IsoDate;      // ngày địa phương Asia/Ho_Chi_Minh
}
export interface IdGenerator {
  next(): Id;
}

export type SettingKey =
  | 'onboarded' | 'default_wallet_id' | 'budget_alerts_enabled'
  | 'bill_reminders_enabled' | 'reminder_hour' | 'last_recurring_run_on';
export interface SettingsStore {          // cài đặt thật ở infra; module nhận qua tham số
  get(key: SettingKey): Promise<string | null>;
  set(key: SettingKey, value: string): Promise<void>;
}

export type FieldError = { code: string; message: string };
export type AppError = {
  code: string; message: string; field?: string;
  fields?: Record<string, FieldError>;   // dùng khi code = 'VALIDATION_FAILED'
};
export type Result<T> = { ok: true; value: T } | { ok: false; error: AppError };
```

```ts
// Domain
export interface Wallet {
  id: Id; name: string; type: WalletType; initialBalance: Vnd;
  color: string; sortOrder: number;
  archivedAt: IsoTimestamp | null; createdAt: IsoTimestamp; updatedAt: IsoTimestamp;
}
export interface Category {
  id: Id; code: string | null; name: string; kind: CategoryKind;
  icon: string; color: string; isDefault: boolean; sortOrder: number;
  archivedAt: IsoTimestamp | null; createdAt: IsoTimestamp; updatedAt: IsoTimestamp;
}
export interface Transaction {
  id: Id; kind: TransactionKind; walletId: Id; categoryId: Id | null;
  amount: Vnd; occurredOn: IsoDate; note: string | null;
  transferPairId: Id | null; source: TransactionSource;
  recurringRuleId: Id | null; recurringDueOn: IsoDate | null;
  createdAt: IsoTimestamp; updatedAt: IsoTimestamp; deletedAt: IsoTimestamp | null;
}
export interface Tag { id: Id; name: string; createdAt: IsoTimestamp }
export interface Budget {
  id: Id; categoryId: Id; period: BudgetPeriod; limitAmount: Vnd;
  createdAt: IsoTimestamp; updatedAt: IsoTimestamp;
}
export interface BudgetAlert {
  budgetId: Id; periodStart: IsoDate; level: AlertLevel; notifiedAt: IsoTimestamp;
}
export interface RecurringRule {
  id: Id; name: string; kind: CategoryKind; walletId: Id; categoryId: Id;
  amount: Vnd; note: string | null; frequency: Frequency;
  startOn: IsoDate; endOn: IsoDate | null; mode: RecurringMode;
  remindDaysBefore: number; nextDueOn: IsoDate;
  pausedAt: IsoTimestamp | null; deletedAt: IsoTimestamp | null;
  createdAt: IsoTimestamp; updatedAt: IsoTimestamp;
}
export interface Goal {
  id: Id; name: string; targetAmount: Vnd; startOn: IsoDate; deadlineOn: IsoDate;
  period: BudgetPeriod; achievedAt: IsoTimestamp | null; archivedAt: IsoTimestamp | null;
  createdAt: IsoTimestamp; updatedAt: IsoTimestamp;
}
export interface GoalContribution {
  id: Id; goalId: Id; kind: ContributionKind; amount: Vnd;
  contributedOn: IsoDate; note: string | null; createdAt: IsoTimestamp;
}
```

Row dùng cùng tên trường nhưng `snake_case`, số nguyên là `number`, ngày là `string`. Ví dụ: `TransactionRow { id: string; kind: TransactionKind; wallet_id: string; category_id: string | null; amount: number; occurred_on: string; ... }`. Không dùng `Row` ngoài lớp `data`.

## 6. Mã lỗi từ cơ sở dữ liệu và cách xử lý

Lớp `data` bắt lỗi SQLite và ném lỗi miền (domain error) có mã; `logic` chuyển thành thông báo tiếng Việt. Người dùng không bao giờ thấy chữ `CHECK constraint failed`.

| Thông điệp SQLite | Mã lỗi miền | Thông báo hiển thị |
|---|---|---|
| `HARD_DELETE_FORBIDDEN` | `INTERNAL_ERROR` (lỗi lập trình, không xảy ra với người dùng) | "Đã xảy ra lỗi. Vui lòng thử lại." |
| `CATEGORY_KIND_MISMATCH` | `CATEGORY_KIND_MISMATCH` | "Hạng mục không phù hợp với loại giao dịch." |
| `UNIQUE ... wallets.name_key` | `WALLET_NAME_TAKEN` | "Đã có ví tên này." |
| `UNIQUE ... categories.kind, categories.name_key` | `CATEGORY_NAME_TAKEN` | "Đã có hạng mục tên này." |
| `UNIQUE ... tags.name_key` | `TAG_NAME_TAKEN` | "Thẻ này đã tồn tại." |
| `UNIQUE ... budgets.category_id, budgets.period` | `BUDGET_EXISTS` | "Hạng mục này đã có ngân sách cho kỳ đó." |
| `UNIQUE ... transactions.recurring_rule_id` | `OCCURRENCE_ALREADY_PROCESSED` | (không hiển thị; `logic` bỏ qua kỳ này) |
| `UNIQUE ... transactions.id` (PK) khi lưu lần thứ hai | `DUPLICATE_SUBMIT` | (không hiển thị; coi là đã lưu thành công, xem DEC-21) |
| `FOREIGN KEY constraint failed` | `REFERENCE_NOT_FOUND` | "Dữ liệu liên quan không còn tồn tại." |
| Mọi `CHECK constraint failed` còn lại | `INTERNAL_ERROR` | "Đã xảy ra lỗi. Vui lòng thử lại." (logic phải đã chặn trước; xuất hiện nghĩa là có lỗi lập trình) |

## 7. Truy vấn chuẩn

Các truy vấn dưới đây là nguồn chân lý cho định nghĩa nghiệp vụ. Mọi module (và các tính năng nâng cao sau này) phải dùng đúng bộ lọc này. Đã chạy thử trong SQLite với dữ liệu mẫu.

**Số dư ví** (chỉ ví chưa lưu trữ, DEC-26). Đây là truy vấn **tham chiếu** để kiểm tra chéo trong test. Trong app, `transactions/logic` lấy `initialBalance` từ `@/modules/wallets` và cộng với tổng dòng tiền do `transactions/data` tính (không join sang bảng của module khác):

```sql
SELECT w.id AS wallet_id,
       w.initial_balance + COALESCE(SUM(CASE t.kind
         WHEN 'income'       THEN  t.amount
         WHEN 'transfer_in'  THEN  t.amount
         WHEN 'expense'      THEN -t.amount
         WHEN 'transfer_out' THEN -t.amount END), 0) AS balance
FROM wallets w
LEFT JOIN transactions t ON t.wallet_id = w.id AND t.deleted_at IS NULL
WHERE w.archived_at IS NULL
GROUP BY w.id;
```

**Tổng chi trong khoảng ngày** (khoảng đóng hai đầu; chuyển ví và giao dịch đã xóa tự bị loại):

```sql
SELECT COALESCE(SUM(amount), 0) AS total_expense
FROM transactions
WHERE kind = 'expense' AND deleted_at IS NULL
  AND occurred_on BETWEEN :from AND :to;
```

**Tổng chi theo hạng mục trong khoảng ngày** (cho F04, F05):

```sql
SELECT category_id, SUM(amount) AS total, COUNT(*) AS n
FROM transactions
WHERE kind = 'expense' AND deleted_at IS NULL
  AND occurred_on BETWEEN :from AND :to
GROUP BY category_id
ORDER BY total DESC;
```

**Danh sách giao dịch, phân trang theo con trỏ** (mới nhất trước; không dùng `OFFSET`; con trỏ gồm ba giá trị của dòng cuối trang trước):

```sql
SELECT * FROM transactions
WHERE deleted_at IS NULL
  AND (occurred_on, created_at, id) < (:cur_date, :cur_created, :cur_id)   -- bỏ dòng này ở trang đầu
ORDER BY occurred_on DESC, created_at DESC, id DESC
LIMIT :page_size;
```

**Tương thích với tài liệu tính năng nâng cao.** Các trang tính năng 8 và 9 dùng điều kiện `type = expense AND transfer_pair_id IS NULL`. Ở mô hình này điều kiện đó tương đương `kind = 'expense'` (dòng chuyển ví có `kind` khác, dòng chi luôn có `transfer_pair_id` rỗng nhờ `CHECK`). Không cần thêm điều kiện nào.

## 8. Quy ước migration

1. Phiên bản lược đồ lưu bằng `PRAGMA user_version`. Migration 0001 đặt `user_version = 1`.
2. Mỗi migration là một khối SQL có số thứ tự liên tiếp (`0002_...`, `0003_...`), chạy theo thứ tự khi mở app nếu `user_version` nhỏ hơn số của migration.
3. Mỗi migration chạy trong MỘT giao dịch SQLite; nếu lỗi thì quay lui toàn bộ và app hiện màn hình lỗi "Không thể nâng cấp dữ liệu", không chạy tiếp.
4. Không sửa migration đã phát hành. Thay đổi mới đi vào migration mới.
5. SQLite không sửa được `CHECK`. Muốn đổi `CHECK` phải tạo bảng mới, chép dữ liệu, xóa bảng cũ, đổi tên (kèm tạo lại chỉ mục và trigger).
6. Việc thêm cột nên là cột `NULL` hoặc có `DEFAULT`, để không phải chép bảng.
7. Quy tắc làm rỗng dữ liệu: không có chức năng xóa cứng trong app ở đợt này. Nếu cần đặt lại dữ liệu (ví dụ khi demo), xóa tệp cơ sở dữ liệu và tạo lại từ migration, không dùng `DELETE`.
8. Dữ liệu mẫu cho demo nằm ở `21-seed-and-demo.md`, nạp bằng tập lệnh riêng, không đưa vào migration.

## 9. Quy ước thời gian và ngày

| Chủ đề | Quy ước |
|---|---|
| Múi giờ | Giờ Việt Nam (UTC+7, không đổi giờ mùa hè). "Hôm nay" lấy từ `Clock.today()`, không dùng `new Date()` trực tiếp trong `logic` |
| Ngày nghiệp vụ | Chuỗi `YYYY-MM-DD`; so sánh bằng so sánh chuỗi (đúng vì cùng độ dài, cùng thứ tự) |
| Mốc hệ thống (`created_at`...) | UTC, `YYYY-MM-DDTHH:MM:SS.sssZ` |
| Tính toán ngày | Chỉ dùng các hàm thuần ở `core`; bên trong tách `YYYY-MM-DD` thành số và dùng `Date.UTC(...)`. Cấm `new Date('YYYY-MM-DD')` rồi gọi `getDate()`/`getDay()` (lệch múi giờ) |
| Tuần | Bắt đầu thứ Hai, kết thúc Chủ nhật |
| Tháng/năm | Dương lịch |
| Hiển thị ngày | `dd/MM/yyyy` (ví dụ `26/11/2026`) |
| Hiển thị tiền | Dấu chấm phân cách hàng nghìn, hậu tố `đ`, không số lẻ: `1.234.567đ`. Âm: `-150.000đ` (dấu gạch nối ASCII) |

Hàm ngày tối thiểu ở `core` (chữ ký chốt, thân hàm do Claude Code viết theo ví dụ):

| Hàm | Ví dụ → kết quả |
|---|---|
| `isValidIsoDate(s: string): s is IsoDate` | `'2026-02-30'` → `false`; `'2026-2-3'` → `false`; `'2028-02-29'` → `true` |
| `addDays(d: IsoDate, n: number): IsoDate` | `('2026-11-30', 1)` → `'2026-12-01'`; `('2026-03-01', -1)` → `'2026-02-28'` |
| `addMonthsClamped(d: IsoDate, n: number): IsoDate` (kẹp về ngày cuối tháng) | `('2026-01-31', 1)` → `'2026-02-28'`; `('2028-01-31', 1)` → `'2028-02-29'`; `('2026-11-30', 3)` → `'2027-02-28'` |
| `startOfWeek(d: IsoDate): IsoDate` (thứ Hai) | `'2026-11-26'` (thứ Năm) → `'2026-11-23'`; `'2026-11-29'` (Chủ nhật) → `'2026-11-23'` |
| `startOfMonth(d)`, `endOfMonth(d)` | `'2026-02-14'` → `'2026-02-01'`, `'2026-02-28'` |
| `daysBetween(a: IsoDate, b: IsoDate): number` (b − a) | `('2026-11-23', '2026-11-26')` → `3` |

## 10. Kiểm tra tương thích với các tài liệu khác

| Tài liệu | Điểm lệch | Cách xử lý |
|---|---|---|
| Sơ đồ ERD v4 (PostgreSQL, tên tiếng Việt, 12 bảng) | Dùng `LoaiGD` + `HuongChuyen`, có bảng `NguoiDung`, có bảng cho tính năng nâng cao | Mô hình này thay thế ERD v4 cho dữ liệu trên máy. Ánh xạ: `GiaoDich` → `transactions`; `LoaiGD='transfer'` → `kind IN ('transfer_out','transfer_in')`; `MaCapChuyenVi` → `transfer_pair_id`; `NguoiDung` bỏ (DEC-03); `CanhBaoBatThuong`, `HoaDon`, `ThongBaoNganHang` thuộc đợt đặc tả nâng cao |
| `CLAUDE.md` cũ (Flutter, NestJS, PostgreSQL, ví thẻ tín dụng, vay nợ) | Khác stack và phạm vi | Bộ spec này thắng trong phạm vi F01–F07. Cần cập nhật `CLAUDE.md` (PRP-08) |
| Trang đặc tả tính năng nâng cao | Tên cột tiếng Anh `type`, `transfer_pair_id`, `amount`, `transaction_date` | `type` → `kind`; `transaction_date` → `occurred_on`; còn lại giữ nguyên (xem mục 7) |

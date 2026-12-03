# Bảng Tra cứu API Lõi (`src/core/**` & `src/test-support/**`)

Mọi hàm trong `src/core/` đều là **hàm thuần 100%** (không I/O, không thư viện ngoài, không `new Date()`). Hãy tái sử dụng trực tiếp các hàm dưới đây thay vì viết lại công thức.

---

## 1. Kiểu cơ sở & Hợp đồng kết quả (`src/core/types.ts`)

| Ký hiệu | Định nghĩa / Vai trò |
|---|---|
| `Vnd`, `vnd(n)`, `MAX_AMOUNT` | Số nguyên an toàn biểu diễn **đồng VND** (`vnd(n)` ném `RangeError('VND_NOT_INTEGER')` nếu không nguyên; `MAX_AMOUNT = 99_999_999_999`). |
| `IsoDate`, `IsoTimestamp`, `Id` | Chuỗi ngày `'YYYY-MM-DD'` (UTC+7), chuỗi thời điểm UTC có mili giây, và định danh chuỗi UUID. |
| `WalletType` | `'cash' \| 'bank' \| 'e_wallet'` |
| `CategoryKind` | `'expense' \| 'income'` |
| `TransactionKind` | `'expense' \| 'income' \| 'transfer_out' \| 'transfer_in'` |
| `TransactionSource` | `'manual' \| 'recurring' \| 'chat' \| 'voice' \| 'ocr' \| 'notification'` |
| `BudgetPeriod` / `ReportPeriod` | `'week' \| 'month'` / `'week' \| 'month' \| 'year'` |
| `Frequency` / `RecurringMode` | `'weekly' \| 'monthly' \| 'yearly'` / `'auto' \| 'remind'` |
| `ContributionKind` / `AlertLevel` | `'deposit' \| 'withdraw'` / `'warn' \| 'over'` |
| `DateRange` | `{ from: IsoDate; to: IsoDate }` (tính cả hai đầu mút). |
| `Clock` / `IdGenerator` | `{ now(): IsoTimestamp; today(): IsoDate }` / `{ next(): Id }`. |
| `SettingsStore` / `SettingKey` | `get(key)` & `set(key, value)` cho `'onboarded' \| 'default_wallet_id' \| 'budget_alerts_enabled' \| 'bill_reminders_enabled' \| 'reminder_hour' \| 'last_recurring_run_on'`. |
| `FieldError`, `AppError`, `Result<T>` | `FieldError = { code, message }`; `AppError = { code, message, field?, fields? }`; `Result<T> = { ok: true; value: T } \| { ok: false; error: AppError }`. |

---

## 2. Tiền tệ, Số dư & Tỷ lệ phần trăm (`src/core/money.ts`)

| Hàm | Chữ ký | Hành vi chuẩn |
|---|---|---|
| `parseAmountText` | `(text: string) => number \| null` | Lọc chữ số `\D`; rỗng trả `null`; vượt safe integer trả `Number.MAX_SAFE_INTEGER` để `validateAmount` bắt `AMOUNT_TOO_LARGE`. |
| `validateAmount` | `(n: number \| null) => FieldError \| null` | Báo `AMOUNT_REQUIRED` (`null`), `AMOUNT_NOT_POSITIVE` (`<= 0` hoặc không nguyên), `AMOUNT_TOO_LARGE` (`> MAX_AMOUNT`). |
| `validateInitialBalance` | `(n: number \| null) => 'WALLET_BALANCE_INVALID' \| 'WALLET_BALANCE_TOO_LARGE' \| null` | Cho phép `null` hoặc `0..MAX_AMOUNT` (số dư ban đầu của ví được phép bằng `0`). |
| `formatAmountDigits` | `(n: number) => string` | Ngăn nghìn bằng dấu chấm, không hậu tố (`1.234.567`) — dùng cho giá trị đang gõ ở `MoneyInput`. |
| `formatVnd` | `(n: number) => string` | Hiển thị `1.234.567đ`, `0đ`, `-100.000đ` (dấu trừ ASCII, không khoảng trắng). |
| `formatSignedVnd` | `(kind: TransactionKind, n: number) => string` | `expense` & `transfer_out` mang dấu `-`; `income` & `transfer_in` mang dấu `+` (`-50.000đ`, `+8.000.000đ`). |
| `computeBalance` | `(initialBalance: number, f: { income; expense; transferIn; transferOut }) => number` | `initialBalance + income + transferIn - expense - transferOut`. |
| `computeTotal` | `(items: readonly { balance: number }[]) => number` | Cộng tổng số dư danh sách ví. |
| `percentChange` | `(current: number, previous: number) => number \| null` | Phần trăm tăng/giảm so kỳ trước (làm tròn nửa ra xa 0 bằng số học nguyên); `previous === 0` trả `null`. |
| `percentTenths` | `(part: number, sum: number) => number` | Tỷ trọng theo phần mười phần trăm (ví dụ `61,5%` trả `615`), làm tròn nửa lên bằng số học nguyên. |
| `formatTenths` | `(tenths: number) => string` | Định dạng phần mười sang chuỗi tiếng Việt có dấu phẩy thập phân (`615` ➔ `'61,5%'`). |

---

## 3. Ngày tháng & Kỳ kế toán (`src/core/date.ts`)

| Hàm / Hằng | Chữ ký | Hành vi chuẩn |
|---|---|---|
| `MIN_ENTRY_DATE` | `IsoDate` | `'2000-01-01'` — mốc ngày nhỏ nhất hợp lệ khi nhập giao dịch. |
| `isIsoDate` (`isValidIsoDate`) | `(s: string) => s is IsoDate` | Kiểm tra định dạng `YYYY-MM-DD` và ngày có thật trong lịch Gregorian (kể cả năm nhuận). |
| `validateIsoDateForEntry` | `(date: string, today: IsoDate) => 'DATE_INVALID' \| 'DATE_TOO_OLD' \| 'DATE_IN_FUTURE' \| null` | Kiểm ngày nhập giao dịch/chuyển khoản (`MIN_ENTRY_DATE <= date <= today`). |
| `addDays` | `(d: IsoDate, n: number) => IsoDate` | Cộng/trừ `n` ngày theo lịch Gregorian thuần số học. |
| `addMonthsClamped` | `(d: IsoDate, n: number) => IsoDate` | Cộng/trừ `n` tháng, tự kẹp về ngày cuối tháng nếu tháng đích ngắn hơn (`2026-01-31` + 1 ➔ `2026-02-28`). |
| `startOfWeek` / `endOfWeek` | `(d: IsoDate) => IsoDate` | Đầu tuần (**Thứ Hai**) và cuối tuần (**Chủ nhật**) chứa ngày `d`. |
| `startOfMonth` / `endOfMonth` | `(d: IsoDate) => IsoDate` | Ngày đầu tháng (`01`) và ngày cuối tháng (`28..31`) của `d`. |
| `daysBetween` | `(a: IsoDate, b: IsoDate) => number` | Hiệu số ngày `b - a` (có thể âm nếu `b < a`). |
| `periodRange` | `(period: ReportPeriod \| BudgetPeriod, date: IsoDate) => DateRange` | Khoảng `{ from, to }` của tuần, tháng hoặc năm chứa `date`. |
| `previousRange` | `(period: ReportPeriod, date: IsoDate) => DateRange` | Khoảng `{ from, to }` của trọn kỳ liền trước kỳ chứa `date`. |
| `daysLeftInPeriod` | `(today: IsoDate, periodEnd: IsoDate) => number` | Số ngày còn lại trong kỳ tính cả hôm nay (`daysBetween(today, periodEnd) + 1`). |
| `formatDate` / `formatDayMonth` | `(d: IsoDate) => string` | `'05/11/2026'` / `'05/11'`. |
| `parseDisplayDate` | `(text: string) => IsoDate \| null` | Đổi chuỗi người dùng gõ `'dd/MM/yyyy'` sang `IsoDate` (sai lịch trả `null`). |
| `weekdayLabel` / `monthLabel` / `weekLabel` | `(d) => string` / `(from, to) => string` | `'Thứ Hai'..'Chủ nhật'`, `'Tháng 11/2026'`, `'23/11 – 29/11/2026'`. |

---

## 4. Ngân sách, Mục tiêu, Định kỳ, Văn bản & Lỗi (`budget.ts`, `goal.ts`, `recurrence.ts`, `wallet.ts`, `text.ts`, `errors.ts`)

| File | Hàm & Hằng số xuất công khai | Ghi chú nghiệp vụ quan trọng |
|---|---|---|
| `budget.ts` | `BUDGET_WARN_PERCENT` (`80`), `BUDGET_OVER_PERCENT` (`100`), `budgetPercent(spent, limit)`, `budgetLevel(spent, limit)` | `budgetPercent` dùng `Math.floor((spent * 100) / limit)`. `budgetLevel`: `spent > limit` ➔ `'over'`; `spent * 100 >= limit * 80` ➔ `'warn'` (chạm đúng 100% vẫn là `'warn'`); còn lại `null`. |
| `goal.ts` | `MAX_ACTIVE_GOALS` (`20`), `GOAL_DEADLINE_MAX_DAYS` (`3650`), `periodsLeft(from, deadlineOn, period)`, `requiredPerPeriod(target, saved, periods)`, `goalPercent(saved, target)`, `goalStatus(g, today)` | `goalPercent` kẹp trần `100`. Thứ tự ưu tiên `goalStatus`: `'archived'` ➔ `'achieved'` ➔ `'overdue'` (`today > deadlineOn`) ➔ `'active'`. |
| `recurrence.ts` | `MAX_CATCHUP_PER_RULE` (`60`), `MAX_ACTIVE_RULES` (`50`), `START_MAX_PAST_DAYS` (`366`), `START_MAX_FUTURE_DAYS` (`3650`), `REMINDER_LOOKAHEAD` (`3`), `MAX_SCHEDULED_REMINDERS` (`50`), `MAX_EXTRA_PENDING` (`12`), `occurrenceDate`, `nextOccurrence`, `firstOccurrenceOnOrAfter`, `dueOccurrences`, `reminderBody`, `frequencyLabel` | `occurrenceDate(startOn, frequency, n)` luôn neo từ `startOn` (không cộng dồn từ kỳ trước) để ngày 31 hàng tháng không bị kẹp vĩnh viễn thành 28 sau tháng Hai. |
| `wallet.ts` | `MAX_ACTIVE_WALLETS` (`20`), `WALLET_NAME_MAX` (`40`), `WALLET_TYPES` (`['cash', 'bank', 'e_wallet']`), `DEFAULT_WALLET_COLOR` | Trần 20 ví chỉ chặn khi tạo mới ví đang dùng. |
| `text.ts` | `CATEGORY_NAME_MAX` (`30`), `TAG_NAME_MAX` (`20`), `normalizeDisplayName`, `normalizeNameKey`, `normalizeTagName`, `validateTagName`, `validateCategoryName`, `compareNamesVi` | Độ dài tên đếm theo mảng code point `[...name].length`; thẻ không chứa dấu `,` hoặc `#` ở giữa. |
| `palette.ts` | `ICON_KEYS` (27), `COLOR_PALETTE` (15), `MAX_ACTIVE_CATEGORIES_PER_KIND` (`50`), `MAX_TAGS_PER_TRANSACTION` (`5`), `TAG_SUGGESTION_LIMIT` (`8`), `isValidIconKey`, `normalizeColor` | Dùng chung cho cả tầng `logic` (kiểm màu/icon hợp lệ) và tầng `ui` (`ColorPicker`, `IconGrid`). |
| `errors.ts` | `DomainError(code, cause?)`, `isUniqueViolation(e, 'table.column')` | `data/*Repo.ts` bắt lỗi SQLite UNIQUE và ném `DomainError`; `logic/*Service.ts` bắt `DomainError` và đổi sang `Result<T>`. |

---

## 5. Quy ước Chuỗi Tiếng Việt (`src/core/i18n/vi.ts`) & Công cụ Test (`src/test-support/`)

### 5.1. Quy ước khóa phẳng trong `src/core/i18n/vi.ts`
- **Hàm truy xuất:**
  - `t(key: ViKey): string` — lấy chuỗi tĩnh.
  - `tf(key: ViKey, vars: Record<string, string | number>): string` — nội suy biến dạng `{name}`, `{amount}`, `{n}`, `{date}`.
- **Nhóm tiền tố khóa chuẩn:**
  - `common.*`: nút và thông báo dùng chung (`common.save`, `common.cancel`, `common.delete`, `common.undo`, `common.retry`, `common.loadError`, `common.saveError`, `common.discardTitle`...).
  - `error.<ERROR_CODE>`: khớp 1-1 với `AppError.code` / `FieldError.code` (`error.AMOUNT_REQUIRED`, `error.VALIDATION_FAILED`, `error.WALLET_NAME_TAKEN`, `error.TRANSFER_SAME_WALLET`...) để validator viết gọn `t(\`error.\${code}\` as ViKey)`.
  - `date.*`, `nav.*`, `startup.*`, `wallet.*`, `budget.*`, `recurring.*`: chuỗi theo từng miền tính năng.

### 5.2. Helper kiểm thử trong `src/test-support/` (Chỉ import từ `*.test.ts`)
- **`@/test-support/fakes`**: `FIXED_NOW` (`'2026-11-26T03:00:00.000Z'` = 10:00 ngày `2026-11-26` UTC+7), `fixedClock`, `clockAt(iso)`, `FakeSettings`, `FakeWalletRepo`, `FakeTransactionRepo`, `FakeCategoryRepo`, `FakeTagRepo`, `makeWallet`, `makeTx`, `makeCategory`, `baseWallets`.
- **`@/test-support/sqlite`**: `openMemoryDb()`, `openMigratedMemoryDb()` — mở cơ sở dữ liệu `:memory:` bằng `node:sqlite`, bật `PRAGMA foreign_keys = ON` và chạy toàn bộ `MIGRATIONS` thật của ứng dụng.

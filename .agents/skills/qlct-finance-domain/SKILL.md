---
name: qlct-finance-domain
description: >-
  Quy chuẩn miền nghiệp vụ tài chính cá nhân, số học tiền tệ VND, lịch Gregorian UTC+7, bất biến giao dịch/ngân sách/mục tiêu/định kỳ, xử lý lỗi Result, chuỗi tiếng Việt i18n và viết kiểm thử cho dự án QLCT.
  DÙNG KHI viết hoặc sửa logic tính toán/định dạng tiền tệ (`Vnd`), số dư ví, chuyển khoản `transfer_pair_id`, ngân sách, mục tiêu tiết kiệm, giao dịch định kỳ, xử lý ngày/kỳ kế toán (`IsoDate`), viết validator (`validate*.ts`), xử lý `Result`/`AppError`/`DomainError`, khai báo chuỗi trong `src/core/i18n/vi.ts`, hoặc viết unit/SQLite test (`src/core/**`, `src/modules/*/logic/**`, `src/modules/*/data/**`, `src/test-support/**`).
  KHÔNG DÙNG KHI chỉ chỉnh sửa bố cục màn hình, màu sắc `theme.ts`, spacing hay lắp ghép component React Native (chuyển sang `qlct-ui-layout`); hoặc khi thiết kế cấu trúc thư mục module, đi dây `composition.ts`/`ServicesContext.tsx` và sửa luật biên import giữa các vùng (chuyển sang `qlct-module-architecture`).
---

# QLCT Finance Domain Skill

Skill này bảo vệ độ chính xác số học tuyệt đối (từng đồng VND), tính tất định về thời gian (UTC+7), tính toàn vẹn kế toán không tính trùng chuyển khoản và quy chuẩn kiểm thử của ứng dụng QLCT.

## Tài liệu tham chiếu bắt buộc (Progressive Disclosure)

Trước khi viết bất kỳ hàm tính tiền, cộng trừ ngày, tính phần trăm, validate dữ liệu hoặc thêm chuỗi thông báo lỗi, đọc:

- [`./references/core-apis.md`](./references/core-apis.md) — **Bắt buộc đọc trước khi code ở `core/`, `logic/`, `data/`:** bảng tra cứu đầy đủ chữ ký, hằng số và hành vi của toàn bộ hàm xuất trong `src/core/` (`types.ts`, `money.ts`, `date.ts`, `budget.ts`, `goal.ts`, `recurrence.ts`, `wallet.ts`, `text.ts`, `palette.ts`, `errors.ts`) cùng quy ước khóa phẳng trong `src/core/i18n/vi.ts`.

## 6 Quy tắc Nghiệp vụ & Kỹ thuật Cốt lõi

### 1. Tiền tệ luôn là Số nguyên Đồng Việt Nam (`Vnd` — Không dùng số thực, không chia xu)
- **Đơn vị lưu trữ:** Toàn bộ số tiền trong SQLite, `logic` và `ui` lưu dưới dạng **số nguyên đồng VND** (kiểu thương hiệu `Vnd` trong `src/core/types.ts`, tạo qua `vnd(n)`, trần tối đa `MAX_AMOUNT = 99_999_999_999`, viết số lớn trong code có gạch dưới như `1_500_000`). Dự án **không** dùng minor unit/cents nhân 100.
- **Cấm tự nối chuỗi hay chia số thực rời rạc:**
  - Định dạng hiển thị bắt buộc dùng `formatVnd(n)` (`1.234.567đ`), `formatSignedVnd(kind, n)` (`-50.000đ` / `+8.000.000đ`), `formatAmountDigits(n)` (khi gõ trong ô nhập), `parseAmountText(text)` (đọc chuỗi gõ vào).
  - Tính số dư ví dùng `computeBalance` & `computeTotal`; tính biến động và tỷ trọng báo cáo dùng số học nguyên `percentChange` & `percentTenths` + `formatTenths` (`src/core/money.ts`); tính phần trăm và mức cảnh báo ngân sách dùng `budgetPercent` & `budgetLevel` (`src/core/budget.ts`); tính mục tiêu tiết kiệm dùng `periodsLeft`, `requiredPerPeriod`, `goalPercent`, `goalStatus` (`src/core/goal.ts`).

### 2. Ngày tháng & Chu kỳ tất định (`IsoDate`, UTC+7, Tuần bắt đầu Thứ Hai)
- **Lưu trữ & Hiển thị:** Lưu chuỗi `IsoDate` dạng `'YYYY-MM-DD'` theo múi giờ địa phương `Asia/Ho_Chi_Minh` (UTC+7); hiển thị `dd/MM/yyyy` qua `formatDate(d)`.
- **Cấm `new Date()` và `Date.now()` trong `core/` & `logic/` (Luật `T1`):** Luôn lấy ngày hôm nay từ `clock.today()` và thời điểm UTC từ `clock.now()` được tiêm qua `deps`.
- **Bắt buộc dùng `src/core/date.ts` và `src/core/recurrence.ts`:**
  - Mọi phép cộng ngày/tháng, đầu/cuối tuần (Thứ Hai ➔ Chủ nhật), đầu/cuối tháng và kỳ báo cáo dùng `addDays`, `addMonthsClamped` (tự kẹp ngày cuối tháng như `31/01 + 1 tháng ➔ 28/02`), `startOfWeek`, `endOfWeek`, `startOfMonth`, `endOfMonth`, `daysBetween`, `periodRange`, `previousRange`.
  - Lịch giao dịch định kỳ tính từ mốc gốc `startOn` + chỉ số kỳ `n` qua `occurrenceDate`, `nextOccurrence`, `firstOccurrenceOnOrAfter`, `dueOccurrences` để không bị trôi ngày qua tháng thiếu.

### 3. Bất biến Kế toán: Số dư Ví, Chuyển khoản & Xóa mềm
- **Không lưu cứng số dư ví:** Số dư luôn tính động từ `initial_balance + income + transfer_in - expense - transfer_out`.
- **Chuyển tiền giữa hai ví (`F03`):** Lưu thành **2 dòng giao dịch** (`transfer_out` ở ví nguồn và `transfer_in` ở ví đích) dùng chung `transfer_pair_id`, `category_id = null`. Mọi truy vấn tổng hợp thu/chi báo cáo (`F05`) và chi tiêu ngân sách (`F04`) **bắt buộc loại trừ** `transfer_out` và `transfer_in` để không bao giờ tính trùng hai lần.
- **Xóa mềm & Chèn hàng loạt:** Giao dịch dùng xóa mềm qua cột `deleted_at` (không xóa cứng). Khi ghi hàng loạt giao dịch định kỳ, dùng `INSERT ... ON CONFLICT DO NOTHING` — **cấm dùng `INSERT OR IGNORE`** vì SQLite sẽ nuốt luôn cả lỗi ràng buộc `CHECK`.

### 4. Tập trung Chuỗi Tiếng Việt (`src/core/i18n/vi.ts`) & Chuẩn hóa Văn bản (`src/core/text.ts`)
- **Cấm hardcode chuỗi hiển thị/lỗi mới rải rác:** Khai báo khóa phẳng trong `src/core/i18n/vi.ts` (`'common.*'`, `'error.<CODE>'`, `'<module>.*'`) và đọc qua `t(key)` hoặc `tf(key, vars)`.
- Chuẩn hóa tên ví/hạng mục/thẻ bằng `normalizeDisplayName`, `normalizeNameKey`, `normalizeTagName` (chuẩn Unicode `NFC`) và sắp xếp danh sách tiếng Việt ở tầng `logic` bằng `compareNamesVi(a, b)`.

### 5. Hợp đồng Validate & Xử lý lỗi (`Result<T>` vs `DomainError`)
- **Validator thuần (`logic/validate<Entity>.ts`):** Hàm `validate<Entity>Draft(draft, ctx)` không chạm I/O, kiểm tra toàn bộ trường (tái sử dụng `validateAmount`, `validateIsoDateForEntry`, `validateCategoryName`, `validateTagName`) và trả bản đồ lỗi từng trường `{ [field]: { code, message: t('error.' + code) } }`.
- **Tầng `data/*Repo.ts`:** Chỉ thực thi SQL tham số hóa `?`; khi gặp lỗi ràng buộc DB (`isUniqueViolation(e, 'table.col')` từ `@/core/errors`), ném `new DomainError('ERROR_CODE', e)`.
- **Tầng `logic/*Service.ts`:** Không ném ngoại lệ nghiệp vụ ra ngoài; luôn trả `Result<T>`:
  - Lỗi form nhiều trường: `{ ok: false, error: { code: 'VALIDATION_FAILED', message: t('error.VALIDATION_FAILED'), fields } }`.
  - Lỗi miền đơn lẻ hoặc bắt từ `DomainError`: `{ ok: false, error: { code: e.code, message: t('error.' + e.code as ViKey) } }`.

### 6. Quy chuẩn Viết Kiểm thử (`*.test.ts` & `*.sql.test.ts`)
- **Unit test cho `core/` và `logic/` (`<tên>.test.ts`):** Dùng `node:test` + `node:assert/strict`, tiêm đồng hồ cố định `fixedClock` / `clockAt(...)` và các fake có sẵn trong `@/test-support/fakes` (`FakeSettings`, `FakeWalletRepo`, `FakeTransactionRepo`, `FakeCategoryRepo`, `FakeTagRepo`, `makeWallet`, `makeTx`, `makeCategory`, `baseWallets`).
- **SQLite integration test cho `data/` (`<tên>.sql.test.ts`):** Dùng `openMigratedMemoryDb()` từ `@/test-support/sqlite` (chạy migration thật với `PRAGMA foreign_keys = ON` trên `node:sqlite`).
- Đặt tên test bắt đầu bằng mã đặc tả (`TC-Fxx-nn`) hoặc `<MODULE>-SQL-nn`.

## Ví dụ Thực hành (Good vs. Bad)

```ts
// BAD: Tự dùng new Date() (vi phạm T1), chia float bị lệch làm tròn, ném Error chuỗi cứng tiếng Việt
export function badCheckBudget(spent: number, limit: number) {
  const today = new Date().toISOString().slice(0, 10);
  if (limit <= 0) throw new Error('Hạn mức phải lớn hơn 0');
  const pct = Math.round((spent / limit) * 100);
  return { today, pct, warn: spent / limit >= 0.8 };
}

// GOOD: Tiêm Clock, dùng validateAmount + budgetPercent + budgetLevel số nguyên chuẩn và Result<T> + vi.ts
export function evaluateBudget(spent: Vnd, limit: number | null, clock: Clock): Result<{ today: IsoDate; pct: number; level: AlertLevel | null }> {
  const limitErr = validateAmount(limit);
  if (limitErr) {
    return { ok: false, error: { code: 'VALIDATION_FAILED', message: t('error.VALIDATION_FAILED'), fields: { limitAmount: limitErr } } };
  }
  return {
    ok: true,
    value: {
      today: clock.today(),
      pct: budgetPercent(spent, limit!),
      level: budgetLevel(spent, limit!),
    },
  };
}
```

## Cổng kiểm chứng bắt buộc

Sau khi viết hoặc sửa logic/repo/test, chạy từ thư mục gốc repo (hoặc trong `apps/mobile/`):

```bash
npm run check
```

Toàn bộ `typecheck`, `check:boundaries` và `node:test` phải xanh 100% (`0 failed`, `0 skipped`).

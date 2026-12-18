# Tasks

## 1. Recurring Logic & Composition Hardening (`src/modules/recurring/`, `src/config/`)

- [x] 1.1 Mở rộng `RecurringServiceDeps` trong `specs-pha1-5/src/modules/recurring/types.ts` với `listAllWallets` / `listCategories` tùy chọn và ghép nối trong `specs-pha1-5/src/config/composition.ts`.
- [x] 1.2 Loại bỏ truy vấn N+1 trong `list()` và `processDue()` tại `specs-pha1-5/src/modules/recurring/logic/recurringService.ts`, bảo toàn tự động chạy bù khi `update()` ví/hạng mục hợp lệ, thêm khóa tuần tự theo `ruleId` cho `confirmPaid()`/`skipOccurrence()`, và bổ sung test `F06-EXTRA-08`, `F06-EXTRA-09` trong `recurringService.test.ts`.

## 2. Recurring UI Refactor, i18n & Deep Linking (`src/modules/recurring/ui/`, `app/`)

- [x] 2.1 Tách `RecurringScreens.tsx` thành `types.ts`, `RecurringListScreen.tsx`, `DueOccurrenceSheet.tsx`, `RecurringFormScreen.tsx`, cập nhật `ui/index.ts`, di chuyển toàn bộ chuỗi sang `src/core/i18n/vi.ts` và bỏ toàn bộ mã màu hardcode (`check:ui-tokens` 0 vi phạm).
- [x] 2.2 Xử lý cảnh báo `needsFix` trên SCR-60/SCR-61, giữ ví lưu trữ đang gắn trong `WalletPicker`, gọi `onRemindRule()` + `refreshReminders()` khi tạo/chuyển sang chế độ `remind`, và nối deep-link `ruleId` từ `app/_layout.tsx` và `app/(tabs)/index.tsx` tới `app/recurring/index.tsx` (tự mở SCR-62).

## 3. Cloud Demo CLI Seed (`scripts/seed-cloud-demo.ts`)

- [x] 3.1 Tạo CLI script `specs-pha1-5/scripts/seed-cloud-demo.ts` đọc `DEMO_EMAIL`/`DEMO_PASSWORD` từ biến môi trường (không hardcode credential, không import vào FE) để nạp `docs/specs/seed/seed-demo.sql` lên Supabase qua `createAuthService` + `createSyncService`.

## 4. System Verification Tests (`specs-pha1-5/tests/`)

- [x] 4.1 Tạo `specs-pha1-5/tests/seed-and-perf.test.ts` kiểm tra toàn bộ số liệu `21-seed-and-demo.md` (§3.1, §3.2, §3.3) và benchmark 10.000 giao dịch theo LCG của `gen-perf.py` đối soát từng đồng với SQL `SUM` (`< 2000ms`).
- [x] 4.2 Tạo `specs-pha1-5/tests/system-e2e.test.ts` kiểm tra E2E `AC-F06-18` (auto catch-up → `F04` budget `warn`/`over`), `AC-F06-11` (lưu trữ ví → `rulesNeedFix = 1` → đổi ví tự chạy bù), `AC-F06-14` & `AC-F06-13`, và đồng bộ hai chiều Thiết bị A ↔ Cloud ↔ Thiết bị B trên toàn bộ `F01–F07`.
- [x] 4.3 Tạo `specs-pha1-5/tests/traceability-audit.test.ts` quét 100% độ phủ `TC-F06-01..97`, `TC-GLB-01..53`, `TC-SQL-01..08`, `TC-FLOW-01..06`, đủ 14 mục trong `F01..F07` và 0 mã spec chưa định nghĩa.

## 5. Final Verification

- [x] 5.1 Chạy `npm run check` (`tsc --noEmit`, `check:boundaries`, `check:ui-tokens`, toàn bộ `node:test`) trong `specs-pha1-5/` đạt 100% xanh (0 failed, 0 skipped).

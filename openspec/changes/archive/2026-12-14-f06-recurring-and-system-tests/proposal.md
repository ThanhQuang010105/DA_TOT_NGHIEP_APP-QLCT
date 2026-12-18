# Proposal

## Why

Tính năng F06 (Giao dịch định kỳ và nhắc hóa đơn) cùng bộ kiểm thử tích hợp toàn hệ thống (dữ liệu mẫu `seed-demo.sql`, hiệu năng 10.000 giao dịch `REQ-NFR-05`, đồng bộ đám mây Offline-First `F01–F07`, và kiểm định truy xuất nguồn gốc `TC-*`) cần được hoàn thiện đồng bộ cả ở tầng dịch vụ, giao diện và bộ kiểm thử tự động:

- `recurringService` trước đó phát sinh truy vấn N+1 (`getWallet`/`getCategory` cho từng quy tắc trong `list()` và `processDue()`), thiếu khóa tuần tự theo `ruleId` cho `confirmPaid`/`skipOccurrence` khi bấm nhanh hai lần, và cần hỗ trợ nạp danh mục/ví theo lô qua `listAllWallets` / `listCategories`.
- `RecurringScreens.tsx` còn gộp nhiều màn hình trong một tệp, chứa chuỗi văn bản/màu sắc hardcode, thiếu deep-link `ruleId` từ thông báo và `BillBlock` trên Tổng quan tới `DueOccurrenceSheet` (SCR-62), chưa hiển thị banner cảnh báo `needsFix` hoặc lỗi khi bấm `Đã trả`/`Bỏ qua` ngay trên thẻ danh sách, và chưa tự động cấp quyền/lập lịch nhắc khi tạo mới hoặc chuyển sang chế độ `remind`.
- Bộ `specs-pha1-5/tests/` chưa có các bộ kiểm thử hệ thống tự động đối soát toàn bộ số liệu `21-seed-and-demo.md`, tải 10.000 giao dịch (`gen-perf.py`), luồng E2E liên module `F01–F07` (kể cả đồng bộ giữa Thiết bị A ↔ Cloud ↔ Thiết bị B), và kiểm toán tự động 100% mã `TC-F06-01..97`, `TC-GLB-01..53`, `TC-SQL-01..08`, `TC-FLOW-01..06`.

## What Changes

- Tối ưu `RecurringService` (`types.ts`, `recurringService.ts`, `composition.ts`) để tra cứu ví/hạng mục theo lô, loại bỏ N+1 trong `list()`/`processDue()`, giữ chạy bù khi `update()` sang ví/hạng mục hợp lệ, và tuần tự hóa `confirmPaid()`/`skipOccurrence()` theo `ruleId`.
- Tách `RecurringScreens.tsx` thành từng tệp `PascalCase` chuẩn kiến trúc (`types.ts`, `RecurringListScreen.tsx`, `DueOccurrenceSheet.tsx`, `RecurringFormScreen.tsx`), chuyển toàn bộ chuỗi tiếng Việt sang `src/core/i18n/vi.ts`, chuẩn hóa token màu từ `@/shared/theme`, hiển thị banner `needsFix`/lỗi trực tiếp, giữ ví lưu trữ đang gắn trong `WalletPicker`, gọi `onRemindRule()` + `refreshReminders()` khi bật chế độ nhắc, và nối deep-link `ruleId` từ `app/_layout.tsx` và `app/(tabs)/index.tsx`.
- Bổ sung CLI developer script `scripts/seed-cloud-demo.ts` nạp `seed-demo.sql` lên tài khoản demo Supabase bằng biến môi trường (tách biệt hoàn toàn khỏi FE).
- Bổ sung 3 bộ kiểm thử hệ thống trong `specs-pha1-5/tests/`: `seed-and-perf.test.ts`, `system-e2e.test.ts`, và `traceability-audit.test.ts`.

## Capabilities

### New Capabilities

- `recurring-bills`: Quản lý giao dịch định kỳ (`auto` chạy bù và `remind` nhắc hóa đơn), xử lý `needsFix` khi ví/hạng mục lưu trữ, deep-link thông báo đến hạn tới SCR-62, và tối ưu truy vấn/khóa đồng thời tại `RecurringService`.
- `system-verification`: Kiểm thử xác thực toàn hệ thống gồm đối soát số liệu `seed-demo.sql`, benchmark 10.000 giao dịch (`REQ-NFR-05`), E2E liên module + đồng bộ đám mây `F01–F07`, và kiểm toán tự động độ phủ mã `TC-*` / cấu trúc đặc tả `F01..F07`.

### Modified Capabilities

<!-- Không thay đổi capability hiện có (`category-terminology`, `transaction-manual-entry`, `transaction-edit-delete`). -->

## Impact

- `specs-pha1-5/src/modules/recurring/types.ts`, `logic/recurringService.ts`, `logic/recurringService.test.ts`, `src/config/composition.ts`: Loại bỏ N+1, thêm khóa `withRuleLock` theo `ruleId`, thêm unit test `F06-EXTRA-08`, `F06-EXTRA-09`.
- `specs-pha1-5/src/modules/recurring/ui/*`, `src/core/i18n/vi.ts`, `src/config/ServicesContext.tsx`, `app/recurring/*`, `app/_layout.tsx`, `app/(tabs)/index.tsx`: Tách màn hình `PascalCase`, chuẩn hóa i18n/theme token, xử lý `needsFix`, cấp quyền nhắc, deep-link `ruleId`.
- `specs-pha1-5/scripts/seed-cloud-demo.ts`: CLI script nạp `seed-demo.sql` lên Supabase cho môi trường dev.
- `specs-pha1-5/tests/seed-and-perf.test.ts`, `tests/system-e2e.test.ts`, `tests/traceability-audit.test.ts`: Bộ test cấp hệ thống chạy qua `node --import tsx --test`.

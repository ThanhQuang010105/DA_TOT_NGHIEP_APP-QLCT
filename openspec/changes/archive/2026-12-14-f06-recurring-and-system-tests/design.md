# Design

## Context

Hệ thống tài chính cá nhân chạy Offline-First trên SQLite (`expo-sqlite` trên mobile/web và `node:sqlite` khi chạy test trong Node) kết hợp đồng bộ 2 chiều qua Supabase (`sync.ts`). Module `recurring` (`F06`) phụ thuộc vào `wallets` (`WalletsApi`) và `transactions` (`TransactionsApi`), phát sự kiện thay đổi giao dịch qua `onChanged` để `budgets` (`F04`) đánh giá cảnh báo `warn`/`over`.

Để bảo đảm tính đúng đắn trước khi nghiệm thu toàn bộ 7 tính năng cốt lõi (`F01–F07`), cần kết hợp:
1. Tối ưu `RecurringService` và hoàn thiện UI/deep-link cho `F06`.
2. Đưa bộ kiểm thử toàn hệ thống vào `specs-pha1-5/tests/*.test.ts` sử dụng `openMigratedMemoryDb()` + `composeApp()` + `createSyncService()`.

## Goals / Non-Goals

**Goals:**
- Loại bỏ truy vấn N+1 trong `RecurringService.list()` và `processDue()` bằng bản đồ tra cứu `listAllWallets()` / `listCategories()` có fallback an toàn về `getWallet`/`getCategory`.
- Chống bấm trùng đồng thời trên `confirmPaid()` và `skipOccurrence()` bằng khóa tuần tự theo `ruleId`.
- Tách UI `recurring` theo chuẩn 1 màn hình/1 tệp `PascalCase`, 100% i18n qua `vi.ts`, 0 mã màu hardcode (`check:ui-tokens`), hiển thị đầy đủ cảnh báo `needsFix` và deep-link `ruleId` từ thông báo và `BillBlock` thẳng vào `DueOccurrenceSheet` (SCR-62).
- Kiểm chứng tự động bằng Node test thật trên SQLite đã migrate:
  - 100% số liệu `21-seed-and-demo.md` (§3.1, §3.2, §3.3).
  - Bộ sinh LCG 10.000 giao dịch (`gen-perf.py`, dùng `BigInt` để khớp số học 31-bit với Python) đối soát `SUM` SQL và đo độ trễ `< 2000ms`.
  - E2E liên module (`AC-F06-18`, `AC-F06-11`, `AC-F06-14`, `AC-F06-13`, và đồng bộ A ↔ Cloud ↔ B across `F01–F07`).
  - Kiểm toán 100% mã TC (`TC-F06-01..97`, `TC-GLB-01..53`, `TC-SQL-01..08`, `TC-FLOW-01..06`) và cấu trúc 14 mục của `F01..F07` tương đương `docs/specs/tools/trace.py`.

**Non-Goals:**
- Không thay đổi schema SQLite (`0001_init.ts`, `0002_auth_sync.ts`) hay hành vi của `F01–F05`, `F07`.
- Không nhúng bất kỳ dữ liệu mẫu hay thông tin đăng nhập nào vào mã chạy thật trên FE (`app/`, `src/`).
- Không cài thêm thư viện `npm` kiểm thử ngoài `node:test`, `node:assert/strict` và `tsx`.

## Decisions

1. **Tái sử dụng `openMigratedMemoryDb()` + `composeApp()` trong `tests/*.test.ts`**
   - *Quyết định:* Chạy tất cả kiểm thử seed, hiệu năng và E2E liên module trên SQLite thật trong bộ nhớ (`node:sqlite`) qua `composeApp()` và `createSyncService()`.
   - *Lý do:* Giữ nguyên 100% trigger SQLite (`trg_tx_no_hard_delete`, `trg_tx_category_kind_ins/upd`, `trg_*_dirty_upd`, `sync_tombstones`), chỉ mục duy nhất `ux_tx_recurring_occurrence` và tầng đồng bộ thật mà không vi phạm ranh giới `scripts/boundaries.ts`.

2. **Dùng `BigInt` cho bộ sinh LCG của `gen-perf.py` trong `seed-and-perf.test.ts`**
   - *Quyết định:* Tính `(seed * 1103515245n + 12345n) & 0x7fffffffn` bằng `BigInt` trong TypeScript.
   - *Lý do:* Phép nhân `seed * 1103515245` vượt quá `Number.MAX_SAFE_INTEGER` (`2^53 - 1`), nếu dùng `number` thông thường sẽ mất bit thấp và lệch chuỗi ngày/số tiền so với `docs/specs/seed/gen-perf.py`.

3. **Kiểm toán truy xuất nguồn gốc thuần TypeScript trong `traceability-audit.test.ts`**
   - *Quyết định:* Cài đặt lại bộ quét định nghĩa mã spec của `docs/specs/tools/trace.py` cùng bộ quét `src/**/*.test.ts` + `tests/**/*.test.ts` (đã loại bỏ comment) bằng Node `fs`.
   - *Lý do:* Đảm bảo `npm run check` (chỉ chạy Node/tsx) tự động phát hiện ngay nếu có TC bị bỏ sót hoặc mã spec chưa định nghĩa, ngay cả ở môi trường không gọi Python.

## Risks / Trade-offs

- **Biến động hiệu năng trên máy CI chậm:** Mốc đo `performance.now()` trên SQLite 10.000 dòng có thể dao động theo tải CPU máy chạy. → *Giảm thiểu:* Dùng một transaction duy nhất (`withTransactionAsync` + `prepare`) khi nạp 10.000 dòng và đặt ngưỡng an toàn `< 2000ms` cho từng thao tác đọc/tổng hợp, vừa bắt được thoái hóa $O(N^2)$ vừa tránh test chập chờn.
- **Sai lệch giả lập Supabase Backend trong test E2E:** `FakeSupabaseBackend` trong `system-e2e.test.ts` chỉ mô phỏng bảng bộ nhớ. → *Giảm thiểu:* Mô phỏng đầy đủ `onConflict`, ràng buộc `23505`, `server_updated_at`, `get_server_sync_cursor` và `sync_tombstones` giống `src/infra/sync.test.ts`.

# Design

## Context

Module `transactions` trong `specs-pha1-5/src/modules/transactions/` đã có tầng dữ liệu (`categoryRepo.ts`, `tagRepo.ts`, `transactionRepo.ts`) và tầng nghiệp vụ (`categoryService.ts`, `tagService.ts`, `validateCategory.ts`, `createTransactionService.changeCategory`) cùng bộ kiểm thử `node:test` xanh 100%. Xem `proposal.md` về các khoảng trống nghiệp vụ F02 còn lại ở tầng UI, tương tác 2 chạm (`REQ-F02-05`), bộ chọn dùng chung (`REQ-F02-08`), và đồng bộ `updated_at` của bảng `tags`/`transaction_tags`.

Mọi chỉnh sửa phải tuân thủ nghiêm ngặt luật ranh giới `R1`–`R8` và `T1` (`npm run check:boundaries`), quy chuẩn zero hardcoded color (`npm run check:ui-tokens`), và thuật ngữ thống nhất `"Danh mục"` (`openspec/specs/category-terminology/spec.md`).

## Goals / Non-Goals

**Goals:**
- Cung cấp bảng chọn danh mục dùng chung `CategoryPickerSheet` (`SCR-24`) hỗ trợ cả hai chế độ `pick` và `change`, gắn với long-press trên dòng Chi/Thu của `TransactionListScreen` (`SCR-12`) để đạt đúng luồng đổi danh mục 2 chạm (`REQ-F02-05`, `REQ-F02-08`).
- Tách `CategoryScreens.tsx` thành 3 file màn hình chuẩn 1 file = 1 màn hình `PascalCase` (`CategoryManageScreen.tsx`, `CategoryFormScreen.tsx`, `TagManageScreen.tsx`), tái sử dụng `@/shared/ui` (`Card`, `ListRow`, `IconBadge`, `Banner`, `BottomSheet`, `ConfirmDialog`, `Segmented`, `EmptyState`, `Async`), và đưa toàn bộ chuỗi tiếng Việt vào `src/core/i18n/vi.ts`.
- Sửa các lỗi biên ở `TagInput` (ẩn "Tạo thẻ" khi thẻ đã chọn, màu chữ/bo góc chuẩn theme, đếm `n/5`), `TagManageScreen` (empty state khi tìm không thấy, dialog xóa cho `0` giao dịch, khóa `busy` + `try/catch`), và chip lọc `#tên-thẻ` trên `TransactionListScreen`.
- Bảo toàn đồng bộ Supabase LWW bằng cách ghi `updated_at = clock.now()` khi tạo/đổi tên `tags` và tạo `transaction_tags`.

**Non-Goals:**
- Không đổi cấu trúc schema SQLite hay tạo migration DB mới (cột `updated_at` và trigger `dirty = 1` / `sync_tombstones` của `tags` và `transaction_tags` đã có từ `0002_auth_sync.ts`).
- Không đổi đường dẫn route hiện có (`/settings/categories`, `/settings/category/[id]`, `/settings/tags`, `/transactions`).
- Không cho phép xóa cứng danh mục hay lưu trữ 2 danh mục dự phòng `other_expense`/`other_income`.

## Decisions

### 1. Tách `CategoryPickerSheet` (SCR-24) dùng chung cho cả `pick` và `change`
- **Quyết định:** Tạo `src/modules/transactions/ui/CategoryPickerSheet.tsx` xuất qua `src/modules/transactions/ui/index.ts`. Component nhận `visible`, `mode: 'pick' | 'change'`, `categories`, `selectedId`, `busy?`, `error?`, `onSelect(categoryId)`, `onClose()`. `CategoryPicker.tsx` tái sử dụng trực tiếp `CategoryPickerSheet` với `mode="pick"`; `TransactionListScreen.tsx` mở `CategoryPickerSheet` với `mode="change"` khi long-press dòng `expense`/`income`.
- **Phương án thay thế:** Mở một route modal mới cho SCR-24 hoặc copy nguyên `BottomSheet` vào `TransactionListScreen.tsx`.
- **Lý do chọn:** Tách component giúp không lặp code, không tăng số chạm điều hướng route, giữ nguyên trạng thái cuộn của `FlatList` ở `SCR-12`, và đúng mô tả bottom sheet dùng chung của `SCR-24`.

### 2. Hàm thuần `canQuickChangeCategory` trong `logic/`
- **Quyết định:** Thêm hàm thuần `canQuickChangeCategory(kind: TransactionKind): boolean` (hoặc nhận đối tượng giao dịch) trong `src/modules/transactions/logic/validateCategory.ts` (xuất qua `index.ts`), trả `true` chỉ với `'expense' | 'income'` và `false` với `'transfer_out' | 'transfer_in'`.
- **Lý do chọn:** Khóa quy tắc `AC-F02-11` bằng unit test thuần `node:test` song song với logic UI ở `TransactionListScreen`.

### 3. Cập nhật `updated_at` khi tạo và đổi tên thẻ (LWW Sync Safety)
- **Quyết định:** Mở rộng `TagRepo.rename(id, name, nameKey, updatedAt?: IsoTimestamp)` và `TagServiceDeps` nhận thêm `clock?: Clock` (mặc định truyền `clock` từ `src/config/composition.ts`), đồng thời cập nhật `transactionRepo.attachTags` ghi rõ `updated_at = createdAt` cho cả `tags` và `transaction_tags`.
- **Phương án thay thế:** Giữ nguyên `rename(id, name, nameKey)` không ghi `updated_at`.
- **Lý do chọn:** Migration `0002_auth_sync.ts` đã bật cột `updated_at` trên `tags`/`transaction_tags` và Supabase dùng `trg_sync_lww_guard` so sánh `updated_at`; việc bỏ qua `updated_at` khiến đổi tên thẻ có rủi ro bị từ chối khi đồng bộ đa thiết bị. Tham số tùy chọn ở `TagRepo`/`TagServiceDeps` giúp giữ tương thích tối đa với các fake test hiện tại trong khi mọi luồng thật qua `composition.ts` luôn có `clock`.

### 4. Tách `CategoryScreens.tsx` thành 3 file màn hình riêng + giữ nguyên cổng xuất `ui/index.ts`
- **Quyết định:** Tách thành `CategoryManageScreen.tsx`, `CategoryFormScreen.tsx`, `TagManageScreen.tsx` và xóa `CategoryScreens.tsx`, xuất đầy đủ 3 màn hình cùng `CategoryPickerSheet` qua `src/modules/transactions/ui/index.ts`.
- **Lý do chọn:** Đúng chuẩn 1 màn hình = 1 file `PascalCase` của `qlct-ui-layout` và `AGENTS.md`, giảm kích thước file, dễ bảo trì và không làm vỡ bất kỳ import nào từ `app/settings/*.tsx`.

### 5. Nạp `tags` trong `refData.ts` cho chip lọc `#tên-thẻ`
- **Quyết định:** Bổ sung `tags: TagWithCount[]` vào `RefData` trong `src/modules/transactions/ui/refData.ts` (chạy song song trong `Promise.all` với `ui.tags.list()`). Nhờ đó `TransactionListScreen` hiển thị `#tên-thẻ` ngay khi điều hướng từ `TagManageScreen` hoặc `FilterSheet`.
- **Lý do chọn:** Một truy vấn nhẹ trên bảng `tags` cục bộ, tránh hiển thị nhãn chung chung `"Thẻ"` khi người dùng lọc từ màn hình Quản lý thẻ (`REQ-F02-07`).

## Risks / Trade-offs

- **[Risk]** Tách `CategoryScreens.tsx` và chuyển chuỗi sang `vi.ts` có thể làm thay đổi `testID` hoặc nhãn văn bản mà test hiện có đang kiểm tra. → **Mitigation:** Giữ nguyên toàn bộ `testID` hiện có (`category-add`, `category-kind`, `category-row-*`, `category-name`, `category-save`, `category-archive`, `category-restore`, `tag-search`, `tag-row-*`, `tag-edit-name`, `tag-save`, `tag-delete`, `tag-input-*`) và chạy toàn bộ `npm run check` sau mỗi bước.
- **[Risk]** Ghi `updated_at` trong `tagRepo.rename` phải đảm bảo tương thích với SQLite test `openMigratedMemoryDb()` (đã chạy cả `0001_init` và `0002_auth_sync`). → **Mitigation:** Kiểm chứng bằng SQLite integration test mới trong `categoryTagRepo.sql.test.ts` và `tagService.test.ts`.

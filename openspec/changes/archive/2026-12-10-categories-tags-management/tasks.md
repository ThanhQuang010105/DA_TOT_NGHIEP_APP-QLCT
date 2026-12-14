# Tasks

## 1. Cập nhật tầng dữ liệu, nghiệp vụ & đồng bộ `updated_at` cho Danh mục và Thẻ

- [x] 1.1 Cập nhật `TagRepo.rename` (`types.ts`, `data/tagRepo.ts`), `TagServiceDeps`/`createTagService` (`logic/tagService.ts`), `transactionRepo.attachTags` (`data/transactionRepo.ts`) và `src/config/composition.ts` để ghi `updated_at` khi tạo/đổi tên thẻ và tạo liên kết `transaction_tags`; thêm unit test và SQLite test kiểm chứng `updated_at` trong `tagService.test.ts` và `categoryTagRepo.sql.test.ts` và xác nhận pass qua `npm test`.
- [x] 1.2 Bổ sung hàm thuần `canQuickChangeCategory` trong `src/modules/transactions/logic/validateCategory.ts` (xuất qua `src/modules/transactions/index.ts`), thêm unit test `validateCategory.test.ts` phủ đầy đủ kiểm tra tên/icon/màu danh mục và điều kiện đổi nhanh danh mục (chỉ `expense`/`income`, loại trừ `transfer_out`/`transfer_in`), xác nhận pass qua `npm test`.

## 2. Gom chuỗi i18n tiếng Việt chuẩn "Danh mục" và tách bảng chọn `CategoryPickerSheet` (SCR-24)

- [x] 2.1 Khai báo toàn bộ khóa phẳng `category.*` và `tag.*` trong `specs-pha1-5/src/core/i18n/vi.ts` (đảm bảo thống nhất thuật ngữ "Danh mục", không dùng "Hạng mục") và xác nhận `npm run typecheck` xanh.
- [x] 2.2 Tạo `specs-pha1-5/src/modules/transactions/ui/CategoryPickerSheet.tsx` hỗ trợ hai chế độ `pick` và `change` (tìm kiếm tiếng Việt, lưới danh mục đang dùng, trạng thái rỗng, `Banner` lỗi, khóa `locked={busy}`), tái sử dụng trong `CategoryPicker.tsx` và xuất qua `src/modules/transactions/ui/index.ts`; kiểm tra `npm run check:ui-tokens` và `npm run check:boundaries` 0 vi phạm.

## 3. Đổi danh mục nhanh 2 chạm & lọc giao dịch theo `#tên-thẻ` trên SCR-12

- [x] 3.1 Cập nhật `specs-pha1-5/src/modules/transactions/ui/refData.ts` nạp kèm danh sách `tags` song song và cập nhật `TransactionListScreen.tsx`: gắn `onLongPress` cho dòng giao dịch Chi/Thu mở `CategoryPickerSheet` chế độ `change` gọi `ui.transactions.changeCategory`, phát `notifyDataChanged()` và snackbar `"Đã đổi danh mục"` (không kích hoạt với dòng chuyển ví); hiển thị chip lọc `#tên-thẻ` khi lọc theo `tagId` và đồng bộ trạng thái ngày tùy chọn trong `FilterSheet`; kiểm tra `npm run typecheck` và `npm run check:ui-tokens` xanh.

## 4. Tách và chuẩn hóa UI màn hình Quản lý Danh mục, Biểu mẫu Danh mục, Quản lý Thẻ & Ô nhập Thẻ

- [x] 4.1 Tách `CategoryScreens.tsx` thành 3 file riêng theo chuẩn `qlct-ui-layout`: `CategoryManageScreen.tsx` (SCR-20), `CategoryFormScreen.tsx` (SCR-21 — bổ sung khóa `busy` + `try/catch` cho lưu trữ/khôi phục và tải màu đã dùng theo loại), và `TagManageScreen.tsx` (SCR-22/23 — bổ sung empty state khi tìm không thấy, khóa `busy`/`locked` chống bấm đúp, xóa lỗi khi sửa text, hộp thoại xóa thích ứng với `0` vs `n > 0` giao dịch); xóa `CategoryScreens.tsx`, cập nhật `src/modules/transactions/ui/index.ts`, xác nhận `npm run check:boundaries` và `npm run check:ui-tokens` 0 vi phạm.
- [x] 4.2 Cập nhật `specs-pha1-5/src/modules/transactions/ui/TagInput.tsx` (SCR-25): sửa lỗi hiển thị chip `"Tạo thẻ"` cho thẻ đã chọn trong `props.value`, bổ sung `color: colors.onSurface`, `placeholderTextColor={colors.outline}`, bo góc `sizes.radius`, nút `"Thêm"` theo Emerald UI Kit, đếm `n/5`, tự xóa lỗi cục bộ khi gõ/gỡ thẻ, và dùng khóa `vi.ts`; kiểm tra `npm run check:ui-tokens` xanh.

## 5. Kiểm chứng tích hợp toàn hệ thống cho F02

- [x] 5.1 Chạy `npm run check` trong `specs-pha1-5/` (`typecheck` + `check:boundaries` + `check:ui-tokens` + toàn bộ `node:test`) và xác nhận 100% pass (0 failed, 0 skipped).
- [x] 5.2 Chạy `npx expo export --platform android` trong `specs-pha1-5/` để xác nhận bundle Expo đóng gói sạch không lỗi biên dịch.

## Workflow follow-up

- Review and verify F02 changes on live UI before archiving.
- Archive the `categories-tags-management` change and sync delta specs to `openspec/specs/`.

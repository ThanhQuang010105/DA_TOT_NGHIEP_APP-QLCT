# Tasks

## 1. Core i18n & chuẩn hóa thuật ngữ lỗi

- [x] 1.1 Cập nhật `specs-pha1-5/src/core/i18n/vi.ts`: đổi toàn bộ `"hạng mục"` -> `"danh mục"` trong các chuỗi lỗi và bổ sung khóa chuỗi UI cho màn hình Thêm giao dịch (tab `"Nhập thủ công"` / `"Nhập bằng ảnh"`, thông báo chưa hỗ trợ nhập bằng ảnh, nhãn `"Chi tiêu"` / `"Thu nhập"`, `"Số tiền (*)"`, `"Danh mục (*)"`, `"Khác"`, `"Nguồn tiền (*)"`, `"Ngày giao dịch (*)"`, `"Ghi chú (không bắt buộc)"`, nút `"Thêm giao dịch chi"` / `"Thêm giao dịch thu"`); xác minh không còn chuỗi `"hạng mục"` trong `vi.ts` và `tsc --noEmit` qua.
- [x] 1.2 Cập nhật các khẳng định chuỗi lỗi trong `specs-pha1-5/src/modules/transactions/logic/categoryService.test.ts` và `specs-pha1-5/src/modules/transactions/logic/createTransactionService.test.ts` khớp thông báo `"danh mục"` mới; chạy riêng hai file test qua `node --test` đạt 100% xanh.

## 2. Logic điều kiện kích hoạt nút xác nhận (A1)

- [x] 2.1 Bổ sung hàm thuần `canSubmitTransactionDraft` trong `specs-pha1-5/src/modules/transactions/logic/validateDraft.ts` (và export qua `specs-pha1-5/src/modules/transactions/index.ts`), kiểm tra số tiền nguyên dương hợp lệ (`> 0đ`), có `categoryId`, có `walletId`, và `occurredOn` hợp lệ theo `today`; viết unit test trong `validateDraft.test.ts` phủ đủ trường hợp hợp lệ, số tiền `0`/`null`/âm, thiếu danh mục/nguồn tiền, ngày không hợp lệ, và chạy `node --test` xác minh tất cả đều xanh.

## 3. UI màn hình Thêm giao dịch & Bộ chọn danh mục

- [x] 3.1 Cập nhật `specs-pha1-5/src/modules/transactions/ui/CategoryPicker.tsx`: đổi nút mở danh sách đầy đủ từ `"Xem tất cả"` thành `"Khác"`, đổi toàn bộ nhãn/tiêu đề/placeholder/trạng thái trống sang `"Danh mục"` bằng khóa `t(...)` từ `vi.ts`; xác minh bằng kiểm tra mã nguồn và `tsc --noEmit`.
- [x] 3.2 Cập nhật `specs-pha1-5/src/modules/transactions/ui/TransactionForm.tsx`:
  - Khi tạo mới (`!editing`), thêm thanh chuyển 2 tab `"Nhập thủ công"` (mặc định) và `"Nhập bằng ảnh"` (hiển thị trạng thái chưa hỗ trợ, ẩn nút lưu thủ công); không hiện tab này khi đang sửa (`editing`).
  - Đổi loại giao dịch sang `"Chi tiêu"` / `"Thu nhập"`, đánh dấu `(*)` ở các trường bắt buộc (`Số tiền`, `Danh mục`, `Nguồn tiền`, `Ngày giao dịch`), giữ trường `Ghi chú` tùy chọn (và không có trường tần suất lặp lại).
  - Nút footer hiển thị `"Thêm giao dịch chi"` / `"Thêm giao dịch thu"` khi tạo mới (giữ `"Lưu"` khi sửa), tự động `disabled` khi `busy || !canSubmitTransactionDraft(...)`, giữ nguyên chống bấm lưu 2 lần (`busy` + `newId` idempotent), giữ nguyên dữ liệu form khi lỗi lưu (A3), và gọi `notifyDataChanged()` khi lưu thành công.
  - Xác minh biên dịch TypeScript (`tsc --noEmit`) và kiểm tra ranh giới `npm run check:boundaries` đạt 0 vi phạm.

## 4. Đồng bộ thuật ngữ "Danh mục" trên các màn hình khác

- [x] 4.1 Đổi toàn bộ nhãn hiển thị người dùng `"Hạng mục"` -> `"Danh mục"` trên các màn hình còn lại: `specs-pha1-5/src/modules/transactions/ui/CategoryScreens.tsx`, `specs-pha1-5/src/modules/transactions/ui/TransactionListScreen.tsx`, `specs-pha1-5/src/modules/budgets/ui/BudgetScreens.tsx`, `specs-pha1-5/src/modules/recurring/ui/RecurringScreens.tsx`, `specs-pha1-5/src/modules/reports/ui/ReportScreen.tsx`, `specs-pha1-5/app/(tabs)/more.tsx`, `specs-pha1-5/app/settings/index.tsx`, `specs-pha1-5/app/settings/categories.tsx`, `specs-pha1-5/app/settings/category/[id].tsx`; xác minh bằng `grep -rn -i "hạng mục"` trên `app/` và `src/modules/*/ui/` không còn chuỗi UI nào sót lại.

## 5. Kiểm chứng tích hợp toàn hệ thống

- [x] 5.1 Chạy `npm run check` trong `specs-pha1-5/` (`tsc --noEmit` + `npm run check:boundaries` + toàn bộ `node:test`) và xác minh 100% xanh (0 failed, 0 skipped).
- [x] 5.2 Chạy `npx expo export --platform android` trong `specs-pha1-5/` (do có chỉnh sửa route trong `app/`) và xác minh bundle xuất thành công không lỗi.

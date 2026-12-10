# Proposal

## Why

Trong bảng phân công dự án (`Code CRUD.pdf`, mục 2.3 — F02), thành viên Thanh phụ trách hoàn thiện đầy đủ chức năng **Danh mục và Thẻ** trong module `transactions`. Hiện tại tầng nghiệp vụ cốt lõi đã có sẵn một phần, nhưng ứng dụng còn thiếu luồng đổi danh mục nhanh bằng ít chạm ngay trên danh sách giao dịch (`REQ-F02-05`), bảng chọn danh mục dùng chung chưa tách chế độ `pick`/`change` (`REQ-F02-08`), một số điểm thiếu đồng bộ ở màn hình Quản lý danh mục/Thẻ và ô nhập thẻ (lỗi hiển thị "Tạo thẻ" khi thẻ đã chọn, thiếu trạng thái rỗng khi tìm kiếm thẻ, chip lọc thẻ chỉ ghi "Thẻ" thay vì `#tên-thẻ`, đổi tên/tạo thẻ chưa cập nhật `updated_at` cho đồng bộ LWW, chuỗi UI còn hardcode và 3 màn hình gộp chung một file).

## What Changes

- **Tách và tái sử dụng bảng chọn danh mục đầy đủ (`SCR-24`, `REQ-F02-08`)**: Tạo component dùng chung hỗ trợ hai chế độ `pick` ("Chọn danh mục") và `change` ("Đổi danh mục"), có ô tìm kiếm chuẩn hóa tiếng Việt, trạng thái trống/lỗi/đang xử lý, dùng chung cho biểu mẫu giao dịch, bộ lọc và thao tác đổi nhanh.
- **Đổi danh mục nhanh trong 2 chạm (`REQ-F02-05`)**: Cho phép giữ lâu (long-press) một dòng giao dịch Chi/Thu trên màn hình Danh sách giao dịch (`SCR-12`) để mở bảng chọn chế độ `change` và chạm chọn danh mục mới, tự động cập nhật dữ liệu, làm mới thống kê/ngân sách và báo `"Đã đổi danh mục"`; không kích hoạt trên dòng chuyển ví.
- **Hoàn thiện CRUD & UI Quản lý danh mục (`REQ-F02-01`..`REQ-F02-04`)**: Tách riêng từng màn hình theo quy chuẩn 1 màn hình = 1 file `PascalCase` (`CategoryManageScreen`, `CategoryFormScreen`), bổ sung khóa `busy` và xử lý lỗi cho thao tác lưu trữ/khôi phục, bảo toàn bảo vệ 2 danh mục mặc định `Khác`, và gom toàn bộ chuỗi tiếng Việt vào `src/core/i18n/vi.ts` theo thuật ngữ chuẩn `"Danh mục"`.
- **Hoàn thiện Quản lý thẻ, nhập thẻ và lọc theo thẻ (`REQ-F02-06`, `REQ-F02-07`)**: Tách `TagManageScreen` ra file riêng; bổ sung trạng thái rỗng khi tìm kiếm thẻ, khóa chống bấm đúp khi đổi tên/xóa, hộp thoại xác nhận xóa tối ưu cho cả trường hợp `0` giao dịch và `n > 0` giao dịch; sửa lỗi `TagInput` gợi ý "Tạo thẻ" cho thẻ đã gắn và chuẩn hóa giao diện theo Emerald UI Kit; hiển thị tên `#tên-thẻ` trên chip lọc của màn hình Giao dịch.
- **Đảm bảo tính nhất quán đồng bộ đám mây (LWW)**: Cập nhật `updated_at = clock.now()` khi tạo mới liên kết thẻ (`tags`, `transaction_tags`) và khi đổi tên thẻ (`tags`) để tương thích trigger đồng bộ Supabase.

## Capabilities

### New Capabilities

- `category-management`: Quản lý vòng đời danh mục Chi/Thu (16 danh mục mặc định, thêm, sửa, lưu trữ, khôi phục, kiểm tra trùng tên và giới hạn 50 danh mục đang dùng mỗi loại), bảng chọn danh mục dùng chung có tìm kiếm (`SCR-24`), và đổi danh mục nhanh trong 2 chạm bằng long-press trên giao dịch Chi/Thu.
- `tag-management`: Gắn tối đa 5 thẻ vào giao dịch với gợi ý top 8 và tạo thẻ ngay khi gõ (`SCR-25`), quản lý danh sách thẻ theo thứ tự tiếng Việt kèm số lần sử dụng (`SCR-22`), đổi tên và xóa thẻ có xác nhận (`SCR-23`), đồng thời lọc danh sách giao dịch theo thẻ với chip hiển thị `#tên-thẻ`.

### Modified Capabilities

<!-- Không làm thay đổi hành vi của `category-terminology`, `transaction-manual-entry`, hoặc `transaction-edit-delete`; mọi nhãn mới tuân thủ nghiêm ngặt thuật ngữ "Danh mục". -->

## Impact

- `specs-pha1-5/src/core/i18n/vi.ts`: Thêm các khóa chuỗi phẳng `category.*` và `tag.*` cho toàn bộ màn hình F02.
- `specs-pha1-5/src/modules/transactions/types.ts`, `data/tagRepo.ts`, `data/transactionRepo.ts`, `logic/tagService.ts`, `logic/validateCategory.ts`, `src/config/composition.ts`: Cập nhật `updated_at` cho thao tác tạo/đổi tên thẻ và bổ sung hàm thuần kiểm tra đổi nhanh danh mục.
- `specs-pha1-5/src/modules/transactions/ui/`: Tách `CategoryManageScreen.tsx`, `CategoryFormScreen.tsx`, `TagManageScreen.tsx`, `CategoryPickerSheet.tsx`; cập nhật `CategoryPicker.tsx`, `TagInput.tsx`, `TransactionListScreen.tsx`, `refData.ts`, và `ui/index.ts`.
- Bộ kiểm thử đơn vị và SQLite trong `specs-pha1-5/src/modules/transactions/` (`categoryTagRepo.sql.test.ts`, `tagService.test.ts`, `validateCategory.test.ts`).

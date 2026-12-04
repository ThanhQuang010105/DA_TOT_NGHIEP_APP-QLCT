# Proposal

## Why

Người dùng cần khả năng chỉnh sửa toàn diện giao dịch Chi tiêu/Thu nhập đã ghi (bao gồm cả việc chuyển đổi qua lại giữa Chi tiêu và Thu nhập khi ghi nhầm loại) và xóa giao dịch an toàn có bước xác nhận trước khi xóa mềm. Hiện tại màn hình Sửa giao dịch đang khóa trường loại giao dịch (`Chi tiêu` ↔ `Thu nhập`), nút lưu chỉ ghi nhãn `"Lưu"` thay vì `"Lưu thay đổi"`, và nút `"Xóa"` xóa mềm ngay lập tức mà chưa có hộp thoại xác nhận.

## What Changes

- Cho phép người dùng chuyển loại giao dịch giữa `"Chi tiêu"` và `"Thu nhập"` ngay trên màn hình `"Sửa giao dịch"`, tự động cập nhật danh sách danh mục theo loại mới và khôi phục lại danh mục ban đầu nếu người dùng chuyển về đúng loại gốc trong cùng phiên sửa.
- Cập nhật lớp nghiệp vụ (`UpdateTransactionInput`, `createTransactionService.update`) và lớp dữ liệu (`transactionRepo.update`) để kiểm tra hợp lệ và lưu cả cột `kind` khi sửa giao dịch thu/chi.
- Đổi nhãn nút xác nhận trên màn hình Sửa giao dịch thành `"Lưu thay đổi"` và giữ trạng thái vô hiệu hóa (`disabled`) khi thiếu trường bắt buộc `(*)` hoặc số tiền `<= 0đ`.
- Thêm hộp thoại xác nhận `"Bạn có chắc chắn muốn xóa giao dịch này chứ?"` với hai lựa chọn `"Hủy"` và `"Đồng ý"` khi người dùng bấm `"Xóa"` trước khi thực hiện xóa mềm, hiển thị thông báo hoàn tác trong 5 giây và cập nhật lại số liệu thống kê/biểu đồ.

## Capabilities

### New Capabilities

- `transaction-edit-delete`: Chỉnh sửa (bao gồm chuyển loại Chi tiêu ↔ Thu nhập, giữ nguyên UI không chia tab nhập ảnh) và xóa mềm có xác nhận + hoàn tác 5 giây cho giao dịch thu/chi.

### Modified Capabilities

<!-- Không thay đổi requirement của capability hiện có; `transaction-manual-entry` đã quy định màn hình sửa không hiển thị tab nhập thủ công/nhập ảnh. -->

## Impact

- `specs-pha1-5/src/core/i18n/vi.ts`: Thêm khóa chuỗi UI cho nút `"Lưu thay đổi"` và nội dung hộp thoại xác nhận xóa giao dịch.
- `specs-pha1-5/src/modules/transactions/types.ts`: Cập nhật `UpdateTransactionInput` để nhận `kind: 'expense' | 'income'`.
- `specs-pha1-5/src/modules/transactions/logic/createTransactionService.ts`: Cập nhật `update()` nhận `input.kind` khi validate và truyền xuống repo.
- `specs-pha1-5/src/modules/transactions/data/transactionRepo.ts`: Cập nhật câu lệnh `UPDATE transactions` để ghi cả cột `kind`.
- `specs-pha1-5/src/modules/transactions/ui/TransactionForm.tsx`: Mở khóa `Segmented` chọn loại giao dịch khi `editing`, xử lý chuyển đổi và khôi phục danh mục gốc khi quay lại `kind` ban đầu, đổi nhãn nút lưu, và gắn `ConfirmDialog` trước khi gọi `remove()`.
- Bộ kiểm thử đơn vị & SQLite trong `specs-pha1-5/src/modules/transactions/` (`createTransactionService.test.ts`, `transactionRepo.sql.test.ts`).

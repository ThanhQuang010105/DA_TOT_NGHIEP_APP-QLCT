# Proposal

## Why

Màn hình thêm giao dịch hiện tại (`SCR-10`) chưa khớp hoàn toàn với đặc tả nghiệp vụ nhập tay giao dịch thu/chi: còn thiếu tab chọn phương thức nhập ("Nhập thủ công" / "Nhập bằng ảnh"), nhãn điều khiển và nút xác nhận chưa theo chuẩn đặc tả, nút xác nhận chưa tự vô hiệu hóa khi thiếu trường bắt buộc hoặc số tiền không hợp lệ, và thuật ngữ "Hạng mục" cần được chuẩn hóa thành "Danh mục" đồng bộ trên toàn ứng dụng.

## What Changes

- **Bổ sung tab phương thức nhập trên màn hình Thêm giao dịch (tạo mới)**: Mặc định mở tab **"Nhập thủ công"**; tab **"Nhập bằng ảnh"** hiển thị trạng thái chưa hỗ trợ (placeholder) để sẵn sàng mở rộng OCR sau này. (Khi sửa giao dịch hiện có, không hiển thị thanh chuyển tab nhập.)
- **Chuẩn hóa biểu mẫu nhập tay giao dịch thu/chi**:
  - Loại giao dịch: **"Chi tiêu"** (mặc định khi nhấn `+`) và **"Thu nhập"**.
  - Đánh dấu các trường bắt buộc `(*)` gồm: **Số tiền** (`> 0đ`, định dạng chuẩn VNĐ), **Danh mục** (lưới gợi ý nhanh + nút **"Khác"** mở danh sách đầy đủ), **Ngày giao dịch** (mặc định ngày hiện tại UTC+7), **Nguồn tiền** (bắt buộc; mặc định người dùng đã có ít nhất 1 nguồn tiền).
  - Trường tùy chọn: **Ghi chú** (giữ nguyên phần Thẻ nếu có).
  - Nút xác nhận đổi nhãn động theo loại giao dịch (**"Thêm giao dịch chi"** / **"Thêm giao dịch thu"** khi tạo mới), tự động **vô hiệu hóa (`disabled`)** khi số tiền `<= 0` hoặc chưa chọn đủ trường bắt buộc `(*)` (kịch bản A1) và khi đang lưu để chống tạo trùng khi bấm 2 lần.
  - Giữ nguyên cơ chế lưu cục bộ SQLite offline-first, phát `notifyDataChanged()` cập nhật Tổng quan & Biểu đồ tức thì (< 2 giây), bảo toàn dữ liệu biểu mẫu khi lưu lỗi (kịch bản A3), và đồng bộ Supabase qua HTTPS/TLS + RLS.
- **Loại bỏ lựa chọn "Tần suất lặp lại" khỏi màn hình Thêm giao dịch**: Không gộp thiết lập lịch lặp vào biểu mẫu tạo giao dịch thủ công để tránh nhập nhằng với màn hình quản lý Giao dịch định kỳ riêng biệt.
- **Chuẩn hóa thuật ngữ `"Hạng mục"` -> `"Danh mục"` đồng bộ toàn ứng dụng**: Cập nhật nhãn UI trên các màn hình (Thêm/Sửa giao dịch, Chọn danh mục, Danh sách giao dịch, Quản lý danh mục, Ngân sách, Giao dịch định kỳ, Báo cáo, Cài đặt, Tab Thêm), chuỗi thông báo trong `src/core/i18n/vi.ts` và các khẳng định chuỗi tương ứng trong bộ test.

## Capabilities

### New Capabilities
- `transaction-manual-entry`: Luồng nhập tay và lưu giao dịch Chi tiêu / Thu nhập từ màn hình Tổng quan hoặc Giao dịch, bao gồm chuyển đổi tab nhập liệu (Nhập thủ công / Nhập bằng ảnh chưa hỗ trợ), kiểm tra hợp lệ trường bắt buộc và trạng thái nút xác nhận, chống gửi trùng và cập nhật tức thì thống kê.
- `category-terminology`: Chuẩn hóa thuật ngữ hiển thị và thông báo lỗi dùng nhất quán "Danh mục" thay cho "Hạng mục" trên toàn ứng dụng.

### Modified Capabilities
<!-- Hiện chưa có spec nào trong openspec/specs/ -->

## Impact

- **UI & Routes (`specs-pha1-5/`)**:
  - `src/modules/transactions/ui/TransactionForm.tsx`, `CategoryPicker.tsx`, `CategoryScreens.tsx`, `TransactionListScreen.tsx`
  - `src/modules/budgets/ui/BudgetScreens.tsx`, `src/modules/recurring/ui/RecurringScreens.tsx`, `src/modules/reports/ui/ReportScreen.tsx`
  - `app/(tabs)/more.tsx`, `app/settings/index.tsx`, `app/settings/categories.tsx`, `app/settings/category/[id].tsx`
- **Core i18n**: `src/core/i18n/vi.ts` (thêm khóa UI mới cho biểu mẫu giao dịch và đổi "hạng mục" -> "danh mục" trong các thông báo lỗi).
- **Logic & Validation**: Thêm hàm thuần kiểm tra điều kiện bật nút xác nhận (nếu tách ra để unit test) trong `src/modules/transactions/logic/`. Không thay đổi schema SQLite hay Supabase.
- **Tests**: Cập nhật assertion thông báo lỗi trong `categoryService.test.ts`, `createTransactionService.test.ts` và bổ sung test cho điều kiện kích hoạt nút lưu.

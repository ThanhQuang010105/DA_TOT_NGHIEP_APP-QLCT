# Proposal

## Why

Trong bảng phân công dự án (`Code CRUD.pdf`, mục 2.6 — F05), thành viên Thanh phụ trách hoàn thiện chức năng **Báo cáo theo kỳ** trong module `reports`. Hiện tại dịch vụ tính toán cốt lõi và khung màn hình `ReportScreen` đã được xây dựng, nhưng còn thiếu các tương tác và điều kiện biên theo đặc tả F05: đổi loại kỳ (`Tuần` / `Tháng` / `Năm`) đang đặt lại `anchor` về hôm nay thay vì giữ nguyên `anchor`; bước chuyển kỳ tiến (`›`) ở kỳ tuần có thể sinh `anchor > today` gây lỗi `INVALID_ANCHOR`; biểu đồ cột Thu & Chi chưa bấm được để hiện chú thích nổi `"{khoảng ngày}: Thu {x}, Chi {y}"` và xem giao dịch; màn hình chưa hỗ trợ kéo để làm mới (`RefreshControl`); chú giải biểu đồ tròn chưa báo rõ có thể chạm (chevron/số giao dịch) và trạng thái trống từng loại Chi/Thu chưa phân biệt rõ; đồng thời toàn bộ chuỗi hiển thị trong `ReportScreen.tsx` đang viết cứng thay vì gom vào `src/core/i18n/vi.ts`.

## What Changes

- **Điều hướng kỳ báo cáo an toàn & giữ ngữ cảnh (`REQ-F05-01`)**: Giữ nguyên `anchor` khi người dùng chuyển giữa `Tuần` / `Tháng` / `Năm` (thay vì ép quay về hôm nay), và kẹp `anchor` an toàn trong khoảng `[2000-01-01, today]` khi bấm kỳ trước/kỳ sau để không bao giờ rơi vào lỗi `INVALID_ANCHOR`.
- **Biểu đồ cột tương tác có chú thích nổi & kéo làm mới (`REQ-F05-05`)**: Tách `IncomeExpenseBarChart` cho phép chạm vào từng đoạn cột (ngày/tuần/tháng) để làm nổi bật đoạn đang chọn và hiển thị thẻ chú thích `"{khoảng ngày}: Thu {x}, Chi {y}"` kèm thao tác nhanh `"Xem giao dịch"` mở danh sách giao dịch tương ứng; bổ sung `RefreshControl` kéo để làm mới trên màn hình Báo cáo.
- **Tách và nâng cấp biểu đồ tròn cơ cấu theo danh mục (`REQ-F05-04`, `REQ-F05-06`)**: Tách `DonutChart` vẽ tối đa 8 mảng (7 danh mục lớn nhất + mảng `"Còn lại"` không bấm được), liệt kê đầy đủ chú giải kèm biểu tượng, tên (có nhãn `(đã lưu trữ)` nếu đã lưu trữ), số giao dịch, số tiền thẳng cột `tabular-nums`, tỷ trọng phần trăm và mũi tên điều hướng; hiển thị thông điệp trống riêng biệt khi chỉ có Thu mà không có Chi (hoặc ngược lại).
- **Bảo chứng tuyệt đối số liệu báo cáo khớp danh sách giao dịch (`REQ-F05-02`, `REQ-F05-03`, `REQ-F05-07`)**: Bổ sung bài test SQLite tích hợp đối chiếu trực tiếp kết quả `ReportService.getReport` với tổng số tiền trả về từ `TransactionService.list(filter)` cho mọi bộ lọc drill-down (theo loại kỳ, Chi/Thu, danh mục, bao gồm dữ liệu có chuyển ví và giao dịch đã xóa mềm).
- **Chuẩn hóa kiến trúc & i18n theo `qlct-ui-layout` và `qlct-module-architecture`**: Bổ sung các hàm thuần trình bày/kẹp mốc kỳ trong `src/modules/reports/logic/` có unit test, tách component UI (`DonutChart.tsx`, `IncomeExpenseBarChart.tsx`) và gom toàn bộ chuỗi giao diện `report.*` vào `src/core/i18n/vi.ts`.

## Capabilities

### New Capabilities

- `period-reporting`: Báo cáo tài chính theo kỳ (Tuần, Tháng, Năm) với điều hướng kỳ trước/sau an toàn, 3 thẻ tổng Thu/Chi/Chênh lệch, so sánh kỳ liền trước có mũi tên và màu ngữ nghĩa, biểu đồ tròn cơ cấu theo danh mục (tối đa 7 mảng + "Còn lại") bấm được để mở danh sách giao dịch khớp số liệu, biểu đồ cột Thu/Chi có chạm xem chú thích chi tiết, và kéo để làm mới.

### Modified Capabilities

<!-- Không thay đổi yêu cầu của các capability hiện có; tất cả nhãn tuân thủ thuật ngữ "Danh mục" theo `category-terminology`. -->

## Impact

- `specs-pha1-5/src/core/i18n/vi.ts`: Thêm bộ khóa phẳng `report.*` cho toàn bộ nhãn, câu so sánh, trạng thái trống, chú thích cột và thông báo lỗi của SCR-50.
- `specs-pha1-5/src/modules/reports/logic/`: Thêm hàm thuần chuẩn hóa mốc kỳ, phần tử biểu đồ tròn (`buildDonutParts`) và định dạng nhãn kỳ/cột (`reportPresentation.ts`) kèm unit test (`reports.test.ts` hoặc `reportPresentation.test.ts`), xuất qua `src/modules/reports/index.ts`.
- `specs-pha1-5/src/modules/reports/ui/`: Tạo `DonutChart.tsx` và `IncomeExpenseBarChart.tsx`, refactor `ReportScreen.tsx` dùng hoàn toàn token từ `@/shared/theme` và chuỗi từ `vi.ts`, cập nhật `ui/index.ts`.
- `specs-pha1-5/src/modules/reports/logic/reportConsistency.sql.test.ts` (hoặc test SQLite trong `src/config/composition.test.ts`): Kiểm chứng số trên báo cáo khớp từng đồng với tổng danh sách giao dịch lọc cùng điều kiện (`REQ-F05-07`).

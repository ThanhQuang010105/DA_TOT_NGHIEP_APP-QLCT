# Tasks

## 1. Hàm thuần trình bày, điều hướng an toàn và bộ kiểm thử đơn vị/tích hợp

- [x] 1.1 Tạo `specs-pha1-5/src/modules/reports/logic/reportPresentation.ts` (xuất qua `src/modules/reports/index.ts`) gồm `clampReportAnchor`, `stepReportAnchor`, `buildDonutParts`, `formatPeriodRangeLabel`, `formatBarAxisLabel`, `formatBarTooltipRange`, `buildDrilldownFilter`; viết unit test `reportPresentation.test.ts` kiểm tra kẹp anchor tương lai/quá khứ, gộp >8 danh mục thành mảng `Còn lại` đúng tổng, nhãn Tuần/Tháng/Năm và bộ lọc drill-down; xác nhận pass qua `npm test`.
- [x] 1.2 Bổ sung kiểm thử SQLite tích hợp trong `specs-pha1-5/src/config/composition.test.ts` đối chiếu `app.reports.getReport` (Tuần, Tháng, Năm) với tổng các giao dịch trả về từ `app.transactions.list(filter)` cho Tổng chi, Tổng thu và từng danh mục (bao gồm giao dịch chuyển ví, xóa mềm và danh mục đã lưu trữ), xác nhận khớp từng đồng (`REQ-F05-07`) qua `npm test`.

## 2. Gom chuỗi i18n tiếng Việt cho F05

- [x] 2.1 Thêm bộ khóa phẳng `report.*` vào `specs-pha1-5/src/core/i18n/vi.ts` (kỳ Tuần/Tháng/Năm, nhãn kỳ đang diễn ra `"Kỳ này chưa kết thúc"`, thẻ tổng, câu so sánh kỳ trước, trạng thái trống riêng cho Chi/Thu, chú thích cột, nút xem giao dịch, lỗi tải báo cáo), đảm bảo dùng thuật ngữ `"Danh mục"` và xác nhận `npm run typecheck` xanh.

## 3. Tách biểu đồ tương tác và hoàn thiện màn hình Báo cáo (`SCR-50`)

- [x] 3.1 Tạo `specs-pha1-5/src/modules/reports/ui/DonutChart.tsx` dùng `buildDonutParts` (tối đa 7 mảng bấm được + 1 mảng `"Còn lại"` màu `colors.outline` không bấm được), dòng ghi chú khi có >8 danh mục, và danh sách chú giải đầy đủ kèm `IconBadge`, nhãn `(đã lưu trữ)`, số giao dịch, số tiền `formatVnd` (`tabular`), tỷ trọng `formatTenths` và icon `chevron-right`; kiểm tra `npm run check:ui-tokens` 0 vi phạm.
- [x] 3.2 Tạo `specs-pha1-5/src/modules/reports/ui/IncomeExpenseBarChart.tsx` hỗ trợ chạm chọn từng đoạn cột, làm nổi bật cột đang chọn, hiện thẻ chú thích `"{khoảng ngày}: Thu {x}, Chi {y}"` kèm nút `"Xem giao dịch"` mở danh sách giao dịch lọc đúng đoạn đó; kiểm tra `npm run check:ui-tokens` 0 vi phạm.
- [x] 3.3 Refactor `specs-pha1-5/src/modules/reports/ui/ReportScreen.tsx` (và cập nhật `ui/index.ts`): giữ `anchor` khi đổi loại kỳ, dùng `stepReportAnchor` kẹp an toàn khi bấm `‹`/`›`, đặt lại cột đang chọn khi đổi kỳ/mốc, gắn `RefreshControl` kéo để làm mới, dùng toàn bộ khóa `t('report.*')`/`tf('report.*')` và tái sử dụng `DonutChart` + `IncomeExpenseBarChart`; kiểm tra `npm run check:ui-tokens` và `npm run check:boundaries` 0 vi phạm.

## 4. Kiểm chứng tích hợp toàn hệ thống cho F05

- [x] 4.1 Chạy `npm run check` trong `specs-pha1-5/` (`typecheck` + `check:boundaries` + `check:ui-tokens` + toàn bộ `node:test`) và xác nhận 100% pass (0 failed, 0 skipped).
- [x] 4.2 Chạy `npx expo export --platform android` trong `specs-pha1-5/` để xác nhận bundle Expo đóng gói sạch không lỗi biên dịch.

## Workflow follow-up

- Review and verify F05 changes on live UI before archiving.
- Archive the `period-reports` change and sync delta specs to `openspec/specs/`.

# Design

## Context

Module `reports` (`specs-pha1-5/src/modules/reports/`) không có tầng `data/` mà đọc toàn bộ số liệu tổng hợp thông qua `TransactionsApi` (`sumByKind`, `sumByCategory`, `sumByDay`, `listCategories`), đảm bảo kiến trúc 1 chiều `reports -> transactions -> wallets` (luật `R7`). Hiện tại `reportService.ts`, `buildBars.ts`, `buildSlices.ts` đã vượt qua bộ unit test `TC-F05-25..52`, còn `ReportScreen.tsx` đang gộp cả Donut + Bar Chart vào một file 410 dòng với nhiều chuỗi tiếng Việt hardcode và thiếu tương tác chọn cột, kéo làm mới, giữ `anchor` khi đổi kỳ, và kẹp `anchor` khi tiến kỳ. Xem `proposal.md` về động lực thay đổi và `specs/period-reporting/spec.md` về yêu cầu hành vi.

## Goals / Non-Goals

**Goals:**
- Tách các hàm thuần xử lý mốc kỳ và trình bày dữ liệu báo cáo vào `src/modules/reports/logic/reportPresentation.ts` để kiểm thử tự động được bằng `node:test` (`clampReportAnchor`, `stepReportAnchor`, `buildDonutParts`, `formatPeriodRangeLabel`, `formatBarAxisLabel`, `formatBarTooltipRange`, `buildDrilldownFilter`).
- Tách giao diện biểu đồ khỏi `ReportScreen.tsx` thành các file `PascalCase` riêng (`DonutChart.tsx`, `IncomeExpenseBarChart.tsx`) tuân thủ tuyệt đối `qlct-ui-layout` (0 mã màu hardcode, `tabular-nums`, `IconBadge`, `Card`, `Segmented`, `EmptyState`, `Async`).
- Hỗ trợ đầy đủ tương tác F05 trên `ReportScreen.tsx`: giữ `anchor` khi đổi `Tuần`/`Tháng`/`Năm`, kẹp `anchor` an toàn khi chuyển kỳ trước/sau, kéo xuống làm mới (`RefreshControl`), chạm cột xem chú thích `"{khoảng ngày}: Thu {x}, Chi {y}"` + mở danh sách giao dịch đoạn đó, chạm mảng/chú giải/thẻ tổng để lọc đúng danh sách giao dịch.
- Gom toàn bộ chuỗi tiếng Việt của SCR-50 vào `src/core/i18n/vi.ts` và bổ sung test SQLite tích hợp đối chiếu tổng báo cáo với tổng `transactions.list(filter)` (`REQ-F05-07`).

**Non-Goals:**
- Không thay đổi hợp đồng `ReportService.shiftAnchor` (giữ nguyên hành vi hiện tại đã khóa bởi `TC-F05-48..52`); việc kẹp `anchor` an toàn cho UI thực hiện qua helper riêng `stepReportAnchor`.
- Không thêm thư viện biểu đồ ngoài (tiếp tục dùng `react-native-svg` cho Donut và `View`/`Pressable` cho Bar Chart, đúng ràng buộc `CON-03`).
- Không thay đổi schema SQLite hay cơ chế đồng bộ Supabase.

## Decisions

### 1. Helper thuần `stepReportAnchor` & `clampReportAnchor` trong `reports/logic/reportPresentation.ts`
- **Quyết định:** Giữ nguyên `ReportService.shiftAnchor(period, anchor, delta)` theo đặc tả `TC-F05-48..52`. Bổ sung hàm thuần `clampReportAnchor(anchor, today)` (kẹp vào `[MIN_ENTRY_DATE, today]`) và `stepReportAnchor(shiftAnchor, period, anchor, delta, today)` để `ReportScreen` gọi khi bấm `‹`/`›` hoặc đổi kỳ.
- **Lý do chọn:** Tránh lỗi `INVALID_ANCHOR` khi người dùng ở tuần trước có thứ lớn hơn hôm nay (ví dụ hôm nay Thứ Ba `24/11`, đang xem tuần trước với `anchor = 20/11`, bấm `›` sẽ ra `27/11 > 24/11`) mà không phá vỡ unit test cũ của `shiftAnchor`.

### 2. Giữ `anchor` khi đổi loại kỳ (`Tuần` / `Tháng` / `Năm`)
- **Quyết định:** Khi người dùng đổi `Segmented` kỳ trên `ReportScreen`, giữ nguyên `anchor` hiện tại (đã kẹp trong `[MIN_ENTRY_DATE, today]`) và chỉ xóa trạng thái chọn cột biểu đồ (`selectedBarIndex = null`).
- **Phương án thay thế:** Đặt lại `anchor = ui.today()` mỗi lần đổi kỳ như code cũ.
- **Lý do chọn:** Tuân thủ đúng luồng `F05 §5.2.a` ("Chạm 'Tuần' hoặc 'Năm'; `anchor` giữ nguyên, kỳ tính lại") giúp người dùng so sánh cùng mốc thời gian quá khứ giữa các góc nhìn Tuần/Tháng/Năm.

### 3. Biểu đồ cột tương tác (`IncomeExpenseBarChart.tsx`) và biểu đồ tròn (`DonutChart.tsx`)
- **Quyết định:**
  - Tách `DonutChart.tsx` nhận `slices`, `total`, `kind`, `onSelectCategory(id)`. Dùng `buildDonutParts(slices, 8)` trả tối đa 7 phần tử đầu + phần tử `rest` (`id: null`, màu `colors.outline`, không gắn `onPress`). Khi `slices.length > 8`, hiện thêm dòng chú thích nhỏ giải thích mảng xám là tổng các danh mục còn lại; danh sách chú giải phía dưới vẫn liệt kê đủ mọi danh mục kèm số giao dịch, số tiền `formatVnd` (`tabular-nums`), tỷ trọng `formatTenths` và icon `chevron-right`.
  - Tách `IncomeExpenseBarChart.tsx` nhận `period`, `bars`, `selectedIndex`, `onSelectIndex`, `onOpenBar(bar)`. Mỗi cột bọc trong `Pressable` có nền nổi nhẹ (`colors.surfaceContainerLow` + viền `colors.primary`) khi được chọn; phía trên/dưới biểu đồ hiển thị hộp chú thích nổi (nền `colors.surfaceContainerLow`, viền `colors.surfaceContainerHigh`) với định dạng `"{khoảng ngày}: Thu {x}, Chi {y}"` và nút `"Xem giao dịch"` (ẩn hoặc vẫn bấm được để kiểm tra kỳ trống).
- **Lý do chọn:** Tách 2 component giúp `ReportScreen.tsx` gọn, dễ đọc, tái sử dụng được, và giữ 100% token từ `@/shared/theme` (pass `check:ui-tokens`).

### 4. Kiểm chứng khớp số liệu Báo cáo ↔ Danh sách giao dịch (`REQ-F05-07`)
- **Quyết định:** Bổ sung bài test SQLite tích hợp trong `src/config/composition.test.ts` (nơi đã có `composeApp` trên SQLite thật) với dữ liệu gồm cả thu, chi, nhiều danh mục (có danh mục lưu trữ), chuyển ví và giao dịch đã xóa mềm; đối chiếu tổng `amount` đọc qua `app.transactions.list(filter)` (tất cả các trang) khớp chính xác từng đồng với `report.totals.expense`, `report.totals.income`, và từng `slice.total` trên cả 3 kỳ Tuần, Tháng, Năm.
- **Lý do chọn:** `reports` không có tầng `data` riêng và không được import trực tiếp `infra` theo luật `R4`; kiểm chứng qua `composition.test.ts` kiểm tra trọn vẹn dây nối thật `ReportService -> TransactionsApi -> TransactionRepo` vs `TransactionService.list -> TransactionRepo`.

## Risks / Trade-offs

- **[Risk]** Trên kỳ Năm có 12 cặp cột, vùng chạm ngang của từng cột trên màn hình nhỏ có thể hẹp nếu đặt khoảng cách quá lớn. → **Mitigation:** Cho mỗi nhóm cột chiếm `flex: 1` với `minHeight` toàn bộ chiều cao cột + nhãn trục, để người dùng chạm thoải mái vào cả cột lẫn nhãn `T1..T12`.
- **[Risk]** `ScrollView` có `RefreshControl` cần tránh hiển thị spinner kéo mãi khi `reload` chạy nhanh hoặc bị lỗi. → **Mitigation:** Dùng state `refreshing` cục bộ, gọi `await ui.reports.getReport(...)` hoặc hàm reload trả Promise trong `try/finally` để luôn tắt `refreshing = false`.

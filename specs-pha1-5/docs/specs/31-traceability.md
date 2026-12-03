# 31 – Ma trận truy vết

> Tài liệu này dành cho giảng viên, nhóm và Claude Code. Nó nối **nỗi đau của người dùng → tính năng → yêu cầu (REQ) → màn hình (SCR) → tiêu chí chấp nhận (AC) → nhóm kiểm thử (TC)**.
> Ma trận được dựng bằng script từ các file `features/F0x-*.md`; kiểm tra bao phủ bằng `tools/trace.py` (xem §5).
> **Số liệu khảo sát để trống có chủ ý (PRP-09):** hai tài liệu của nhóm ghi số khác nhau cho cùng câu hỏi khảo sát. Tài liệu này không điền số nào. Khi nhóm chọn một bộ số, chỉ điền vào cột "Số liệu khảo sát" ở §1.

---

## 1. Từ nỗi đau đến tính năng

| Tính năng | Nỗi đau (định tính, từ khảo sát đối thủ của nhóm) | Module | Màn hình | REQ | AC | TC | Số liệu khảo sát (PRP-09) |
|---|---|---|---|---|---|---|---|
| F01 Ghi thu/chi thủ công | nhập tay tốn công; thao tác nhiều bước; dữ liệu bị mất hoặc trùng. | transactions | SCR-10, SCR-11, SCR-12, SCR-13 | 7 | 18 | 82 | _(để trống)_ |
| F02 Danh mục (hạng mục) và thẻ | phân loại sai khó sửa; danh mục cố định không hợp thói quen. | transactions | SCR-20..25 | 8 | 18 | 58 | _(để trống)_ |
| F03 Nhiều ví, số dư, chuyển tiền | tiền nằm ở nhiều nơi nhưng app chỉ có một "ví"; chuyển tiền giữa các nơi bị ghi thành một khoản chi và một khoản thu làm báo cáo sai. | wallets, transactions | SCR-30..34 | 9 | 21 | 92 | _(để trống)_ |
| F04 Ngân sách và cảnh báo | chi vượt mà không biết cho tới cuối tháng; cảnh báo ở app đối thủ báo lặp hoặc báo muộn. | budgets | SCR-40, SCR-41 | 6 | 18 | 61 | _(để trống)_ |
| F05 Báo cáo theo kỳ | báo cáo ở app đối thủ chậm, số không khớp với danh sách giao dịch, khó biết khoản nào làm tăng chi tiêu. | reports | SCR-50 | 7 | 17 | 52 | _(để trống)_ |
| F06 Giao dịch định kỳ và nhắc hóa đơn | quên đóng hóa đơn, quên ghi khoản lặp lại nên báo cáo thiếu. | recurring | SCR-60, SCR-61, SCR-62 | 6 | 19 | 97 | _(để trống)_ |
| F07 Mục tiêu tiết kiệm | đặt mục tiêu mà không biết mỗi tháng phải để dành bao nhiêu; app đối thủ chỉ có thanh tiến độ, không chia nhỏ theo kỳ. | goals | SCR-70..73 | 7 | 16 | 84 | _(để trống)_ |

Các yêu cầu phi chức năng chung (`REQ-NFR-01..09`, `00-overview.md`) được truy vết ở §3.

## 2. REQ → màn hình → AC → nhóm test, từng tính năng

Cột "AC" liệt kê các AC kiểm yêu cầu đó. Cột "Test" là mục §12 của file tính năng chứa TC của logic tương ứng. Một AC có thể xuất hiện ở nhiều REQ.

### F01 Ghi thu/chi thủ công

| REQ | Yêu cầu | Màn hình | AC | Test (§12) |
|---|---|---|---|---|
| REQ-F01-01 | Ghi một giao dịch chi hoặc thu với số tiền, hạng mục, ví, ngày, ghi chú, thẻ | SCR-10 | AC-F01-01, AC-F01-03, AC-F01-04, AC-F01-05, AC-F01-06, AC-F01-08, AC-F01-16, AC-F01-18 | 12.1, 12.2, 12.3, 12.5 |
| REQ-F01-02 | Trường hợp thường gặp đạt 2 chạm; trường hợp phải đổi hạng mục và ví đạt 4 chạm (không tính gõ số tiền) (REQ-NFR-01) | SCR-10 | AC-F01-01, AC-F01-02 | 12.4 |
| REQ-F01-03 | Sửa mọi trường của giao dịch chi/thu, trừ loại (chi/thu) | SCR-11 | AC-F01-09, AC-F01-10, AC-F01-16 | 12.3, 12.5 |
| REQ-F01-04 | Xóa mềm giao dịch, hoàn tác trong 5 giây | SCR-11, SCR-12 | AC-F01-11, AC-F01-12 | 12.5 |
| REQ-F01-05 | Danh sách giao dịch mới nhất trước, nhóm theo ngày, phân trang, có bộ lọc | SCR-12, SCR-13 | AC-F01-13, AC-F01-14, AC-F01-15 | 12.6 |
| REQ-F01-06 | Bấm lưu hai lần liên tiếp chỉ tạo một giao dịch (REQ-NFR-03) | SCR-10 | AC-F01-07 | 12.5 |
| REQ-F01-07 | Mỗi thay đổi giao dịch phát sự kiện `onChanged` để F04 (ngân sách) cập nhật | (không có màn hình) | – | 12.5; AC liên quan: AC-F04-06, AC-F04-10 |
| (phi chức năng) | Chạy ngoại tuyến | mọi màn hình | AC-F01-17 | REQ-NFR-02 |

### F02 Danh mục (hạng mục) và thẻ

| REQ | Yêu cầu | Màn hình | AC | Test (§12) |
|---|---|---|---|---|
| REQ-F02-01 | Có sẵn 16 hạng mục mặc định (10 chi, 6 thu) ngay lần đầu mở app | SCR-20, SCR-24 | AC-F02-01 | 12.3 |
| REQ-F02-02 | Thêm hạng mục riêng; sửa tên, biểu tượng, màu | SCR-20, SCR-21 | AC-F02-02, AC-F02-05, AC-F02-06 | 12.1, 12.2, 12.3 |
| REQ-F02-03 | Lưu trữ và khôi phục hạng mục | SCR-20, SCR-21 | AC-F02-07, AC-F02-08, AC-F02-09 | 12.3 |
| REQ-F02-04 | Kiểm tra trùng tên khi thêm, sửa và khôi phục | SCR-21 | AC-F02-03, AC-F02-04 | 12.1, 12.3 |
| REQ-F02-05 | Đổi hạng mục của một giao dịch đã ghi (sửa phân loại sai) bằng ít chạm | SCR-12, SCR-24 | AC-F02-10, AC-F02-11 | 12.5 |
| REQ-F02-06 | Gắn tối đa 5 thẻ vào giao dịch thu/chi; tạo thẻ mới ngay khi gõ | SCR-10 | AC-F02-12, AC-F02-13, AC-F02-16 | 12.4 |
| REQ-F02-07 | Xem, đổi tên, xóa thẻ; lọc giao dịch theo thẻ (bộ lọc ở F01) | SCR-22, SCR-23, SCR-12 | AC-F02-14, AC-F02-15, AC-F02-17 | 12.4 |
| REQ-F02-08 | Bảng chọn hạng mục đầy đủ dùng lại ở nhiều chỗ | SCR-24 | AC-F02-10 | 12.5 |
| (phi chức năng) | Chạy ngoại tuyến | mọi màn hình | AC-F02-18 | REQ-NFR-02 |

### F03 Nhiều ví, số dư, chuyển tiền

| REQ | Yêu cầu | Màn hình | AC | Test (§12) |
|---|---|---|---|---|
| REQ-F03-01 | Thêm ví: tên, loại (tiền mặt, ngân hàng, ví điện tử), số dư ban đầu, màu | SCR-32 | AC-F03-01, AC-F03-02, AC-F03-03 | 12.1, 12.2, 12.4 |
| REQ-F03-02 | Sửa ví, kể cả số dư ban đầu (DEC-39) | SCR-32 | AC-F03-04 | 12.1, 12.4 |
| REQ-F03-03 | Lưu trữ và khôi phục ví; luôn còn ít nhất một ví đang dùng (DEC-40) | SCR-30, SCR-32 | AC-F03-05, AC-F03-06, AC-F03-07, AC-F03-08 | 12.4 |
| REQ-F03-04 | Chọn ví mặc định cho giao dịch mới | SCR-30, SCR-32 | AC-F03-09 | 12.4 |
| REQ-F03-05 | Xem số dư từng ví và tổng số dư (chỉ ví đang dùng) | SCR-30 | AC-F03-10, AC-F03-20 | 12.1, 12.7 |
| REQ-F03-06 | Chuyển tiền giữa hai ví; tổng số dư không đổi; không vào báo cáo thu/chi | SCR-33 | AC-F03-11, AC-F03-12, AC-F03-13, AC-F03-18, AC-F03-19 | 12.3, 12.5 |
| REQ-F03-07 | Sửa, xóa (có hoàn tác) một lần chuyển ví | SCR-34 | AC-F03-15, AC-F03-16 | 12.5 |
| REQ-F03-08 | Cảnh báo (không chặn) khi chuyển làm số dư ví nguồn âm (DEC-37) | SCR-33 | AC-F03-14 | 12.6 |
| REQ-F03-09 | Xem lịch sử giao dịch của một ví, gồm cả chuyển vào và chuyển ra | SCR-31 | AC-F03-17 | 12.7 |
| (phi chức năng) | Chạy ngoại tuyến | mọi màn hình | AC-F03-21 | REQ-NFR-02 |

### F04 Ngân sách và cảnh báo

| REQ | Yêu cầu | Màn hình | AC | Test (§12) |
|---|---|---|---|---|
| REQ-F04-01 | Đặt ngân sách cho một hạng mục chi theo tuần hoặc theo tháng (DEC-14) | SCR-41 | AC-F04-02, AC-F04-03, AC-F04-04, AC-F04-05 | 12.3 |
| REQ-F04-02 | Sửa hạn mức; xóa ngân sách | SCR-41 | AC-F04-11, AC-F04-17 | 12.3 |
| REQ-F04-03 | Xem tiến độ: đã chi, hạn mức, phần trăm, còn lại hoặc vượt, số ngày còn lại của kỳ | SCR-40 | AC-F04-01, AC-F04-09, AC-F04-15 | 12.1, 12.2 |
| REQ-F04-04 | Cảnh báo "đạt 80%" và "vượt 100%", mỗi mức một lần cho mỗi kỳ (DEC-15) | SCR-40, thông báo | AC-F04-06, AC-F04-07, AC-F04-08, AC-F04-13 | 12.2, 12.4 |
| REQ-F04-05 | Cảnh báo được đánh giá lại mỗi khi giao dịch chi thay đổi (thêm, sửa, xóa, hoàn tác, định kỳ) | (không có màn hình) | AC-F04-10, AC-F04-12, AC-F04-14 | 12.4 |
| REQ-F04-06 | Từ một ngân sách, xem danh sách giao dịch chi của hạng mục trong kỳ (dùng lại F01) | SCR-41 → SCR-12 | AC-F04-16 | 12.3 |
| (phi chức năng) | Chạy ngoại tuyến | mọi màn hình | AC-F04-18 | REQ-NFR-02 |

### F05 Báo cáo theo kỳ

| REQ | Yêu cầu | Màn hình | AC | Test (§12) |
|---|---|---|---|---|
| REQ-F05-01 | Chọn kỳ báo cáo: tuần, tháng, năm; chuyển về kỳ trước và kỳ sau | SCR-50 | AC-F05-08, AC-F05-09, AC-F05-10, AC-F05-12 | 12.1 |
| REQ-F05-02 | Hiển thị tổng thu, tổng chi, chênh lệch (thu − chi) của kỳ | SCR-50 | AC-F05-01 | 12.5 |
| REQ-F05-03 | So sánh tổng thu và tổng chi với kỳ liền trước: chênh lệch tuyệt đối và phần trăm | SCR-50 | AC-F05-02 | 12.2, 12.5 |
| REQ-F05-04 | Biểu đồ tròn cơ cấu theo hạng mục, chuyển giữa Chi và Thu | SCR-50 | AC-F05-03, AC-F05-13, AC-F05-14, AC-F05-16 | 12.4 |
| REQ-F05-05 | Biểu đồ cột thu và chi theo từng đoạn nhỏ của kỳ (ngày, tuần con, tháng) | SCR-50 | AC-F05-11 | 12.3 |
| REQ-F05-06 | Bấm vào mảng màu hoặc dòng chú giải để xem danh sách giao dịch tương ứng (dùng lại F01) | SCR-50 → SCR-12 | AC-F05-04, AC-F05-05 | 12.5 |
| REQ-F05-07 | Số trên báo cáo luôn bằng tổng danh sách giao dịch đã lọc cùng điều kiện | SCR-50 | AC-F05-06, AC-F05-07, AC-F05-15 | 12.5 |
| (phi chức năng) | Chạy ngoại tuyến | mọi màn hình | AC-F05-17 | REQ-NFR-02 |

### F06 Giao dịch định kỳ và nhắc hóa đơn

| REQ | Yêu cầu | Màn hình | AC | Test (§12) |
|---|---|---|---|---|
| REQ-F06-01 | Tạo quy tắc: tên, thu/chi, ví, hạng mục, số tiền, ghi chú, tần suất (tuần, tháng, năm), ngày bắt đầu, ngày kết thúc (tùy chọn), chế độ (`auto`/`remind`), số ngày nhắc trước | SCR-61 | AC-F06-01, AC-F06-15, AC-F06-16 | 12.4 |
| REQ-F06-02 | Sửa, tạm dừng, tiếp tục, xóa quy tắc | SCR-60, SCR-61 | AC-F06-12, AC-F06-13 | 12.6 |
| REQ-F06-03 | Chế độ `auto`: tự ghi giao dịch cho mỗi kỳ đến hạn, kể cả các kỳ đã lỡ khi app không được mở (chạy bù, tối đa 60 kỳ mỗi quy tắc mỗi lần) | (chạy khi mở app) | AC-F06-02, AC-F06-03, AC-F06-08, AC-F06-09, AC-F06-10, AC-F06-11, AC-F06-14, AC-F06-18 | 12.1, 12.2, 12.5 |
| REQ-F06-04 | Chế độ `remind`: nhắc bằng thông báo cục bộ trước hạn; người dùng bấm **Đã trả** để ghi hoặc **Bỏ qua kỳ này** | SCR-62, thông báo | AC-F06-04, AC-F06-05, AC-F06-06, AC-F06-07, AC-F06-17 | 12.3, 12.6, 12.7 |
| REQ-F06-05 | Không bao giờ ghi trùng một kỳ, dù mở app nhiều lần hoặc bị ngắt giữa chừng | (chạy khi mở app) | AC-F06-03, AC-F06-14 | 12.5 |
| REQ-F06-06 | Xem danh sách quy tắc, kỳ tới, và danh sách việc cần xử lý (đã đến hạn hoặc trong cửa sổ nhắc) | SCR-60 | AC-F06-04, AC-F06-06 | 12.6 |
| (phi chức năng) | Chạy ngoại tuyến | mọi màn hình | AC-F06-19 | REQ-NFR-02 |

### F07 Mục tiêu tiết kiệm

| REQ | Yêu cầu | Màn hình | AC | Test (§12) |
|---|---|---|---|---|
| REQ-F07-01 | Tạo mục tiêu: tên, số tiền mục tiêu, ngày bắt đầu, thời hạn, kỳ tích (tuần/tháng) | SCR-71 | AC-F07-02, AC-F07-13, AC-F07-14 | 12.4 |
| REQ-F07-02 | Sửa, lưu trữ, khôi phục mục tiêu | SCR-70, SCR-71 | AC-F07-15 | 12.6 |
| REQ-F07-03 | Nạp tiền và rút tiền khỏi mục tiêu (ghi lại từng lần, có ngày và ghi chú) | SCR-73 | AC-F07-03, AC-F07-07 | 12.5, 12.6 |
| REQ-F07-04 | Tính số cần tích mỗi kỳ = phần còn thiếu chia đều cho số kỳ còn lại, làm tròn lên (DEC-22) | SCR-70, SCR-72 | AC-F07-02, AC-F07-04, AC-F07-05, AC-F07-06 | 12.1, 12.2 |
| REQ-F07-05 | Hiện tiến độ: đã tích, còn thiếu, phần trăm, số ngày còn lại, trạng thái (đang tích, đã đạt, quá hạn) | SCR-70, SCR-72 | AC-F07-03, AC-F07-08, AC-F07-09, AC-F07-10 | 12.2, 12.3 |
| REQ-F07-06 | Xem lịch sử nạp/rút và xóa một lần ghi nhầm | SCR-72 | AC-F07-11 | 12.6 |
| REQ-F07-07 | Mục tiêu là theo dõi "ảo": không tạo giao dịch, không đổi số dư ví, không vào báo cáo (DEC-17) | (không có màn hình) | AC-F07-12 | 12.6 |
| (phi chức năng) | Chạy ngoại tuyến | mọi màn hình | AC-F07-01, AC-F07-16 | REQ-NFR-02 |

## 3. Yêu cầu phi chức năng chung

| REQ | Yêu cầu (tóm tắt) | Nơi kiểm |
|---|---|---|
| REQ-NFR-01 | Ghi giao dịch nhanh 2–4 chạm | AC-F01-01, AC-F01-02; `20` §8 |
| REQ-NFR-02 | Ngoại tuyến | AC-F01-17, AC-F02-18, AC-F03-21, AC-F04-18, AC-F05-17, AC-F06-19, AC-F07-16; TC-FLOW-01..06 |
| REQ-NFR-03 | Không mất, không trùng dữ liệu | AC-F01-07, AC-F03-19, AC-F06-03; TC-SQL-03, TC-SQL-04 |
| REQ-NFR-04 | Không quảng cáo, không SDK theo dõi | Rà `package.json` (`20` §8) |
| REQ-NFR-05 | Phản hồi nhanh, danh sách mượt | AC-F01-13; đo theo `20` §8 với dữ liệu `21` §6 |
| REQ-NFR-06 | Riêng tư, không khóa bí mật trong mã | Rà mã nguồn (`20` §8) |
| REQ-NFR-07 | Tiếng Việt, định dạng tiền/ngày | TC-GLB-01..24; AC-NAV-07 |
| REQ-NFR-08 | Vùng chạm 48dp, chữ ≥ 14sp | `10` §5.1; `20` §8 |
| REQ-NFR-09 | Chỉ Android | Cấu hình dự án |

## 4. Các màn hình nền và thông báo

| Hạng mục | REQ / AC | Màn hình | Test |
|---|---|---|---|
| Điều hướng, tab, Back | REQ-NAV-01..05; AC-NAV-02, AC-NAV-05 | tab bar | TC-NAV-06, TC-NAV-07 |
| Khởi động, onboarding | REQ-NAV-10, REQ-NAV-30..33; AC-NAV-01, AC-NAV-06 | SCR-01, SCR-05 | TC-NAV-01..04 |
| Tổng quan | REQ-HOME-01..12; AC-NAV-04 | SCR-02 | TC-FLOW-01 |
| Cài đặt | REQ-SET-01..06; AC-NAV-08 | SCR-04 | TC-NAV-08, TC-NTF-08, TC-NTF-09 |
| Thông báo, deep link | REQ-NTF-01..50, REQ-NAV-20; AC-NAV-03 | – | TC-NTF-01..13 |
| Định dạng hiển thị | REQ-FMT-01..05; AC-NAV-07 | – | TC-GLB-01..53 |
| Dữ liệu mẫu | REQ-SEED-01..05 | – | TC-FLOW-01..06 |

## 5. Cách kiểm bao phủ

1. `python3 tools/trace.py` in danh sách mã được nhắc nhưng chưa được định nghĩa, các file tính năng thiếu mục trong 14 mục, và số lượng REQ/BR/AC/TC/SCR theo tính năng. Kết quả mong đợi: **0 mã thiếu**, **7/7 file đủ 14 mục**.
2. Khi đã có mã nguồn: một script đối chiếu (đề xuất `scripts/check-trace`) quét `src/**/*.test.ts` lấy các mã `TC-...` trong tên test và so với danh sách TC trong spec. Mong đợi: mọi TC thuộc `core`/`logic` có test; TC thuộc §12 nào không có test thì báo.
3. Mỗi AC của §2 đã gán cho ít nhất một REQ (script dựng bảng kiểm tra điều này khi sinh tài liệu).

## 6. Giới hạn của ma trận

- Phép gán REQ → AC là **phán đoán của người soạn**, không phải liên kết có sẵn trong file tính năng (các bảng AC chưa có cột REQ). Nếu nhóm muốn truy vết chặt hơn, đề xuất thêm cột "REQ" vào bảng AC của F01–F07 (PRP-14 trong `02-decisions.md`, cần nhóm đồng ý).
- Nhóm test chỉ truy được đến mục §12, chưa đến từng TC, vì TC kiểm các hàm, còn REQ mô tả hành vi.
- Cột số liệu khảo sát để trống cho đến khi PRP-09 có quyết định.

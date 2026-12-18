# 50 – Báo cáo kiểm toán bộ spec (Pha 5)

> Ngày kiểm toán: 26/11/2026. Phạm vi: `00`, `01`, `02`, `features/F01–F07`, `10`, `11`, `20`, `21`, `30`, `31`, `seed/`, `tools/`, `CLAUDE.md`. Không kiểm: tài liệu kế hoạch đối thủ (Doc 2, theo yêu cầu chỉ sửa khi nhóm "đồng ý"), các tính năng nâng cao (chưa có spec), mã nguồn (chưa có).

---

## 1. Cách kiểm

| # | Kiểm tra | Cách làm | Kết quả |
|---|---|---|---|
| K1 | Mã tham chiếu chéo | `tools/trace.py` quét DEC, PRP, OQ, REQ, BR, AC, TC, SCR trong toàn bộ file | 0 mã được nhắc mà chưa định nghĩa |
| K2 | Đủ 14 mục | `tools/trace.py` | F01–F07 đều đủ 14 mục |
| K3 | Số thứ tự DEC/PRP/OQ | Script | DEC-01..66, PRP-01..14, OQ-01..17: không thiếu số, không trùng |
| K4 | DDL trong `01` so với DDL dùng để kiểm thử | So từng câu lệnh CREATE (24 câu) | Giống nhau |
| K5 | Dữ liệu mẫu | Nạp `seed-demo.sql` vào SQLite thật với `PRAGMA foreign_keys=ON`; `foreign_key_check` và `integrity_check` | Sạch; tổng số dư, tổng tháng, % ngân sách, số đã tích khớp bảng ở `21` |
| K6 | Dữ liệu hiệu năng | `gen-perf.py 5000` chạy hai lần so mã băm; nạp cùng seed | Xác định, không vi phạm ràng buộc |
| K7 | Vector định dạng tiền, ngày, kỳ, định kỳ, mục tiêu | Chạy bằng hàm tham chiếu (`fmt.js`, `ref34.js`) | Khớp bảng ở `10` §6 và `20` §4 |
| K8 | Số liệu F01–F07 so với `10`/`20` | Đối chiếu TC-F01-01..20 với TC-GLB | Khớp (một thiếu sót, xem P3) |
| K9 | Tham chiếu mục giữa các file (`§n`) | Rà `10`, `11`, `20`, `21`, `30`, `31` | Mọi mục được nhắc đều tồn tại |
| K10 | Route so với file tính năng | Rà `app/…` trong `features/` và `10` | Một xung đột (P1) và ba route chưa chốt (P2) |
| K11 | Thứ tự dựng `00` §9 so với `30` | Đọc | Lệch nhẹ (P4) |
| K12 | BR được TC/AC dẫn chiếu | Đếm số lần nhắc mã BR | Nhiều BR chỉ được nhắc một lần (O1) |

## 2. Phát hiện đã sửa

| Mã | Mức | Phát hiện | Sửa |
|---|---|---|---|
| P1 | Nghiêm trọng | F01 đặt SCR-12 ở `app/transactions/index.tsx` nhưng SCR-12 là tab 2: hai tệp cùng đường dẫn `/transactions` làm Expo Router xung đột | Đổi sang `app/(tabs)/transactions.tsx` (DEC-61); sửa F01 và `10` |
| P2 | Trung bình | F04, F06, F07 ghi "route là tạm, chốt ở `10`" nhưng `10` chưa chốt SCR-41, SCR-61, SCR-71, SCR-73 | `10` §1 nay chốt: `app/budgets/edit.tsx`, `app/recurring/edit.tsx`, `app/goals/edit.tsx` (tham số `id` tùy chọn), SCR-73 là bảng trượt trong SCR-72 |
| P3 | Nhẹ | `parseAmountText` ở F01 chấp nhận cả `"50,000"` (TC-F01-02), `10` §6.2 và `20` TC-GLB-09 chưa nêu | Bổ sung vào `10` và `20` |
| P4 | Nhẹ | `00` §9 xếp F02 trước F01; `30` xếp F01 trước F02 | Đồng bộ `00` §9 với `30` (hạng mục mặc định đã có trong migration nên F01 không chờ F02); thêm N01, thông báo, dữ liệu mẫu vào chuỗi |
| P5 | Nhẹ | `00` §10 chưa liệt kê `seed/`, `tools/`, báo cáo này, và còn ghi Pha 3, 4 là "sắp làm" | Cập nhật bảng |
| P6 | Nhẹ | Giao diện dùng "hạng mục", tên tính năng F02 là "Danh mục"; `10`, `11`, `20`, `21` lúc viết lẫn hai từ | Thống nhất: UI và mô tả hành vi dùng "hạng mục", tên tính năng giữ "Danh mục"; ghi ở `CLAUDE.md` §7 |
| P7 | Nhẹ | `10` ghi sai mã SCR cho "Thẻ" (SCR-24) và sai module sở hữu `CategoryPicker` | SCR-22; `CategoryPicker` thuộc `transactions` |
| P8 | Nhẹ | `reminder_hour` mặc định ghi 8 ở `10` trong khi F06 và `01` ghi 9 | Sửa thành 9 |
| P9 | Nhẹ | Mô tả test ở `20` §8 dùng số NFR tự đặt, không khớp bảng `REQ-NFR` ở `00` | Viết lại theo đúng REQ-NFR-01..09 |
| P10 | Nhẹ | Số REQ và BR ở `20` §5 đếm thừa các mã NFR | Đếm lại bằng script: 127 AC, 526 TC, 122 BR, 50 REQ |
| P11 | Nhẹ | `CLAUDE.md` còn stack cũ (Flutter, NestJS, PostgreSQL), nguy cơ Claude Code sinh sai stack | Viết lại (PRP-08 đã duyệt); bản cũ giữ ở `CLAUDE.old.md` |

## 3. Phát hiện còn mở (cần quyết định hoặc xác minh ngoài tài liệu)

| Mã | Mức | Nội dung | Đề xuất | Ai quyết |
|---|---|---|---|---|
| O1 | Trung bình | Phần lớn BR không được TC hay AC dẫn chiếu bằng mã; ma trận `31` gán REQ → AC bằng phán đoán | PRP-14: thêm cột "REQ" vào bảng AC và cột "BR" vào bảng TC; sau đó `trace.py` kiểm máy được | Nhóm |
| O2 | Trung bình | Test SQL (trigger, `ON CONFLICT`, khóa duy nhất) cần SQLite thật; chưa có thư viện chạy trên Node | PRP-12; trong lúc chờ, chạy bằng script Python và đánh dấu "kiểm thủ công" | Nhóm |
| O3 | Trung bình | Thông báo cục bộ chưa kiểm trên máy thật; chưa rõ có sống sót sau khởi động lại máy, hay trên một số hãng máy hay không | OQ-11; chạy TC-NTF-01..13 trên ít nhất 2 hãng máy | Thành viên có máy |
| O4 | Trung bình | 14 đề xuất thư viện/cấu trúc chờ duyệt, trong đó PRP-01 (SQLite), PRP-02 (UUID), PRP-10 (chỗ ghép) chặn nhiệm vụ T00–T03 | Duyệt trước khi giao Claude Code | Quang |
| O5 | Nhẹ | Số liệu khảo sát để trống ở `31`: hai tài liệu của nhóm ghi số khác nhau | PRP-09: chọn một bộ số | Nhóm |
| O6 | Nhẹ | SCR-02 Tổng quan chỉ được đặc tả ở `10`, không có file tính năng riêng, nên không có bảng TC riêng | Chấp nhận (chỉ ghép dữ liệu của các module); kiểm bằng AC-NAV-04 và TC-FLOW-01. Nếu muốn chặt hơn, tách file `N02` | Nhóm |
| O7 | Nhẹ | Chưa có test tự động cho `ui` và `infra` | Chấp nhận có chủ ý (`20` §1); bù bằng kịch bản thủ công | Nhóm |
| O8 | Nhẹ | Ngưỡng hiệu năng (300 ms, 500 ms, 3 giây…) là số dự kiến, chưa đo | Đo ở nhiệm vụ T80 trên máy thật, sửa số nếu cần | Nhóm |
| O9 | Nhẹ | ERD v4 (PostgreSQL, 12 bảng) chưa cập nhật theo mô hình SQLite | Vẽ ERD mới từ `01-data-model.md` nếu nhóm cần cho báo cáo | Quang |
| O10 | Nhẹ | Ví thẻ tín dụng và "vay nợ" nằm trong `CLAUDE.md` cũ nhưng không có trong 7 tính năng; spec chỉ có ví `cash`, `bank`, `e_wallet` | Giữ như hiện tại; nếu cần, mở thành tính năng mới có spec riêng | Nhóm |
| O11 | Nhẹ | Dữ liệu mẫu neo ngày 26/11/2026; demo ngày khác cần đồng hồ giả | PRP-13 | Nhóm |

## 4. Quyết định mới phát sinh trong Pha 4–5 cần bạn xác nhận

DEC-61 (route SCR-12, đã áp dụng vì là lỗi kỹ thuật), DEC-62 (5 tab), DEC-63 (xin quyền thông báo khi cần), DEC-64 (không có tác vụ nền), DEC-65 (không thông báo hệ thống khi app mở), DEC-66 (dữ liệu mẫu neo 26/11/2026); đề xuất PRP-12, PRP-13, PRP-14. PRP-08 đã được duyệt.

## 5. Rủi ro lớn nhất còn lại

1. **Spec dài và dày số liệu.** 526 TC cộng thêm; nếu Claude Code đọc hết trong một phiên sẽ loãng. `30` chia nhiệm vụ nhỏ để mỗi phiên chỉ đọc một file tính năng và các mục cần.
2. **Độ tin cậy của thông báo (O3).** Nhắc hóa đơn là giá trị chính của F06; nếu hãng máy hủy thông báo, giá trị giảm. App vẫn hiện "Cần xử lý" khi mở.
3. **Chưa có mã nguồn thật.** Toàn bộ kiểm toán dựa trên đọc và script tham chiếu viết bằng Node/Python, không phải bằng TypeScript của dự án; khi T01 xong, TC-GLB là phép thử đầu tiên.

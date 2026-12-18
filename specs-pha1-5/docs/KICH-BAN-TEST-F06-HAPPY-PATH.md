# Kịch Bản Test Thủ Công F06 — Giao Dịch Định Kỳ & Nhắc Hóa Đơn (Happy Path)

> **Phạm vi:** Kiểm thử các luồng sử dụng bình thường (happy path) của tính năng **F06 – Giao dịch định kỳ & nhắc hóa đơn** trên điện thoại Android (Expo Go).
> **Tài liệu liên quan:** Xem thêm hướng dẫn tổng & kiểm thử hệ thống tại [HUONG-DAN-TEST-THU-CONG.md](./HUONG-DAN-TEST-THU-CONG.md).

---

## Chuẩn bị trước khi test

1. Khởi chạy server Expo để lấy mã QR (PowerShell tại thư mục gốc repo):
   ```powershell
   cd specs-pha1-5
   npx expo start --go --clear
   ```
   *(Nếu máy có nhiều card mạng khiến QR trỏ sai IP hoặc `127.0.0.1`, chạy `$env:REACT_NATIVE_PACKAGER_HOSTNAME="<IP-WiFi-cua-ban>"; npx expo start --go --host lan --clear`, hoặc dùng `npx expo start --go --tunnel --clear` nếu khác mạng Wi-Fi.)*
2. Mở app **Expo Go** trên Android, quét QR, đăng nhập tài khoản và đảm bảo đã có sẵn ít nhất 1 ví (ví dụ **`Tiền mặt`**).

---

## Danh sách bước test tuần tự

### Bước 1 — Tạo hóa đơn nhắc thanh toán (`Nhắc tôi xác nhận`) `[ ]`

1. Thanh tab dưới cùng ➔ chạm tab **`Thêm`** (tiêu đề trang là **`Tiện ích`**).
2. Dưới mục **`TÀI SẢN & KẾ HOẠCH TÀI CHÍNH`**, chạm **`Giao dịch định kỳ`**.
3. Chạm **`+ Thêm giao dịch định kỳ`** (hoặc **`Thêm quy tắc`** nếu danh sách đang trống).
4. Nhập thông tin trên màn hình **`Thêm giao dịch định kỳ`**:
   - Giữ **`Hóa đơn / Khoản chi`**
   - **`Tên quy tắc`**: `Tiền Internet`
   - **`Số tiền mỗi kỳ`**: `250000`
   - **`Ví thanh toán`**: chạm chip **`Tiền mặt`**
   - **`Danh mục`**: chạm ô **`Khác`** ➔ chọn **`Hóa đơn & tiện ích`**
   - **`Tần suất lặp lại`**: chọn **`Hàng tháng`**
   - **`Ngày bắt đầu`**: chạm chip **`Hôm nay`** · giữ chip **`Không kết thúc`** đang được chọn
   - **`Chế độ xử lý`**: giữ **`Nhắc tôi xác nhận`** (nhắc trước `1` hoặc `2` ngày)
5. Chạm nút **`Lưu`** ở thanh dưới cùng *(nếu hiện popup xin quyền Thông báo của máy thì bấm **Cho phép**)*.

**Kết quả đạt:**
- [ ] Toast hiện `Đã thêm giao dịch định kỳ`.
- [ ] Quay về danh sách thấy `Tiền Internet` xuất hiện ở cả mục **`Đến hạn cần xử lý (1)`** và mục **`Đang hoạt động`**.

---

### Bước 2 — Mở từ `Tổng quan` & xác nhận `Đã trả` `[ ]`

1. Chạm Back ➔ chuyển sang tab **`Tổng quan`** ➔ cuộn xuống khối **`Hóa đơn sắp đến`** ➔ chạm thẳng vào dòng **`Tiền Internet`**.
   - **Đạt:** App tự mở sang màn **`Giao dịch định kỳ`** và bật sẵn **BottomSheet** chi tiết của `Tiền Internet`.
2. Trên BottomSheet, chạm nút **`Xác nhận Đã trả`**.
   - **Đạt:** Toast hiện `Đã ghi giao dịch`; mục `Kỳ tới:` của `Tiền Internet` nhảy sang đúng ngày này tháng sau.
3. Chạm Back ➔ kiểm tra tab **`Tổng quan`** và tab **`Giao dịch`**.
   - **Đạt:** Số dư ví **`Tiền mặt`** giảm `250.000đ` và tab **`Giao dịch`** có dòng chi mới `-250.000đ`.

---

### Bước 3 — Tạo khoản thu lặp lại & bấm `Bỏ qua` `[ ]`

1. Chạm tab **`Thêm`** ➔ **`Giao dịch định kỳ`** ➔ **`+ Thêm giao dịch định kỳ`**.
2. Chạm **`Khoản thu lặp lại`** ➔ nhập thông tin:
   - **`Tên quy tắc`**: `Lương phụ`
   - **`Số tiền mỗi kỳ`**: `2000000`
   - **`Ví thanh toán`**: chạm chip **`Tiền mặt`**
   - **`Danh mục`**: chọn **`Lương`**
   - **`Tần suất lặp lại`**: chọn **`Hàng tuần`**
   - **`Ngày bắt đầu`**: chạm chip **`Hôm nay`** · giữ **`Nhắc tôi xác nhận`**
3. Chạm **`Lưu`**.
4. Trên thẻ **`Lương phụ`** ở mục đến hạn (nút xanh ghi **`Đã nhận`**), chạm nút **`Bỏ qua`**.

**Kết quả đạt:**
- [ ] Toast hiện `Đã bỏ qua kỳ này`.
- [ ] Mục `Kỳ tới:` của `Lương phụ` dời sang **7 ngày sau**.
- [ ] Tab **`Giao dịch`** không sinh giao dịch thu mới và số dư ví **không** tăng thêm `2.000.000đ`.

---

### Bước 4 — Tạo quy tắc `Tự động ghi sổ` `[ ]`

1. Chạm **`+ Thêm giao dịch định kỳ`** ➔ giữ **`Hóa đơn / Khoản chi`**:
   - **`Tên quy tắc`**: `Netflix`
   - **`Số tiền mỗi kỳ`**: `180000`
   - **`Ví thanh toán`**: chạm chip **`Tiền mặt`**
   - **`Danh mục`**: chạm ô **`Khác`** ➔ chọn **`Giải trí`**
   - **`Tần suất lặp lại`**: chọn **`Hàng tháng`**
   - **`Ngày bắt đầu`**: chạm vào ô ngày **`dd/MM/yyyy`**, gõ ngày **hôm qua** (ví dụ `17/12/2026`)
   - **`Chế độ xử lý`**: chạm **`Tự động ghi sổ`**
2. Chạm **`Lưu`**.

**Kết quả đạt:**
- [ ] `Netflix` hiện ở mục **`Đang hoạt động`** với nhãn **`Tự động ghi`**, `Kỳ tới:` nhảy sang tháng sau.
- [ ] Vào tab **`Giao dịch`** thấy đã tự sinh 1 giao dịch `-180.000đ` ở nhóm **`Hôm qua`**.

---

### Bước 5 — Sửa, `Tạm dừng`, `Tiếp tục` & `Xóa` quy tắc `[ ]`

1. Trong **`Giao dịch định kỳ`** ➔ mục **`Đang hoạt động`**, chạm vào thẻ **`Netflix`**.
2. Đổi **`Số tiền mỗi kỳ`** thành `200000` ➔ chạm **`Lưu`**.
   - **Đạt:** Toast hiện `Đã lưu thay đổi` và giá trên thẻ cập nhật `-200.000đ`.
3. Chạm lại thẻ **`Netflix`** ➔ cuộn xuống chạm **`Tạm dừng quy tắc`**.
   - **Đạt:** Quy tắc chuyển xuống mục **`Tạm dừng (1)`** ➔ chạm **`Mở`** để thấy thẻ `Netflix` bên trong.
4. Chạm lại thẻ **`Netflix`** ➔ chạm **`Tiếp tục quy tắc`**.
   - **Đạt:** Thẻ `Netflix` quay trở lại mục **`Đang hoạt động`**.
5. Chạm lại thẻ **`Netflix`** ➔ chạm nút đỏ **`Xóa`** ➔ trên hộp thoại **`Xóa giao dịch định kỳ?`** chạm **`Xóa`**.
   - **Đạt:** Quy tắc biến mất khỏi **`Giao dịch định kỳ`**, nhưng giao dịch `-180.000đ` đã ghi trước đó trong tab **`Giao dịch`** vẫn còn nguyên.

---

### Bước 6 — Chỉnh giờ nhắc & kiểm tra đồng bộ Cloud `[ ]`

1. Chạm Back về tab **`Thêm`** ➔ dưới **`HỆ THỐNG & ĐÁM MÂY`**, chạm **`Cài đặt`**:
   - Chạm **`+`** / **`−`** ở **`Giờ nhắc hàng ngày`** để đổi giờ nhắc, và thử gạt tắt/bật lại công tắc **`Nhắc hóa đơn định kỳ`**.
2. Chạm Back về **`Thêm`** ➔ chạm **`Tài khoản & Đồng bộ`**:
   - **Đạt:** Badge hiển thị **`Đã đồng bộ an toàn`** và dòng **`Thay đổi cục bộ chờ đẩy`** bằng **`0`**.

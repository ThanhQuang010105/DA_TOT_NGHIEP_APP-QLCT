# Hướng Dẫn Kiểm Thử Thủ Công (Manual Testing Guide)

> **Phạm vi tài liệu:** Hướng dẫn chạy và kiểm thử thủ công toàn bộ ứng dụng **Quản lý chi tiêu cá nhân** (`specs-pha1-5/`), tập trung vào phần **Xác thực & Đồng bộ Offline-First**, **F06 – Giao dịch định kỳ & nhắc hóa đơn**, **Nạp dữ liệu mẫu lên tài khoản Cloud demo**, và **Kiểm thử khói (Smoke Test) liên thông F01–F07**.
> **Lưu ý nền tảng:** Trong `specs-pha1-5/app.json`, dự án hiện cấu hình `"platforms": ["android"]`, do đó test UI thực tế chạy trên **Android Emulator** hoặc **điện thoại Android thật (Expo Go / Dev Build)**.

---

## 1. Chuẩn bị môi trường trước khi test

### 1.1. Kiểm tra biến môi trường `.env`
Trong thư mục `specs-pha1-5/`, đảm bảo đã có file `.env` (tham khảo từ `specs-pha1-5/.env.example`) với 2 biến công khai của Supabase:

```env
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon-or-publishable-key>
```

> Không commit file `.env` lên Git và không ghi cứng mật khẩu tài khoản test vào mã nguồn.

### 1.2. Chạy cổng kiểm tra tự động trước khi test tay
Mở PowerShell tại `specs-pha1-5/` và chạy:

```powershell
npm run check
python docs/specs/tools/trace.py
```

Kết quả đạt chuẩn khi:
- `tsc --noEmit`: **0 lỗi**
- `check:boundaries`: **OK**
- `check:ui-tokens`: **OK (không có mã màu hardcode)**
- `node --import tsx --test`: **774/774 pass** (`0 fail`, `0 skipped`)
- `trace.py`: **0 mã chưa định nghĩa**, `F01..F07` đủ 14 mục.

### 1.3. Khởi chạy ứng dụng để hiện mã QR & test trên Android

Mở **PowerShell** tại thư mục gốc repo rồi đi vào `specs-pha1-5/`:

```powershell
cd specs-pha1-5
```

- **Cách 1 — Chạy hiện mã QR cho điện thoại Android (Expo Go, cùng Wi-Fi LAN):**
  ```powershell
  npx expo start --go --clear
  ```
  > **Mẹo khi máy có nhiều card mạng (VPN / VirtualBox / WSL) khiến QR trỏ sai IP hoặc `127.0.0.1`:**
  > Xem IP Wi-Fi của máy (`ipconfig`, dòng `IPv4 Address` dưới `Wireless LAN adapter Wi-Fi`), rồi gán trước khi chạy để QR trỏ đúng IP Wi-Fi LAN:
  > ```powershell
  > $env:REACT_NATIVE_PACKAGER_HOSTNAME="192.168.x.x"
  > npx expo start --go --host lan --clear
  > ```
  > *(Nếu Expo CLI khởi động ở chế độ Development Build, bấm phím `s` trong terminal để chuyển sang `Expo Go`, hoặc dùng luôn cờ `--go` như trên.)*

- **Cách 2 — Dùng Tunnel khi điện thoại khác mạng Wi-Fi / bị tường lửa chặn LAN:**
  ```powershell
  npx expo start --go --tunnel --clear
  ```

- **Cách 3 — Chạy trực tiếp trên máy ảo Android (Android Studio Emulator):**
  ```powershell
  npm run android
  ```

Sau khi terminal hiển thị mã **QR** và dòng `exp://...`, mở app **Expo Go** trên Android ➔ chọn **Scan QR code** để quét (hoặc chọn **Enter URL manually** và nhập địa chỉ `exp://...` hiện trong terminal).

---

## 2. Cách chuẩn bị dữ liệu để test

Ứng dụng **không có dữ liệu mẫu hardcode ở Frontend**. Bạn có 2 cách chuẩn bị dữ liệu:

### Cách A: Tài khoản mới hoàn toàn (khuyến nghị test từ đầu)
1. Mở app trên Android ➔ màn hình **Đăng nhập / Đăng ký** (`app/auth.tsx`).
2. Chọn tab **Đăng ký** ➔ nhập Email + Mật khẩu (>= 6 ký tự) ➔ bấm **Đăng ký tài khoản**.
   - Nếu Supabase yêu cầu xác nhận email, mở hộp thư bấm link xác nhận rồi quay lại tab **Đăng nhập**.
3. Sau khi đăng nhập lần đầu, app chuyển sang màn hình **Onboarding** (`app/onboarding.tsx`) ➔ tạo ví đầu tiên (ví dụ: `Tiền mặt`, số dư ban đầu `5.000.000`).

### Cách B: Nạp dữ liệu mẫu (`seed-demo.sql`) lên 1 tài khoản Cloud demo riêng
> Dành cho demo hoặc test nhanh với đầy đủ 3 ví, 14 giao dịch, 3 ngân sách, 3 quy tắc định kỳ (`r_rent`, `r_elec`, `r_nflx`), và 3 mục tiêu tiết kiệm.

Chạy lệnh CLI trong PowerShell tại `specs-pha1-5/`:

```powershell
$env:DEMO_EMAIL="demo-qlct@example.com"
$env:DEMO_PASSWORD="MatKhauDemoCuaBan"
$env:DEMO_SIGNUP="1"
npx tsx scripts/seed-cloud-demo.ts
```

Sau khi script báo `[seed-cloud-demo] Thành công! pushed=..., pulled=...`:
1. Mở app trên điện thoại/emulator ➔ đăng nhập bằng đúng `DEMO_EMAIL` và `DEMO_PASSWORD`.
2. *(Nếu muốn số liệu tháng 11/tháng 10 khớp tuyệt đối với bảng đối chiếu trong `docs/specs/21-seed-and-demo.md`)*: vào Cài đặt hệ thống của **Android Emulator**, tắt tự động ngày/giờ và chỉnh ngày thiết bị về **`26/11/2026`** trước khi mở app.

---

## 3. Bộ test case thủ công chi tiết

### Phần A — Xác thực, Offline-First & Đồng bộ Cloud

| Mã TC | Kịch bản & Thao tác | Kết quả mong đợi | Đạt |
|---|---|---|---|
| **MAN-SYNC-01** | **Cô lập tài khoản (Multi-user RLS)**<br>1. Đăng nhập Tài khoản 1 ➔ tạo ví `Ví Test A` + 1 giao dịch `100.000đ`.<br>2. Vào tab **Thêm** ➔ **Tài khoản & Đồng bộ** ➔ xem mục `Thay đổi cục bộ chờ đẩy` về `0`.<br>3. Bấm **Đăng xuất** ➔ Đăng nhập Tài khoản 2. | Sau khi đăng xuất, dữ liệu cục bộ của Tài khoản 1 được dọn sạch. Tài khoản 2 đăng nhập xong **không** thấy `Ví Test A` hay giao dịch của Tài khoản 1. | [ ] |
| **MAN-SYNC-02** | **Offline CRUD ➔ Tự động đồng bộ khi có mạng**<br>1. Bật **Chế độ máy bay** trên thiết bị.<br>2. Tạo mới 1 khoản chi `55.000đ` và 1 quy tắc định kỳ.<br>3. Vào **Thêm** ➔ **Tài khoản & Đồng bộ**.<br>4. Tắt **Chế độ máy bay** (bật lại Wi-Fi/4G) và đợi vài giây. | - Lúc offline: app lưu bình thường vào SQLite cục bộ; badge hiển thị `Ngoại tuyến — chờ có mạng để đồng bộ`; `Thay đổi cục bộ chờ đẩy` > `0`.<br>- Khi có mạng lại: app tự đồng bộ, badge chuyển sang `Đã đồng bộ an toàn`, `Thay đổi cục bộ chờ đẩy` về `0`. | [ ] |
| **MAN-SYNC-03** | **Đồng bộ 2 thiết bị (Máy A ➔ Cloud ➔ Máy B)**<br>1. Trên Thiết bị A: thêm giao dịch `120.000đ`, đợi `Thay đổi cục bộ chờ đẩy` = `0`.<br>2. Trên Thiết bị B: đăng nhập cùng tài khoản (hoặc đang mở app bấm **Đồng bộ ngay** trong **Tài khoản & Đồng bộ**). | Thiết bị B hiển thị đúng giao dịch `120.000đ` và số dư ví khớp hoàn toàn với Thiết bị A. | [ ] |

---

### Phần B — F06: Giao dịch định kỳ & Nhắc hóa đơn (Trọng tâm của Ý)

> Đường dẫn vào màn hình chính F06 (**SCR-60**): Tab **Thêm** ➔ **Giao dịch định kỳ** (hoặc chạm nút **Xem tất cả** tại khối **Hóa đơn sắp đến** ở tab **Tổng quan**).

| Mã TC | Kịch bản & Thao tác | Kết quả mong đợi | Đạt |
|---|---|---|---|
| **MAN-F06-01** | **Tạo quy tắc chế độ `Nhắc tôi xác nhận` & kiểm tra quyền thông báo**<br>1. Ở màn hình `Giao dịch định kỳ`, bấm **+ Thêm giao dịch định kỳ**.<br>2. Chọn `Hóa đơn / Khoản chi`, nhập tên `Tiền Internet`, số tiền `250.000`, chọn ví và danh mục `Hóa đơn & tiện ích`.<br>3. Chọn tần suất `Hàng tháng`, ngày bắt đầu = hôm nay (hoặc +1 ngày), chế độ **Nhắc tôi xác nhận**, nhắc trước `2` ngày.<br>4. Bấm **Lưu**. | - Nếu chưa cấp quyền thông báo, hệ thống hiện hộp thoại xin quyền **Notifications**; sau khi cho phép, app tự lên lịch nhắc lại ngay.<br>- Hiện thông báo `Đã thêm giao dịch định kỳ`.<br>- Nếu kỳ đến hạn nằm trong `remindDaysBefore`, thẻ xuất hiện ở mục **Đến hạn cần xử lý (1)** với đủ tên, số tiền, tên ví, tên danh mục, nhãn `Nhắc thanh toán`. | [ ] |
| **MAN-F06-02** | **Xử lý trực tiếp trên thẻ & qua BottomSheet (SCR-62) + Deep-Link**<br>1. Quay về tab **Tổng quan** ➔ tìm khối **Hóa đơn sắp đến** ➔ chạm thẳng vào dòng `Tiền Internet`.<br>2. Quan sát BottomSheet vừa tự mở.<br>3. Bấm **Xác nhận Đã trả** (hoặc thử **Bỏ qua kỳ này** ở 1 quy tắc nhắc khác). | - Chạm từ `Tổng quan` mở thẳng màn `Giao dịch định kỳ` và **tự bật BottomSheet (SCR-62)** của đúng quy tắc đó.<br>- BottomSheet hiển thị rõ tên, `Khoản chi · 250.000đ`, ngày đến hạn, `Ví`, `Danh mục`.<br>- Bấm **Xác nhận Đã trả**: hiện `Đã ghi giao dịch`, sinh 1 giao dịch thật vào sổ, số dư ví giảm `250.000đ`, `Kỳ tới` nhảy sang tháng sau.<br>- Nếu bấm **Bỏ qua kỳ này**: **không** sinh giao dịch, `Kỳ tới` vẫn tiến sang kỳ tiếp theo. | [ ] |
| **MAN-F06-03** | **Tạo quy tắc chế độ `Tự động ghi sổ` & chạy bù không trùng**<br>1. Tạo quy tắc mới tên `Netflix`, số tiền `180.000`, chọn ngày bắt đầu là **ngày hôm qua**, chế độ **Tự động ghi sổ**.<br>2. Bấm **Lưu**.<br>3. Đóng hoàn toàn app rồi mở lại 2 lần liên tiếp. | - Ngay sau khi lưu (hoặc khi mở app), quy tắc tự sinh **duy nhất 1** giao dịch `180.000đ` cho ngày hôm qua và đẩy `Kỳ tới` sang tháng sau.<br>- Mở app lại lần thứ 2 **không** sinh thêm giao dịch trùng lặp. | [ ] |
| **MAN-F06-04** | **Kiểm tra lỗi ví/danh mục đã lưu trữ (`RECURRING_NEEDS_FIX`)**<br>1. Tạo ví phụ `Ví phụ test` ➔ tạo quy tắc định kỳ `Thuê nhà` (chế độ `Nhắc tôi xác nhận`, đến hạn hôm nay) gắn với `Ví phụ test`.<br>2. Vào **Thêm** ➔ **Ví** ➔ chọn `Ví phụ test` ➔ **Lưu trữ ví**.<br>3. Quay lại **Giao dịch định kỳ** ➔ bấm **Đã trả** ngay trên thẻ `Thuê nhà`.<br>4. Bấm nút sửa trên banner lỗi / mở form sửa `Thuê nhà`.<br>5. Đổi sang ví đang dùng (`Tiền mặt`) rồi bấm **Lưu**. | - Bước 3: Không cho ghi sổ; hiện **Banner lỗi màu đỏ** ở đầu danh sách kèm nút **Sửa quy tắc**.<br>- Bước 4: Form sửa hiện **Banner cảnh báo màu vàng** ở đầu form; danh sách chọn ví vẫn hiển thị `Ví phụ test (đã lưu trữ)` thay vì làm mất lựa chọn cũ.<br>- Bước 5: Lưu thành công, badge `Cần cập nhật ví/danh mục` biến mất, bấm **Đã trả** hoạt động lại bình thường. | [ ] |
| **MAN-F06-05** | **Tạm dừng, Tiếp tục & Xóa quy tắc (giữ giao dịch cũ)**<br>1. Mở sửa 1 quy tắc ➔ bấm **Tạm dừng quy tắc**.<br>2. Quay ra kiểm tra mục **Tạm dừng (1)** (bấm **Mở** để xem).<br>3. Mở lại quy tắc đó ➔ bấm **Tiếp tục quy tắc**.<br>4. Mở lại quy tắc đã từng ghi giao dịch ➔ bấm **Xóa** và xác nhận. | - Khi tạm dừng: quy tắc dời xuống nhóm `Tạm dừng`, không nhắc và không tự chạy bù.<br>- Khi xóa: quy tắc biến mất khỏi danh sách, nhưng **các giao dịch đã sinh trước đó trong tab Giao dịch vẫn được giữ nguyên** và số dư ví không đổi. | [ ] |
| **MAN-F06-06** | **Cài đặt giờ nhắc & bật/tắt nhắc hóa đơn (SCR-04)**<br>1. Vào **Thêm** ➔ **Cài đặt**.<br>2. Thử tăng/giảm **Giờ nhắc hàng ngày** (ví dụ `09:00` ➔ `10:00`).<br>3. Tắt rồi bật lại công tắc **Nhắc hóa đơn định kỳ**. | Thay đổi lưu ngay lập tức (không cần nút Lưu). Khi tắt công tắc, dòng chỉnh `Giờ nhắc hàng ngày` ẩn đi; khi bật lại thì hiện lại và lên lịch nhắc theo giờ mới. | [ ] |

---

### Phần C — Kiểm thử khói (Smoke Test) toàn hệ thống F01–F07 & Liên thông

| Mã TC | Kịch bản kiểm tra nhanh | Kết quả mong đợi | Đạt |
|---|---|---|---|
| **MAN-ALL-01** | **F01 – Giao dịch & Hoàn tác 5 giây**<br>Bấm nút **+** (Thêm giao dịch) ➔ thêm khoản chi `Ăn uống` `50.000đ` ➔ vào danh sách **Giao dịch** chạm mở giao dịch vừa tạo ➔ **Xóa** ➔ bấm **Hoàn tác** ngay trên Snackbar (trong 5 giây). | Sau khi xóa thấy thanh `Đã xóa giao dịch` có nút `Hoàn tác`. Bấm trong 5s thì giao dịch khôi phục lại nguyên vẹn và số dư ví tính đúng lại. | [ ] |
| **MAN-ALL-02** | **F03 – Chuyển tiền nội bộ không tính thu/chi**<br>Vào **Thêm** ➔ **Chuyển tiền** ➔ chuyển `1.000.000đ` từ `Vietcombank` sang `Tiền mặt`.<br>Sau đó kiểm tra tab **Tổng quan** và tab **Báo cáo**. | Số dư `Vietcombank` giảm 1tr, `Tiền mặt` tăng 1tr, **Tổng số dư không đổi**; Báo cáo Thu/Chi tháng **không** cộng thêm 1tr vào chi tiêu hay thu nhập. | [ ] |
| **MAN-ALL-03** | **F04 + F06 – Liên thông Định kỳ ➔ Ngân sách**<br>Tạo Ngân sách tháng cho `Giải trí` = `500.000đ`. Sau đó cho quy tắc định kỳ `Giải trí` tự ghi hoặc bấm **Đã trả** khoản `450.000đ` (90%). | Mục **Ngân sách cần chú ý** ở **Tổng quan** và tab **Ngân sách** lập tức cập nhật lên `90% · Sắp hết` (thanh màu vàng), chạm mốc `>= 100%` chuyển sang `Vượt` (thanh màu đỏ). | [ ] |
| **MAN-ALL-04** | **F02 + F05 – Danh mục, Thẻ & Báo cáo**<br>Tạo giao dịch gắn thẻ `#banbe`, vào tab **Báo cáo** ➔ chạm vào một hạng mục chi trong biểu đồ/danh sách. | Báo cáo hiển thị đúng tỷ trọng %, so sánh với kỳ trước; chạm vào hạng mục mở sang danh sách **Giao dịch** đã lọc sẵn theo đúng hạng mục và khoảng ngày. | [ ] |
| **MAN-ALL-05** | **F07 – Mục tiêu tiết kiệm**<br>Vào **Thêm** ➔ **Mục tiêu tiết kiệm** ➔ tạo mục tiêu `Mua laptop` `10.000.000đ` ➔ nạp `2.000.000đ` ➔ thử rút `3.000.000đ` (vượt số đã tích) rồi rút hợp lệ `500.000đ`. | Nạp thành công tăng lên 20%; rút vượt số đã tích bị chặn kèm thông báo lỗi rõ ràng; rút `500.000đ` thành công giảm số đã tích còn `1.500.000đ`. | [ ] |

---

## 4. Ghi nhận kết quả nghiệm thu thủ công

- **Người kiểm thử:** ______________________
- **Thiết bị / Android version:** ______________________
- **Ngày test:** ____/____/2026
- **Ghi chú lỗi phát sinh (nếu có):**
  - `[ ]` Không có lỗi nghiêm trọng — Sẵn sàng tạo PR / bàn giao.

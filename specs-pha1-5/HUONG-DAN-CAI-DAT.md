# Hướng dẫn cài đặt và chạy thử ứng dụng

Ứng dụng **Quản lý chi tiêu** (đồ án tốt nghiệp): React Native + Expo + TypeScript, dữ liệu lưu trong SQLite ngay trên máy, không cần máy chủ và không cần mạng để dùng.

Mục tiêu của tài liệu này: giúp thành viên nhóm cài đặt, chạy trên điện thoại hoặc máy tính, rồi kiểm thử theo danh sách bên dưới.

---

## 1. Chuẩn bị (làm một lần)

| Cần có | Ghi chú |
|---|---|
| **Node.js 20 trở lên** (khuyến nghị bản LTS) | Tải tại https://nodejs.org. Kiểm tra: `node -v` |
| **Git** | Kiểm tra: `git --version` |
| **Điện thoại Android** | Cùng mạng Wi-Fi với máy tính |
| **Ứng dụng Expo Go** trên điện thoại | Cài từ Google Play (tìm "Expo Go") |
| **Tài khoản Expo miễn phí** | Đăng ký tại https://expo.dev/signup |

> Đồ án chỉ nhắm **Android**. iPhone có thể thử qua Expo Go nhưng không nằm trong phạm vi chính thức, nên lỗi riêng của iOS sẽ không được xử lý.

---

## 2. Lấy mã nguồn và cài thư viện

```bash
git clone <địa-chỉ-repo-của-nhóm>
cd specs-pha1-5
npm install
```

- Tệp `.npmrc` đã có sẵn (`legacy-peer-deps=true`), **đừng xóa**, nếu không `npm install` sẽ báo lỗi xung đột phiên bản.
- Lần đầu cài mất vài phút. Thư mục `node_modules/` được tạo ra, không đưa lên git.

---

## 3. Chạy trên điện thoại Android (cách chính)

### Bước 1. Đăng nhập Expo

Expo Go yêu cầu đăng nhập cùng một tài khoản ở cả máy tính và điện thoại.

```bash
npx expo login
```

Sau đó mở **Expo Go** trên điện thoại và đăng nhập đúng tài khoản đó.

### Bước 2. Khởi động

```bash
npx expo start
```

Terminal hiện một **mã QR**.

### Bước 3. Mở ứng dụng

- Mở Expo Go, chọn **Scan QR code**, quét mã trong terminal.
- Lần đầu máy tải mã JavaScript và mở app, chờ khoảng 30 giây đến 1 phút.
- Lần sau chỉ cần chạy lại `npx expo start`. Expo Go cũng lưu danh sách dự án gần đây, bấm vào là mở.

### Nếu không quét được mã

| Tình huống | Cách xử lý |
|---|---|
| Điện thoại không thấy máy tính (mạng công ty, trường, Wi-Fi chặn) | Chạy `npx expo start --tunnel`. Lần đầu có thể hỏi cài `@expo/ngrok`, chọn đồng ý |
| Điện thoại cắm cáp USB | Bật **Gỡ lỗi USB** trên điện thoại, chạy `npx expo start --android` |
| Quét mã không ra | Trong Expo Go chọn **Enter URL manually**, dán địa chỉ dạng `exp://192.168.x.x:8081` mà terminal in ra |
| Máy tính và điện thoại khác mạng | Dùng `--tunnel` như trên |

---

## 4. Chạy trên máy tính (không cần điện thoại)

Cài **Android Studio** (https://developer.android.com/studio), mở **Device Manager**, tạo một máy ảo (Pixel, Android 13 trở lên) rồi bật nó. Sau đó:

```bash
npx expo start --android
```

Expo tự cài Expo Go vào máy ảo và mở ứng dụng. Cách này nặng máy (cần khoảng 8 GB RAM trở lên), nên dùng điện thoại thật sẽ nhẹ hơn.

---

## 5. Kiểm tra mã nguồn (dành cho người sửa code)

```bash
npm run check
```

Lệnh này chạy lần lượt: kiểm tra kiểu TypeScript, kiểm tra luật phụ thuộc giữa các lớp, rồi toàn bộ test (khoảng 721 test). **Phải xanh hết trước khi báo hoàn thành.**

Các lệnh riêng lẻ: `npm run typecheck`, `npm run check:boundaries`, `npm test`.

---

## 6. Thử nhanh với dữ liệu mẫu

Ở chế độ phát triển (khi chạy bằng `npx expo start`), ứng dụng có công cụ nạp dữ liệu mẫu:

- Ở màn **Chào mừng** có nút **"Nạp dữ liệu mẫu (dev)"**: bấm để vào thẳng app với dữ liệu có sẵn (ví, giao dịch, ngân sách, định kỳ, mục tiêu).
- Sau khi vào app: **Thêm → Cài đặt → Công cụ phát triển** để đổi "hôm nay" (đồng hồ giả), nạp lại hoặc xóa dữ liệu.
- Dữ liệu mẫu lấy mốc ngày **26/11/2026**.

Muốn bắt đầu lại từ đầu: trong Expo Go, xóa dữ liệu của app (hoặc dùng công cụ phát triển ở trên), rồi mở lại.

---

## 7. Danh sách kiểm thử gợi ý

Mỗi người thử một phần rồi ghi kết quả (đạt / lỗi, kèm ảnh chụp màn hình nếu lỗi).

### Khởi động
- [ ] Lần đầu mở: hiện màn **Chào mừng**, tạo được ví đầu tiên (tên, số dư ban đầu).
- [ ] Đóng hẳn app rồi mở lại: vào thẳng màn Tổng quan, không hỏi lại ví.

### Ghi thu/chi (F01)
- [ ] Thêm khoản **chi** và khoản **thu**: số tiền, hạng mục, ví, ngày, ghi chú, thẻ.
- [ ] Số tiền hiển thị dạng `1.234.567đ`, ngày dạng `dd/MM/yyyy`.
- [ ] Sửa và xóa giao dịch; bấm **Hoàn tác** ngay sau khi xóa thì giao dịch quay lại.
- [ ] Nhập số tiền sai (0, âm, để trống) thì hiện thông báo lỗi tiếng Việt, không lưu.

### Hạng mục và thẻ (F02)
- [ ] Thêm, sửa, lưu trữ hạng mục. Hạng mục đã lưu trữ không hiện trong ô chọn khi thêm mới nhưng giao dịch cũ vẫn giữ.
- [ ] Gắn nhiều thẻ vào một giao dịch.

### Ví và chuyển tiền (F03)
- [ ] Tạo nhiều ví (tiền mặt, ngân hàng, ví điện tử), đặt ví mặc định.
- [ ] **Chuyển tiền giữa hai ví**: số dư ví nguồn giảm, ví đích tăng đúng số tiền.
- [ ] Khoản chuyển tiền **không** tính vào tổng thu/chi của báo cáo và không tính vào ngân sách.
- [ ] Xóa một khoản chuyển tiền thì cả hai phía cùng mất.

### Ngân sách (F04)
- [ ] Tạo ngân sách cho một hạng mục. Chi đạt từ 80% thì cảnh báo; **vượt 100%** (chi > hạn mức) thì báo vượt.
- [ ] Chi đúng bằng hạn mức thì **chưa** tính là vượt.

### Báo cáo (F05)
- [ ] Đổi kỳ tuần / tháng / năm, kiểm tra tổng thu, tổng chi, biểu đồ theo hạng mục.
- [ ] So sánh với kỳ trước hiển thị đúng phần trăm.

### Giao dịch định kỳ (F06)
- [ ] Tạo giao dịch định kỳ (ví dụ hằng tháng), kiểm tra các kỳ đã đến hạn được tạo bù khi mở app.
- [ ] Bật nhắc hóa đơn, kiểm tra thông báo xuất hiện (xem mục 8 về giới hạn của Expo Go).

### Mục tiêu tiết kiệm (F07)
- [ ] Tạo mục tiêu có số tiền và hạn; nạp thêm, rút bớt.
- [ ] Nạp vào mục tiêu **không** làm đổi số dư ví.

### Giao diện chung
- [ ] Xoay màn hình, thu cỡ chữ hệ thống, kiểm tra không bị tràn chữ.
- [ ] Nút Lưu không bị thanh điều hướng hệ thống che.
- [ ] Mọi chữ đều là tiếng Việt, không lẫn tiếng Anh.

---

## 8. Giới hạn đã biết khi chạy bằng Expo Go

- **Thông báo**: Expo Go trên Android có giới hạn với thông báo. Nếu thông báo không hiện, ghi nhận là "chưa kiểm được trong Expo Go", không kết luận là lỗi mã. Muốn thử chính xác cần bản cài thật (APK, xem mục 9).
- **Lần đầu mở chậm**: Expo Go phải tải mã qua mạng LAN, chậm hơn app đã cài.
- **Máy tính phải đang chạy `npx expo start`**: tắt terminal là điện thoại mất kết nối (với cách chạy Expo Go).
- **Phiên bản Expo Go**: dự án dùng Expo SDK 58. Nếu Expo Go báo "không tương thích phiên bản", cập nhật Expo Go lên bản mới nhất trên Google Play.

---

## 9. (Tùy chọn) Tạo file APK để cài thẳng, không cần máy tính

Dùng khi muốn gửi app cho bạn bè mà không cần ai chạy `npx expo start`.

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```

- Cần `eas.json` có profile `preview` với `"android": { "buildType": "apk" }`. (Nếu dự án chưa có tệp này, báo người phụ trách để thêm.)
- Build chạy trên máy chủ của Expo (gói miễn phí có hàng đợi, có thể chờ lâu).
- Xong sẽ có đường dẫn tải file `.apk`. Gửi link cho bạn bè, mở trên điện thoại Android, cho phép "cài từ nguồn không rõ" rồi cài.

---

## 10. Gặp lỗi thường gặp

| Lỗi | Cách xử lý |
|---|---|
| `npm install` báo `ERESOLVE` | Kiểm tra có tệp `.npmrc` chứa `legacy-peer-deps=true` |
| `You need to be signed in to Expo Go and Expo CLI` | Chạy `npx expo login`, và đăng nhập cùng tài khoản trong Expo Go |
| Quét mã xong màn hình trắng hoặc quay mãi | Tắt Expo Go, chạy `npx expo start -c` (xóa bộ nhớ đệm), quét lại |
| `Unable to resolve module ...` | Chạy lại `npm install`, rồi `npx expo start -c` |
| Điện thoại không kết nối được | Cùng Wi-Fi? Tắt VPN? Thử `npx expo start --tunnel` |
| Cổng 8081 đang bị dùng | Chọn `Y` để dùng cổng khác khi terminal hỏi |
| Màn hình **"Không thể khởi động ứng dụng"** (SCR-05) | Bấm **Thử lại**. Nếu lặp lại, chụp màn hình dòng mã lỗi nhỏ ở cuối màn hình gửi cho nhóm |
| Muốn xóa sạch dữ liệu thử | Trong Expo Go: giữ biểu tượng dự án, chọn xóa dữ liệu; hoặc dùng công cụ phát triển trong Cài đặt |

---

## 11. Báo lỗi cho nhóm

Khi báo lỗi, ghi đủ các ý sau:

1. Màn hình nào, thao tác nào (các bước để lặp lại).
2. Kết quả mong đợi và kết quả thực tế.
3. Ảnh chụp màn hình.
4. Máy gì, Android bao nhiêu, chạy bằng Expo Go hay APK.

---

## 12. Tài liệu liên quan

- `CLAUDE.md`: ngữ cảnh đồ án, công nghệ, quy ước.
- `docs/specs/00-overview.md`: kiến trúc và quy ước chung.
- `docs/specs/features/F01…F07-*.md`: đặc tả từng tính năng (mã `AC-`, `TC-` dùng để đối chiếu khi kiểm thử).
- `docs/specs/20-test-plan.md`: kế hoạch kiểm thử đầy đủ.
- `docs/specs/GUI.md`: thiết kế giao diện.

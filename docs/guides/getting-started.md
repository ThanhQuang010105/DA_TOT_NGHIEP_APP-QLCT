# Hướng dẫn cài đặt, chạy dự án và kiểm thử ứng dụng

Tài liệu này hợp nhất hướng dẫn cài đặt môi trường, cấu hình Supabase, kiểm tra chất lượng mã nguồn, chạy thử trên thiết bị Android và danh sách kiểm thử nghiệm thu cho ứng dụng **Quản lý Tài chính Cá nhân** trong cấu trúc Monorepo (`apps/mobile/` + `supabase/`).

---

## 1. Yêu cầu môi trường (chuẩn bị một lần)

| Thành phần | Yêu cầu | Cách kiểm tra |
|---|---|---|
| **Node.js** | Phiên bản **20 trở lên** (khuyến nghị bản LTS, đã kiểm chứng trên Node v22) | `node -v` |
| **npm** | Đi kèm Node.js (v10+) | `npm -v` |
| **Git** | Để quản lý mã nguồn | `git --version` |
| **Điện thoại Android** *(khuyến nghị)* | Cài ứng dụng **Expo Go** từ Google Play, cùng mạng Wi-Fi với máy tính | Mở app Expo Go |
| **Hoặc Android Emulator** *(tùy chọn)* | Android Studio + AVD (Pixel, Android 13+, RAM máy tính từ 8 GB trở lên) | `adb devices` |
| **Tài khoản Expo** *(tùy chọn)* | Miễn phí tại `https://expo.dev/signup` nếu đăng nhập Expo CLI / EAS Build | `npx expo whoami` |

---

## 2. Cài đặt thư viện & Cấu hình biến môi trường

### Bước 1. Cài đặt phụ thuộc cho `apps/mobile`

Từ thư mục gốc của repo, chạy:

```bash
npm --prefix apps/mobile install
```

- **Lưu ý quan trọng:** Không xóa tệp [`apps/mobile/.npmrc`](../../apps/mobile/.npmrc) (`legacy-peer-deps=true`). Tệp này đảm bảo `npm install` giải quyết tương thích peer dependencies của Expo SDK 58 và React 19.3.
- Thư mục `apps/mobile/node_modules/` được tạo cục bộ riêng cho gói mobile để giữ ổn định tuyệt đối cho Metro Bundler và Expo Router.

### Bước 2. Cấu hình Supabase (`.env`)

Ứng dụng vận hành theo mô hình **Offline-First SQLite kết hợp đồng bộ đám mây Supabase** (yêu cầu đăng nhập Email/Mật khẩu hoặc Google OAuth, dữ liệu cô lập theo `user_id` qua RLS).

Sao chép tệp mẫu [`apps/mobile/.env.example`](../../apps/mobile/.env.example) sang `apps/mobile/.env`:

```bash
cp apps/mobile/.env.example apps/mobile/.env
```

Cập nhật hai biến trong `apps/mobile/.env`:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<supabase-anon-or-publishable-key>
```

> **Bảo mật:** Không bao giờ commit tệp `.env` lên Git (đã được khóa trong `.gitignore`).
> Nếu khởi tạo một project Supabase mới tinh trên đám mây, chạy lần lượt 3 tệp SQL trong [`supabase/migrations/`](../../supabase/migrations/0001_init_sync_schema.sql) theo đúng thứ tự `0001` ➔ `0002` ➔ `0003` trên Supabase SQL Editor.

---

## 3. Kiểm tra chất lượng mã nguồn & Bộ test

Trước khi chạy ứng dụng hoặc trước khi báo hoàn thành bất kỳ task nào, chạy lệnh kiểm tra tổng hợp từ thư mục gốc:

```bash
npm run check
```

Lệnh này tự động ủy quyền vào `apps/mobile` và thực thi tuần tự 4 cổng kiểm tra:
1. `npm run typecheck` (`tsc --noEmit`): kiểm tra kiểu TypeScript nghiêm ngặt (`strict: true`).
2. `npm run check:boundaries` (`tsx scripts/check-boundaries.ts`): kiểm tra 100% tệp nguồn không vi phạm luật biên kiến trúc (`R1`–`R8`, `T1`, `REQ-TST-05`).
3. `npm run check:ui-tokens` (`tsx scripts/check-ui-tokens.ts`): kiểm tra tuân thủ hệ thống token giao diện.
4. `npm test`: chạy toàn bộ unit test và SQLite integration test (`node:sqlite` trên bộ nhớ thật).

Khi có chỉnh sửa liên quan đến đồng bộ, xác thực hoặc lược đồ CSDL, có thể chạy thêm kiểm thử đồng bộ đầu-cuối với Supabase:

```bash
npm run verify:sync
```

Để kiểm tra truy vết mã yêu cầu / quy tắc nghiệp vụ / ca kiểm thử trong bộ đặc tả `docs/specs/`:

```bash
python3 docs/specs/tools/trace.py
```

---

## 4. Khởi chạy ứng dụng

### Cách 1: Chạy qua Expo Go trên điện thoại Android (nhẹ, khuyến nghị)

1. Từ thư mục gốc repo, khởi động Metro Bundler:
   ```bash
   npm run start
   ```
   *(Nếu cần truyền thêm cờ cho Expo CLI, chạy `npx --prefix apps/mobile expo start --tunnel` hoặc mở terminal tại `apps/mobile/` và chạy `npx expo start --tunnel`.)*
2. Terminal hiển thị **mã QR** và địa chỉ `exp://<IP-máy-tính>:8081`.
3. Mở **Expo Go** trên điện thoại Android:
   - Chọn **Scan QR code** để quét mã trên terminal (hoặc chọn **Enter URL manually** và nhập địa chỉ `exp://...`).
   - Chờ 30–60 giây ở lần tải đầu tiên để thiết bị biên dịch và nạp bundle JavaScript.

### Cách 2: Chạy trên Android Emulator hoặc thiết bị Android cắm cáp USB

1. Khởi động máy ảo từ **Android Studio → Device Manager** (hoặc bật **USB Debugging / Gỡ lỗi USB** trên điện thoại thật rồi cắm cáp).
2. Từ thư mục gốc repo, chạy:
   ```bash
   npm run android
   ```

### Cách 3: Kiểm chứng xuất bundle Android (không cần thiết bị)

Để xác nhận toàn bộ mã nguồn React Native + Expo Router đóng gói thành công qua Metro Bundler:

```bash
npx --prefix apps/mobile expo export --platform android
```
*(Xóa thư mục tạm `apps/mobile/dist/` sau khi kiểm chứng xong.)*

### Cách 4: (Tùy chọn) Đóng gói file `.apk` độc lập bằng EAS Build

Dùng khi muốn cài ứng dụng trực tiếp lên điện thoại để kiểm thử đầy đủ thông báo cục bộ mà không phụ thuộc máy tính chạy Metro:

```bash
npm install -g eas-cli
eas login
# Chạy bên trong thư mục apps/mobile:
eas build -p android --profile preview
```

---

## 5. Đăng nhập, Dữ liệu tài khoản & Công cụ phát triển

- **Đăng nhập & Đồng bộ:** Khi mở ứng dụng lần đầu, người dùng đăng ký/đăng nhập tài khoản qua Supabase Auth (Email/Mật khẩu hoặc Google OAuth). Mỗi tài khoản tự tạo ví đầu tiên và dữ liệu được lưu tức thì vào SQLite trên máy, sau đó tự động đồng bộ hai chiều lên Supabase theo `user_id`.
- **Công cụ phát triển (Dev Tools trong chế độ `__DEV__`):** Vào tab **Thêm → Cài đặt** (chạm 5 lần vào mục **Giới thiệu** nếu ẩn) để đặt hoặc xóa **đồng hồ giả** (định dạng ISO UTC, ví dụ `2026-11-26T03:00:00.000Z`) phục vụ kiểm thử chuyển kỳ ngân sách, sinh giao dịch định kỳ và tiến độ mục tiêu tiết kiệm.

---

## 6. Danh sách kiểm thử chức năng gợi ý (`F01`–`F07`)

### Xác thực, Khởi tạo & Đồng bộ
- [ ] Đăng nhập thành công; tài khoản mới tạo được ví đầu tiên ở màn hình khởi tạo.
- [ ] Tắt mạng (Airplane mode): vẫn thêm/sửa/xóa được giao dịch bình thường trên SQLite cục bộ; bật lại mạng: dữ liệu tự động đồng bộ lên Supabase.
- [ ] Đóng hẳn ứng dụng rồi mở lại: giữ nguyên phiên đăng nhập và số liệu đã lưu.

### Ghi thu/chi thủ công (`F01`)
- [ ] Thêm khoản **chi** và khoản **thu** (số tiền, hạng mục, ví, ngày, ghi chú, thẻ).
- [ ] Định dạng tiền hiển thị chuẩn tiếng Việt (`1.234.567 ₫` / `1.234.567đ`), ngày `dd/MM/yyyy`.
- [ ] Sửa và xóa mềm giao dịch; bấm **Hoàn tác** ngay sau khi xóa thì giao dịch khôi phục.
- [ ] Nhập số tiền không hợp lệ (`0`, âm, để trống) hiện thông báo lỗi tiếng Việt dưới ô nhập, không lưu.

### Hạng mục và thẻ (`F02`)
- [ ] Có sẵn 16 hạng mục mặc định; thêm mới, đổi tên/màu/biểu tượng và lưu trữ hạng mục tự tạo.
- [ ] Hạng mục đã lưu trữ ẩn khỏi bộ chọn khi tạo giao dịch mới nhưng giao dịch lịch sử vẫn hiển thị đúng.
- [ ] Tạo và gắn nhiều thẻ (`tags`) vào cùng một giao dịch.

### Nhiều ví và chuyển tiền nội bộ (`F03`)
- [ ] Tạo nhiều ví (`Tiền mặt`, `Ngân hàng`, `Ví điện tử`), số dư ví tự tính từ `initial_balance` + giao dịch.
- [ ] **Chuyển tiền giữa hai ví**: tạo cặp giao dịch cùng `transfer_pair_id`, ví nguồn giảm và ví đích tăng đúng số tiền.
- [ ] Giao dịch chuyển ví **không** cộng vào tổng thu/chi của báo cáo và **không** tính vào chi tiêu ngân sách.
- [ ] Xóa một giao dịch chuyển ví thì cả hai đầu giao dịch cùng bị xóa.

### Ngân sách và cảnh báo (`F04`)
- [ ] Tạo ngân sách theo hạng mục và kỳ; chi tiêu đạt từ `80%` hiện cảnh báo vàng, vượt `100%` (`chi > hạn mức`) báo vượt đỏ.
- [ ] Chi tiêu đúng bằng `100%` hạn mức chưa bị tính là vượt ngân sách.

### Báo cáo thống kê (`F05`)
- [ ] Chuyển đổi kỳ Tuần / Tháng / Năm: tổng thu, tổng chi, ròng và tỷ trọng theo hạng mục tính chính xác.
- [ ] So sánh biến động phần trăm với kỳ liền trước hiển thị đúng.

### Giao dịch định kỳ (`F06`)
- [ ] Tạo quy tắc định kỳ (hằng ngày / tuần / tháng); khi mở ứng dụng qua ngày đến hạn, `catchUp` tự động sinh bù các giao dịch đến kỳ một cách lũy đẳng (không trùng lặp).

### Mục tiêu tiết kiệm (`F07`)
- [ ] Tạo mục tiêu tiết kiệm kèm số tiền đích và hạn hoàn thành; nạp thêm và rút bớt tiền khỏi mục tiêu.
- [ ] Khoản nạp/rút mục tiêu tiết kiệm độc lập, **không** làm thay đổi số dư các ví giao dịch.

---

## 7. Xử lý lỗi thường gặp

| Lỗi / Tình huống | Cách khắc phục |
|---|---|
| `npm install` báo lỗi `ERESOLVE` | Kiểm tra tệp `apps/mobile/.npmrc` vẫn giữ dòng `legacy-peer-deps=true`. |
| Thiếu cấu hình Supabase khi mở app | Kiểm tra đã tạo `apps/mobile/.env` từ `apps/mobile/.env.example` với đúng `EXPO_PUBLIC_SUPABASE_URL` và `EXPO_PUBLIC_SUPABASE_ANON_KEY`, sau đó khởi động lại Metro với cờ xóa cache (`npx --prefix apps/mobile expo start -c`). |
| Điện thoại quét QR không kết nối được máy tính | Đảm bảo điện thoại và máy tính cùng mạng Wi-Fi, tắt VPN/tường lửa, hoặc chạy chế độ tunnel: `npx --prefix apps/mobile expo start --tunnel`. |
| Cổng `8081` đang bị tiến trình khác chiếm | Đóng terminal Metro cũ hoặc nhấn `Y` khi Expo hỏi chuyển sang cổng kế tiếp. |
| Màn hình trắng hoặc lỗi `Unable to resolve module` | Chạy `npm --prefix apps/mobile install` rồi xóa cache Metro: `npx --prefix apps/mobile expo start -c`. |
| Thông báo ngân sách / hóa đơn không hiện trên Expo Go | Expo Go trên Android có giới hạn với `expo-notifications` và ứng dụng chủ động ẩn banner khi đang mở ở tiền cảnh; muốn kiểm thử đầy đủ thông báo nền cần đóng gói `.apk` qua EAS Build. |

---

## 8. Tài liệu liên quan

- Tổng quan Monorepo: [`README.md`](../../README.md)
- Quy chuẩn kiến trúc & quy tắc cho AI Agent: [`AGENTS.md`](../../AGENTS.md)
- Kiến trúc tổng thể & mô hình dữ liệu: [`docs/specs/00-overview.md`](../specs/00-overview.md), [`docs/specs/01-data-model.md`](../specs/01-data-model.md)
- Kế hoạch kiểm thử chi tiết: [`docs/specs/20-test-plan.md`](../specs/20-test-plan.md)
- Đặc tả 7 tính năng cốt lõi (`F01`–`F07`):
  - [`F01-manual-transaction.md`](../specs/features/F01-manual-transaction.md)
  - [`F02-categories-tags.md`](../specs/features/F02-categories-tags.md)
  - [`F03-wallets-transfers.md`](../specs/features/F03-wallets-transfers.md)
  - [`F04-budgets-alerts.md`](../specs/features/F04-budgets-alerts.md)
  - [`F05-reports.md`](../specs/features/F05-reports.md)
  - [`F06-recurring-bills.md`](../specs/features/F06-recurring-bills.md)
  - [`F07-savings-goals.md`](../specs/features/F07-savings-goals.md)

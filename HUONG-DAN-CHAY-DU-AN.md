# Hướng dẫn cài đặt và chạy dự án Quản lý chi tiêu cá nhân

Tài liệu này hướng dẫn cài đặt, kiểm tra mã nguồn và khởi chạy dự án **Quản lý chi tiêu cá nhân** (`specs-pha1-5`), được xây dựng bằng **React Native + Expo (SDK 58) + Expo Router + TypeScript + SQLite (offline-first)**, nhắm nền tảng **Android**.

---

## 1. Cấu trúc thư mục dự án

```text
DA_TOT_NGHIEP_QLCT-main/
└── specs-pha1-5/              # Thư mục mã nguồn chính của ứng dụng Expo
    ├── app/                   # Các màn hình Expo Router (tab, modal, chi tiết)
    ├── src/
    │   ├── core/              # Hàm thuần (tiền VND, ngày ISO, ngân sách, i18n tiếng Việt)
    │   ├── shared/            # Component UI dùng chung, theme, hook
    │   ├── infra/             # SQLite, migration 0001_init, Clock, UUID, thông báo cục bộ
    │   ├── config/            # Composition root, bootstrap, devSeed, catch-up định kỳ
    │   └── modules/           # Các module nghiệp vụ: wallets, transactions, budgets, reports, recurring, goals
    ├── docs/specs/            # Bộ đặc tả chi tiết (00-overview, 01-data-model, F01..F07)
    ├── scripts/               # Kiểm tra luật kiến trúc & ranh giới phụ thuộc
    ├── package.json           # Khai báo script và thư viện
    └── .npmrc                 # Cấu hình legacy-peer-deps=true (bắt buộc giữ lại)
```

---

## 2. Yêu cầu môi trường (làm một lần)

| Thành phần | Yêu cầu | Cách kiểm tra |
|---|---|---|
| **Node.js** | Phiên bản 20 trở lên (đã kiểm chứng trên Node v22.20.0) | `node -v` |
| **npm** | Đi kèm Node.js (đã kiểm chứng trên npm 10.9.3) | `npm -v` |
| **Điện thoại Android** *(khuyến nghị)* | Cài **Expo Go** từ Google Play, cùng mạng Wi-Fi với máy tính | Mở app Expo Go |
| **Hoặc máy ảo Android** *(tùy chọn)* | Android Studio + AVD (Android 13+, bật **USB Debugging** nếu cắm cáp) | `adb devices` |

> **Lưu ý:** Dự án cấu hình `"platforms": ["android"]` trong `specs-pha1-5/app.json` và dùng `expo-sqlite`, `expo-notifications` cho Android, không chạy trực tiếp dạng web thuần.

---

## 3. Cài đặt thư viện

Mở terminal tại thư mục gốc chứa dự án rồi di chuyển vào `specs-pha1-5`:

```powershell
cd specs-pha1-5
npm install
```

- Không xóa tệp `specs-pha1-5/.npmrc` (chứa `legacy-peer-deps=true`), tránh lỗi xung đột peer dependencies khi cài đặt.
- Sau khi cài xong, thư mục `specs-pha1-5/node_modules/` sẽ được tạo.

---

## 4. Kiểm tra chất lượng mã nguồn và bộ test

Trước khi chạy ứng dụng hoặc sau khi chỉnh sửa code, chạy lệnh kiểm tra tổng hợp:

```powershell
npm run check
```

Lệnh này thực thi tuần tự 3 bước:
1. `npm run typecheck` (`tsc --noEmit`): kiểm tra kiểu TypeScript.
2. `npm run check:boundaries` (`tsx scripts/check-boundaries.ts`): kiểm tra 8 luật ranh giới phụ thuộc giữa `core`, `infra`, `shared`, `modules/*` và `app/`.
3. `npm run test`: chạy toàn bộ 721 unit test & SQLite integration test qua `node --import tsx --test`.

Các lệnh chạy riêng lẻ khi cần:
- `npm run typecheck`
- `npm run check:boundaries`
- `npm test`

---

## 5. Khởi chạy dự án

### Cách 1: Chạy qua Expo Go trên điện thoại Android (nhẹ, khuyến nghị)

1. Tại thư mục `specs-pha1-5`, khởi động Metro Bundler:
   ```powershell
   npx expo start
   ```
   *(Nếu không cần kết nối mạng hoặc muốn chạy cục bộ không cần tài khoản Expo, dùng `npx expo start --offline`; nếu điện thoại và máy tính khác mạng Wi-Fi hoặc bị tường lửa chặn, dùng `npx expo start --tunnel`.)*

2. Terminal sẽ khởi chạy **Metro Bundler** tại `http://localhost:8081` và hiển thị **mã QR**.
3. Mở **Expo Go** trên điện thoại Android:
   - Chọn **Scan QR code** để quét mã trên terminal (hoặc chọn **Enter URL manually** và nhập địa chỉ `exp://<IP-máy-tính>:8081`).
   - Chờ khoảng 30–60 giây ở lần đầu để máy tải bundle JavaScript.

### Cách 2: Chạy trên máy ảo Android (Android Emulator) hoặc thiết bị cắm cáp USB

1. Mở máy ảo từ **Android Studio → Device Manager** (hoặc bật **Gỡ lỗi USB** trên điện thoại rồi cắm cáp).
2. Chạy lệnh:
   ```powershell
   npm run android
   ```
   *(tương đương `npx expo start --android`)*

### Cách 3: Đóng gói kiểm thử bundle Android (không cần thiết bị)

Để kiểm tra toàn bộ mã nguồn React Native + Expo Router đóng gói thành bundle Android không lỗi biên dịch:

```powershell
npx expo export --platform android
```

---

## 6. Nạp dữ liệu mẫu & Công cụ phát triển (Dev Tools)

Khi chạy ở chế độ phát triển (`npx expo start`):

- **Lần mở app đầu tiên (màn Chào mừng):** có thể tạo ví đầu tiên thủ công hoặc bấm nút **"Nạp dữ liệu mẫu (dev)"** để nạp sẵn bộ dữ liệu chuẩn (3 ví, 14 giao dịch, 3 ngân sách; đồng hồ giả ghim tại mốc **26/11/2026**).
- **Khi đã vào bên trong app:** vào tab **Thêm → Cài đặt → Công cụ dev** (hoặc chạm 5 lần vào mục **Giới thiệu**) để:
  - Nạp dữ liệu mẫu (khi chưa có ví).
  - Đặt hoặc xóa **đồng hồ giả** (theo định dạng ISO UTC, ví dụ `2026-11-26T03:00:00.000Z`) để kiểm thử kỳ ngân sách, giao dịch định kỳ và mục tiêu tiết kiệm.

---

## 7. Xử lý lỗi thường gặp

| Lỗi / Tình huống | Cách khắc phục |
|---|---|
| `npm install` báo lỗi `ERESOLVE` | Kiểm tra tệp `specs-pha1-5/.npmrc` vẫn còn dòng `legacy-peer-deps=true`. |
| Cổng `8081` đang bị chiếm | Đóng tiến trình Metro cũ hoặc chọn `Y` khi Expo hỏi chuyển cổng khác, hoặc chạy `npx expo start --port 8082`. |
| Điện thoại quét QR không kết nối được | Kiểm tra cùng mạng Wi-Fi, tắt VPN/tường lửa hoặc dùng `npx expo start --tunnel`. |
| Màn hình trắng / lỗi cache Metro | Chạy `npx expo start -c` để xóa cache bundler. |
| Thông báo ngân sách / hóa đơn không hiện trên Expo Go | Expo Go trên Android có giới hạn với thông báo cục bộ và thông báo bị ẩn chủ động khi app đang mở ở tiền cảnh; để kiểm thử thông báo đầy đủ cần build file `.apk` qua EAS Build (`eas build -p android --profile preview`). |

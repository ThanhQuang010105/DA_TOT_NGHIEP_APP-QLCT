# 10 – Điều hướng và giao diện chung

> Tài liệu này dành cho Claude Code. Nó gom mọi thứ dùng chung giữa các tính năng: bản đồ màn hình, route, thanh tab, component dùng chung, định dạng tiền/ngày/phần trăm, câu chữ chuẩn, và đặc tả các màn hình nền (SCR-01..04).
> Quy ước mã: xem `00-overview.md` §4. Quyết định liên quan: `02-decisions.md`.
> Thư viện giao diện/biểu đồ/biểu tượng **chưa chốt** (PRP-04, PRP-05, PRP-11). Mọi component dưới đây mô tả hành vi và props, không gắn với thư viện cụ thể.

---

## 1. Bản đồ màn hình

| Mã | Màn hình | Route (expo-router) | Thuộc | Vào từ |
|---|---|---|---|---|
| SCR-01 | Chào mừng / tạo ví đầu tiên | `app/onboarding.tsx` | Nền | Tự chuyển khi `onboarded != '1'` |
| SCR-02 | Tổng quan (Home) | `app/(tabs)/index.tsx` | Nền | Tab 1 |
| SCR-03 | Menu "Thêm" | `app/(tabs)/more.tsx` | Nền | Tab 5 |
| SCR-04 | Cài đặt | `app/settings/index.tsx` | Nền | SCR-03 |
| SCR-05 | Lỗi khởi động / lỗi migration | `app/_layout.tsx` (render thay cho Stack) | Nền | Khi khởi tạo DB thất bại |
| SCR-10 | Thêm giao dịch | `app/transactions/new.tsx` | F01 | FAB, nút nhanh Chi/Thu ở SCR-02 |
| SCR-11 | Sửa giao dịch | `app/transactions/[id].tsx` | F01 | Chạm 1 dòng ở SCR-12/SCR-31 |
| SCR-12 | Danh sách giao dịch | `app/(tabs)/transactions.tsx` | F01 | Tab 2 |
| SCR-13 | Lọc giao dịch | bottom sheet trong SCR-12 | F01 | Nút lọc ở SCR-12 |
| SCR-20..25 | Hạng mục (SCR-20 danh sách, SCR-21 biểu mẫu), thẻ (SCR-22 danh sách, SCR-23 sửa thẻ), chọn hạng mục (SCR-24) | `app/settings/categories.tsx`, `app/settings/category/[id].tsx`, `app/settings/tags.tsx` | F02 | SCR-03 |
| SCR-30..34 | Ví, chuyển tiền | `app/wallets/index.tsx`, `app/wallets/[id].tsx`, `app/wallets/edit/[id].tsx`, `app/transfer/new.tsx`, `app/transfer/[pairId].tsx` | F03 | SCR-03, SCR-02 |
| SCR-40 | Ngân sách | `app/(tabs)/budgets.tsx` | F04 | Tab 4, thông báo ngân sách |
| SCR-41 | Tạo/sửa ngân sách | `app/budgets/edit.tsx` (modal; tham số `id` tùy chọn) | F04 | SCR-40 |
| SCR-50 | Báo cáo | `app/(tabs)/reports.tsx` | F05 | Tab 3 |
| SCR-60 | Giao dịch định kỳ | `app/recurring/index.tsx` | F06 | SCR-03, SCR-02, thông báo nhắc hóa đơn |
| SCR-61 | Tạo/sửa quy tắc | `app/recurring/edit.tsx` (modal; tham số `id` tùy chọn) | F06 | SCR-60 |
| SCR-62 | "Đã trả" | bottom sheet trong SCR-60 | F06 | SCR-60, thông báo nhắc hóa đơn |
| SCR-70 | Danh sách mục tiêu | `app/goals/index.tsx` | F07 | SCR-03, SCR-02 |
| SCR-71 | Thêm/sửa mục tiêu | `app/goals/edit.tsx` (modal; tham số `id` tùy chọn) | F07 | SCR-70, SCR-72 |
| SCR-72 | Chi tiết mục tiêu | `app/goals/[id].tsx` | F07 | SCR-70 |
| SCR-73 | Nạp / rút | bottom sheet trong SCR-72 | F07 | SCR-72 |

Ghi chú:
- F04, F06, F07 ghi route của SCR-41, SCR-61, SCR-71 là "tạm, chốt ở `10`": bảng này là **bản chốt** cho các màn hình đó.
- Các route trong bảng đã được các file `features/F0x-*.md` dùng đúng như trên. Nếu một file tính năng ghi route khác, **file tính năng thắng** và bảng này phải được sửa theo.
- SCR-41, SCR-61 là route modal (`presentation: 'modal'` trong `Stack.Screen`), không có tab bar.

## 2. Thanh tab dưới (REQ-NAV-01)

5 tab, thứ tự cố định, trên Android:

| # | Nhãn | Biểu tượng (tên chức năng, PRP-04) | Màn hình |
|---|---|---|---|
| 1 | Tổng quan | home | SCR-02 |
| 2 | Giao dịch | list | SCR-12 |
| 3 | Báo cáo | chart | SCR-50 |
| 4 | Ngân sách | wallet-budget | SCR-40 |
| 5 | Thêm | menu | SCR-03 |

Quy tắc:
- **REQ-NAV-02** Nút nổi `+` (FAB) hiện ở tab 1 và tab 2, mở SCR-10. Không hiện ở tab khác.
- **REQ-NAV-03** Chạm lại vào tab đang mở thì cuộn danh sách về đầu (nếu có danh sách).
- **REQ-NAV-04** Nút Back của Android: từ màn hình con quay về màn hình trước; từ tab khác tab 1 quay về tab 1; từ tab 1 thoát app. Màn hình đang có dữ liệu nhập dở (SCR-10, SCR-11, SCR-41, SCR-61 và các form khác) hỏi xác nhận bằng `ConfirmDialog` "Bỏ thay đổi?" nếu người dùng đã sửa gì đó.
- **REQ-NAV-05** Thanh tab ẩn khi bàn phím đang mở.
- SCR-03 (Thêm) là menu danh sách, các mục theo thứ tự:
  1. Ví → SCR-30
  2. Chuyển tiền → SCR-33 (`app/transfer/new.tsx`)
  3. Hạng mục → SCR-20
  4. Thẻ → SCR-22
  5. Giao dịch định kỳ → SCR-60
  6. Mục tiêu tiết kiệm → SCR-70
  7. Cài đặt → SCR-04
  Mỗi mục: biểu tượng, nhãn, mũi tên. Không có số đếm hay huy hiệu ở bản đầu.

## 3. Khởi động và điều hướng gốc

**REQ-NAV-10** Thứ tự khởi động trong `app/_layout.tsx`:
1. Hiện màn hình chờ (splash) trong lúc khởi tạo.
2. Mở SQLite, bật `PRAGMA foreign_keys=ON`, chạy migration. Lỗi → hiện SCR-05, **dừng**, không vào app.
3. Dựng composition root (`src/config/composition.ts`, PRP-10).
4. Đọc `settings.onboarded`. Khác `'1'` → chuyển tới SCR-01 (`router.replace`). Đúng `'1'` → vào tab.
5. Chạy catch-up định kỳ (xem `11-notifications-and-background.md` §5) **không chặn** việc hiện giao diện.
6. Đăng ký lắng nghe thông báo bị chạm (deep link, §4).

**REQ-NAV-11** Chỉ thị khởi tạo phải idempotent: nếu `_layout` render lại, không mở DB hai lần.

## 4. Deep link từ thông báo (REQ-NAV-20)

| Loại thông báo | Dữ liệu (data) | Đích |
|---|---|---|
| Ngân sách chạm ngưỡng/vượt | `{ type:'budget', budgetId }` | SCR-40 (cuộn tới thẻ ngân sách đó nếu còn) |
| Nhắc hóa đơn | `{ type:'bill', ruleId, dueOn }` | SCR-60, mở SCR-62 cho đúng `(ruleId, dueOn)` nếu khoản đó vẫn đang chờ |

Quy tắc:
- Đích không còn tồn tại (ngân sách bị xóa, quy tắc bị xóa/tạm dừng, khoản đã trả) → mở màn hình danh sách tương ứng (SCR-40 / SCR-60), **không báo lỗi**.
- Nếu app đang ở SCR-01 (chưa onboarding) khi chạm thông báo → bỏ qua deep link.
- Chạm thông báo khi app đang tắt hoàn toàn: đợi bước 2–4 của §3 xong rồi mới điều hướng.

## 5. Quy ước giao diện

### 5.1 Chữ và kích thước (REQ-UI-01)
- Cỡ chữ nội dung ≥ 14sp; tiêu đề màn hình 20sp; số tiền lớn ở thẻ tổng quan 24sp.
- Vùng chạm tối thiểu 48×48dp.
- Không phân biệt chỉ bằng màu: mọi trạng thái màu (chi/thu, cảnh báo/vượt) phải có thêm dấu `+`/`-`, chữ hoặc biểu tượng.
- Hỗ trợ cỡ chữ hệ thống lớn: không cắt cụt số tiền; cho phép xuống dòng ở nhãn, **không** xuống dòng ở số tiền (thu nhỏ tối đa 85% rồi mới rút gọn bằng `…` ở nhãn).

### 5.2 Màu theo ngữ nghĩa (REQ-UI-02)
Dùng tên token, giá trị cụ thể chọn khi quyết định PRP-05. Token tối thiểu: `income`, `expense`, `transfer`, `warning`, `danger`, `success`, `muted`, `surface`, `background`, `onSurface`, `primary`.
- Thu = `income`, chi = `expense`, chuyển tiền = `transfer`.
- Ngân sách: bình thường = `primary`, cảnh báo (≥80%) = `warning`, vượt = `danger`.
- Mục tiêu đạt = `success`.

### 5.3 Trạng thái chung (REQ-UI-03)
Mọi màn hình có dữ liệu bất đồng bộ phải xử lý đủ 4 trạng thái:
1. **Đang tải**: `Skeleton` (không dùng vòng quay toàn màn hình cho danh sách).
2. **Rỗng**: `EmptyState` có biểu tượng, một dòng giải thích, một nút hành động chính.
3. **Lỗi**: `ErrorState` có nội dung từ `AppError.message`, nút "Thử lại".
4. **Có dữ liệu**.

Câu chữ rỗng/lỗi của từng màn hình nằm trong file tính năng. Nếu file tính năng không nêu, dùng câu mặc định ở §7.

### 5.4 Phản hồi sau thao tác (REQ-UI-04)
- Thao tác thành công, đảo ngược được (xóa mềm giao dịch, xóa ngân sách…) → `Snackbar` có nút **Hoàn tác**, hiển thị **5 giây**, một lúc chỉ một Snackbar (cái mới thay cái cũ).
- Thao tác thành công, không đảo ngược → Snackbar không nút, 3 giây.
- Lỗi nghiệp vụ gắn với trường (`AppError.field`/`fields`) → hiện ngay dưới trường, **không** dùng Snackbar.
- Lỗi khác → Snackbar lỗi 5 giây, không tự thoát màn hình.

### 5.5 Form (REQ-UI-05)
- Nút "Lưu" bị vô hiệu hóa khi đang gửi (chống chạm hai lần). Khi `Result` trả về lỗi thì mở lại.
- Validate ở tầng `logic`; UI chỉ hiển thị. UI không tự kiểm tra thêm quy tắc nghiệp vụ nào.
- Lỗi hiện khi bấm Lưu, sau đó cập nhật theo từng lần sửa trường. Không báo lỗi khi người dùng chưa chạm vào trường.
- Mọi form có nhập dở khi thoát phải hỏi xác nhận (REQ-NAV-04).

## 6. Định dạng hiển thị (REQ-FMT)

Các hàm này là hàm thuần trong `src/core/` (không phụ thuộc React), theo bố cục ở `00-overview.md` §5.8: tiền và phần trăm ở `core/money.ts`, ngày ở `core/date.ts`. Tên đã có trong các file tính năng: `formatVnd`, `formatSignedVnd`, `parseAmountText`, `addDays`, `addMonthsClamped`, `daysBetween`, `startOfWeek`, `startOfMonth`, `endOfMonth`. **Tên mới do tài liệu này đặt** (chưa có ở file tính năng): `isIsoDate`, `endOfWeek`, `formatDate`, `formatDayMonth`, `weekdayLabel`, `monthLabel`, `weekLabel`, `formatTenths`. Giá trị trong bảng đã chạy thử bằng script (`/home/claude/work/fmt.js`); đó là **bộ vector chuẩn** cho TC-GLB.

### 6.1 Tiền (REQ-FMT-01)
- Dấu chấm ngăn nghìn, hậu tố `đ`, không có khoảng trắng.
- `formatVnd(n)`: số âm có dấu `-` phía trước.
- `formatSignedVnd(kind, n)`: chi và chuyển đi → `-`, thu và chuyển đến → `+`; `n` luôn là số dương.

| Gọi | Kết quả |
|---|---|
| `formatVnd(1234567)` | `1.234.567đ` |
| `formatVnd(0)` | `0đ` |
| `formatVnd(-100000)` | `-100.000đ` |
| `formatVnd(999)` | `999đ` |
| `formatVnd(99999999999)` | `99.999.999.999đ` |
| `formatSignedVnd('expense', 50000)` | `-50.000đ` |
| `formatSignedVnd('income', 8000000)` | `+8.000.000đ` |
| `formatSignedVnd('transfer_out', 1000000)` | `-1.000.000đ` |

### 6.2 Nhập tiền (REQ-FMT-02) – `parseAmountText(text)`
- Dấu chấm và dấu phẩy ngăn nghìn đều được chấp nhận (`"50,000"` → `50000`, TC-F01-02); bỏ mọi ký tự không phải chữ số; bỏ số 0 đứng đầu; chuỗi rỗng sau khi lọc → `null`.
- Khi gõ, `MoneyInput` hiển thị lại có dấu chấm ngăn nghìn.
- Giới hạn trên và dưới do `logic` kiểm tra (xem `00-overview.md` REQ-GLB), **không** do `parseAmountText`.

| Gọi | Kết quả |
|---|---|
| `parseAmountText('50.000')` | `50000` |
| `parseAmountText('007')` | `7` |
| `parseAmountText('0')` | `0` |
| `parseAmountText('abc')` | `null` |
| `parseAmountText('')` | `null` |
| `parseAmountText('100000000000')` | `100000000000` |

### 6.3 Ngày (REQ-FMT-03)
- Lưu `YYYY-MM-DD`; hiển thị `DD/MM/YYYY`; rút gọn `DD/MM` khi cùng năm hiện tại và ngữ cảnh đủ rõ.
- Thứ trong tuần theo bảng: Thứ Hai, Thứ Ba, Thứ Tư, Thứ Năm, Thứ Sáu, Thứ Bảy, Chủ nhật.
- Nhãn tháng: `Tháng M/YYYY` (không đệm 0).
- Nhãn tuần: `DD/MM – DD/MM/YYYY`.
- Nhóm theo ngày trong SCR-12: tiêu đề `Hôm nay`, `Hôm qua`, còn lại `{Thứ}, DD/MM/YYYY`.

| Gọi | Kết quả |
|---|---|
| `formatDate('2026-11-05')` | `05/11/2026` |
| `formatDayMonth('2026-11-05')` | `05/11` |
| `weekdayLabel('2026-11-26')` | `Thứ Năm` |
| `weekdayLabel('2026-11-29')` | `Chủ nhật` |
| `weekdayLabel('2026-11-23')` | `Thứ Hai` |
| `monthLabel('2026-11-26')` | `Tháng 11/2026` |
| `weekLabel('2026-11-23','2026-11-29')` | `23/11 – 29/11/2026` |

### 6.4 Phần trăm (REQ-FMT-04)
- Phần trăm ngân sách: số nguyên, `floor` (xem F04).
- Tỷ trọng báo cáo: lưu dạng phần mười (tenths), hiển thị một chữ số thập phân, dấu phẩy.

| Gọi | Kết quả |
|---|---|
| `formatTenths(615)` | `61,5%` |
| `formatTenths(1000)` | `100,0%` |
| `formatTenths(77)` | `7,7%` |

### 6.5 Hàm ngày lõi (REQ-FMT-05)
Đây là hàm dùng cho mọi tính toán định kỳ, ngân sách, mục tiêu. Bộ vector đã chạy thử:

| Hàm | Đầu vào | Kết quả |
|---|---|---|
| `isIsoDate` | `2026-2-3`, `26/11/2026`, `2026-13-01`, `2026-00-10`, `2026-04-31` | tất cả `false` |
| `isIsoDate` | `2000-01-01` | `true` |
| `addDays` | `2026-11-30`, +1 | `2026-12-01` |
| `addDays` | `2026-03-01`, −1 | `2026-02-28` |
| `addDays` | `2028-02-28`, +1 | `2028-02-29` |
| `addDays` | `2026-12-31`, +366 | `2028-01-01` |
| `addMonthsClamped` (kẹp cuối tháng) | `2026-01-31`, +1 | `2026-02-28` |
| `addMonthsClamped` | `2028-01-31`, +1 | `2028-02-29` |
| `addMonthsClamped` | `2026-11-30`, +3 | `2027-02-28` |
| `addMonthsClamped` | `2026-11-26`, −12 | `2025-11-26` |
| `addMonthsClamped` | `2026-03-31`, −1 | `2026-02-28` |
| `addMonthsClamped` | `2026-05-31`, +12 | `2027-05-31` |
| `startOfWeek` (thứ Hai) | `2026-11-26` / `2026-11-29` / `2026-03-01` | `2026-11-23` / `2026-11-23` / `2026-02-23` |
| `endOfWeek` | `2026-11-29` / `2026-11-23` | `2026-11-29` / `2026-11-29` |
| `startOfMonth`, `endOfMonth` | `2026-02-14` | `2026-02-01`, `2026-02-28` |
| `endOfMonth` | `2028-02-14` / `2026-12-31` / `2026-04-30` | `2028-02-29` / `2026-12-31` / `2026-04-30` |
| `daysBetween(a,b)` | (`2026-11-23`,`2026-11-26`) | `3` |
| `daysBetween` | (`2026-11-26`,`2026-11-23`) | `-3` |
| `daysBetween` | (`2026-12-30`,`2027-01-02`) | `3` |
| `daysBetween` | (`2028-02-28`,`2028-03-01`) | `2` |
| `daysBetween` | cùng ngày | `0` |

Ghi chú: `addMonthsClamped` dùng chung cho F06 và F07. `validateIsoDateForEntry` của F01 (kiểm ngày khi nhập, có `today`) dựa trên `isIsoDate` và giữ nguyên bảng TC-F01-21..28.

## 7. Câu chữ chuẩn (REQ-COPY)

Toàn bộ chữ trên giao diện là **tiếng Việt**. Mọi chuỗi nằm trong `src/core/i18n/vi.ts` (một object, khóa phẳng). Không viết cứng chuỗi trong component (PRP: i18n chưa làm; chỉ gom chuỗi một chỗ).

| Khóa | Nội dung |
|---|---|
| `common.save` | Lưu |
| `common.cancel` | Hủy |
| `common.delete` | Xóa |
| `common.edit` | Sửa |
| `common.undo` | Hoàn tác |
| `common.retry` | Thử lại |
| `common.close` | Đóng |
| `common.today` | Hôm nay |
| `common.yesterday` | Hôm qua |
| `common.discardTitle` | Bỏ thay đổi? |
| `common.discardBody` | Những gì bạn vừa nhập sẽ không được lưu. |
| `common.discardConfirm` | Bỏ |
| `common.discardKeep` | Tiếp tục sửa |
| `common.loadError` | Không tải được dữ liệu. |
| `common.saveError` | Không lưu được. Hãy thử lại. |
| `common.unknownError` | Đã có lỗi xảy ra. |
| `empty.default` | Chưa có dữ liệu. |

Quy tắc viết:
- Xưng hô trung tính, không dùng "bạn" liên tiếp; ưu tiên câu ngắn dạng mệnh lệnh nhẹ ("Thêm giao dịch đầu tiên").
- Không dùng thuật ngữ kỹ thuật (SQL, ID, null, lỗi hệ thống) trong chuỗi hiển thị cho người dùng.
- `AppError.message` do `logic` trả về đã là tiếng Việt, hiển thị trực tiếp.

## 8. Component dùng chung (REQ-CMP)

Thư mục: `src/core/ui/` cho component không biết nghiệp vụ; `WalletPicker` do module `wallets` và `CategoryPicker` do module `transactions` (hạng mục và thẻ thuộc `transactions`) export qua `index.ts` (quy tắc phụ thuộc 4: UI chỉ dùng API công khai).

| Component | Props chính | Hành vi bắt buộc | Dùng ở |
|---|---|---|---|
| `MoneyInput` | `value: Vnd\|null`, `onChange`, `error?`, `label` | Bàn phím số; tự thêm dấu chấm; dùng `parseAmountText`; không cho dán chữ | SCR-10/11/33, F04, F06, F07 |
| `DateField` | `value: 'YYYY-MM-DD'`, `onChange`, `min?`, `max?`, `quick?: ('today'\|'yesterday')[]` | Hiện `DD/MM/YYYY`; chip "Hôm nay/Hôm qua"; chọn ngày qua bộ chọn (PRP-11) | SCR-10/11/33, F06, F07 |
| `WalletPicker` | `value`, `onChange`, `exclude?`, `includeArchived?` | Danh sách ví đang dùng, hiển thị số dư; mặc định không hiện ví đã lưu trữ | SCR-10/11/33, F06 |
| `CategoryPicker` | `kind: 'expense'\|'income'`, `value`, `onChange` | Chỉ hiện hạng mục đúng loại, đang dùng; sắp theo tiếng Việt (DEC-41) | SCR-10/11, F04, F06 |
| `ProgressBar` | `percent`, `tone: 'primary'\|'warning'\|'danger'\|'success'` | Giới hạn hiển thị 0–100%; có nhãn chữ kèm thanh (không chỉ màu) | F04, F07 |
| `Chip` | `label`, `selected`, `onPress`, `onRemove?` | Vùng chạm 48dp | Bộ lọc, thẻ, chọn nhanh |
| `EmptyState` | `icon`, `message`, `actionLabel?`, `onAction?` | Căn giữa, một hành động chính | Mọi danh sách |
| `ErrorState` | `message`, `onRetry` | Nút "Thử lại" | Mọi màn hình tải dữ liệu |
| `Skeleton` | `lines`, `height` | Không nhấp nháy quá 1,2 giây/chu kỳ | Mọi danh sách |
| `Snackbar` | `message`, `actionLabel?`, `onAction?`, `durationMs` | Mặc định 5000ms khi có Hoàn tác; một cái một lúc | Toàn app |
| `ConfirmDialog` | `title`, `body`, `confirmLabel`, `cancelLabel`, `destructive?` | Nút huỷ ở bên trái; nút nguy hiểm dùng `danger` | Xóa, bỏ thay đổi |
| `BottomSheet` | `visible`, `onClose`, `children` | Kéo xuống hoặc Back để đóng; không đóng khi đang gửi | SCR-13, SCR-62 |
| `AmountText` | `kind`, `value` | Dùng `formatSignedVnd` + token màu + dấu | Mọi chỗ hiển thị tiền theo loại |
| `SectionHeader` | `title`, `action?` | Tiêu đề phần + liên kết "Xem tất cả" | SCR-02 |

Quy tắc chung:
- Component không gọi `logic`/`data`. Dữ liệu và hành vi đi vào qua props hoặc hook của module.
- Mọi component có `testID` ổn định theo mẫu `{tên-component}-{vai trò}` (ví dụ `money-input-amount`) để kiểm thử thủ công và tự động sau này.

## 9. Màn hình nền

### SCR-01 – Chào mừng và tạo ví đầu tiên (REQ-NAV-30..33)

Mục đích: người dùng mới có ví đầu tiên để ghi giao dịch trong vòng 20 giây.

- Nội dung: tiêu đề "Chào mừng", một dòng giới thiệu, trường **Tên ví** (mặc định điền `Tiền mặt`), trường **Số dư ban đầu** (`MoneyInput`, mặc định `0`), nút **Bắt đầu**.
- Bấm Bắt đầu: gọi `WalletsApi` tạo ví (loại tiền mặt); đồng thời đặt `default_wallet_id` = ví vừa tạo; sau đó ghi `onboarded = '1'`; rồi `router.replace('/(tabs)')`.
- **Ba việc trên chạy trong một transaction SQL**: nếu một bước lỗi thì không bước nào được ghi, người dùng ở lại SCR-01 và thấy `common.saveError`.
- Không có nút "Bỏ qua": app cần ít nhất một ví để ghi giao dịch.
- Nếu tên ví rỗng/trùng → lỗi gắn trường theo quy tắc F03.
- Nếu `onboarded != '1'` nhưng đã có ví (dữ liệu từ lần cài trước bị lỗi giữa chừng) → vẫn hiện SCR-01 nhưng điền sẵn tên ví đầu tiên, chỉ ghi `onboarded` và `default_wallet_id`; **không** tạo thêm ví.
- Nút Back ở SCR-01 thoát app.

Kiểm thử gợi ý: TC-NAV-01..06 (xem `20-test-plan.md` §6).

### SCR-02 – Tổng quan (REQ-HOME-01..12)

Mục đích: một màn hình trả lời "Tháng này mình đang thế nào?" mà không cần mở màn khác.

Bố cục từ trên xuống, tất cả đọc từ API công khai của các module, **không** truy vấn SQL trực tiếp:

1. **Thẻ tổng số dư** – `Tổng số dư` = tổng số dư các ví đang dùng (`WalletsApi`); chạm → SCR-30.
2. **Thẻ tháng này** – tên tháng, `Thu`, `Chi`, `Còn lại = Thu − Chi` (có thể âm, hiện dấu `-`). Chuyển tiền **không** tính vào thu/chi (DEC liên quan ở `00-overview.md`). Chạm → SCR-50.
3. **Hai nút nhanh** `− Chi` và `+ Thu` mở SCR-10 với loại đã chọn sẵn.
4. **Ngân sách cần chú ý** – tối đa 3 ngân sách đang ở mức *warn* hoặc *over* của kỳ hiện tại, sắp xếp: vượt trước, rồi theo % giảm dần. Mỗi dòng: tên hạng mục, `ProgressBar`, `đã chi / hạn mức`. Rỗng thì **ẩn cả khối**. Chạm một dòng hoặc "Xem tất cả" → SCR-40.
5. **Hóa đơn sắp đến** – tối đa 3 mục từ `listDue` rồi `listUpcoming` (đến hạn trước, sau đó sắp đến, tối đa 7 ngày tới), mỗi dòng: tên, số tiền, ngày hạn, nhãn "Đến hạn"/"Còn N ngày". Rỗng thì ẩn khối. Chạm → SCR-60.
6. **Giao dịch gần đây** – 5 giao dịch mới nhất (theo ngày giảm dần, rồi thời điểm tạo giảm dần), không gồm giao dịch đã xóa mềm. Chạm một dòng → SCR-11; "Xem tất cả" → SCR-12. Rỗng → `EmptyState` "Chưa có giao dịch. Chạm + để thêm giao dịch đầu tiên."
7. FAB `+` (REQ-NAV-02).

Quy tắc:
- **REQ-HOME-10** Số liệu "tháng này" tính theo `Clock.today()` (UTC+7) và nút nhanh luôn dùng ngày hôm nay.
- **REQ-HOME-11** Màn hình tự làm mới khi quay lại (focus) và khi bất kỳ module nào gọi `onChanged`. Không dùng polling.
- **REQ-HOME-12** Mỗi khối tải độc lập; một khối lỗi chỉ hiện `ErrorState` nhỏ trong khối đó, các khối khác vẫn hiển thị.
- Số liệu trên SCR-02 phải khớp **từng đồng** với SCR-50 và SCR-40 cho cùng kỳ; đây là tiêu chí chấp nhận AC-NAV-04.

### SCR-03 – Menu "Thêm"
Xem §2. Không có logic riêng.

### SCR-04 – Cài đặt (REQ-SET-01..06)

| Mục | Điều khiển | Khóa `settings` | Ghi chú |
|---|---|---|---|
| Cảnh báo ngân sách | Công tắc | `budget_alerts_enabled` | Mặc định bật (`'1'`). Tắt thì F04 vẫn tính cảnh báo trên màn hình nhưng **không** gửi thông báo hệ thống |
| Nhắc hóa đơn | Công tắc | `bill_reminders_enabled` | Mặc định bật. Đổi → gọi lại `ReminderScheduler.replaceAll` |
| Giờ nhắc | Bộ chọn giờ 0–23 | `reminder_hour` | Mặc định 9. Đổi → lập lại lịch nhắc. Chỉ hiện khi "Nhắc hóa đơn" bật |
| Hạng mục | Liên kết | – | → SCR-20 |
| Thẻ | Liên kết | – | → SCR-22 |
| Giới thiệu | Dòng thông tin | – | Phiên bản app (`expo-constants`), không có liên kết ngoài |

- **REQ-SET-05** Lần đầu bật bất kỳ công tắc thông báo nào mà chưa có quyền `POST_NOTIFICATIONS` → xin quyền (xem `11-notifications-and-background.md` §3). Bị từ chối → công tắc **vẫn lưu giá trị bật** nhưng hiện dòng cảnh báo "Thông báo đang bị tắt trong cài đặt máy" kèm nút mở cài đặt hệ thống.
- **REQ-SET-06** Mọi thay đổi lưu ngay (không có nút Lưu). Lỗi ghi → hoàn lại công tắc và hiện Snackbar `common.saveError`.
- Không có đăng nhập, đồng bộ, xuất/nhập dữ liệu ở bản này (ngoài phạm vi 7 tính năng cơ bản).

### SCR-05 – Lỗi khởi động (REQ-NAV-40)
- Hiện khi mở DB hoặc chạy migration thất bại.
- Nội dung: tiêu đề "Không mở được dữ liệu", một đoạn giải thích ngắn, nút **Thử lại** (chạy lại bước 2 của §3). Thông tin kỹ thuật (mã lỗi) chỉ hiện trong dòng nhỏ để người dùng đọc cho nhóm.
- **Không** có nút xóa dữ liệu hay tạo DB mới: tránh mất dữ liệu do bấm nhầm.

## 10. Quy tắc đặt tên route và tham số

- Tham số route luôn là chuỗi; hook của màn hình chịu trách nhiệm ép kiểu và kiểm tra. Tham số không hợp lệ → `router.back()` kèm Snackbar "Không tìm thấy dữ liệu".
- SCR-12 nhận tham số lọc `filter` là JSON của `TransactionFilter` đã mã hóa (`encodeURIComponent(JSON.stringify(...))`) để các màn hình khác (F02, F03, F05) có thể liên kết sâu vào danh sách đã lọc.
- Không truyền đối tượng lớn qua route; chỉ truyền id và bộ lọc.

## 11. Tiêu chí chấp nhận (AC-NAV)

| Mã | Tiêu chí |
|---|---|
| AC-NAV-01 | Cài mới, mở app: thấy SCR-01; tạo ví xong vào được SCR-02 và `onboarded='1'`. Mở lại app: vào thẳng SCR-02 |
| AC-NAV-02 | 5 tab đúng thứ tự, đúng nhãn; FAB chỉ ở tab 1 và 2 |
| AC-NAV-03 | Chạm thông báo ngân sách và thông báo hóa đơn mở đúng đích, kể cả khi app đang tắt |
| AC-NAV-04 | Với cùng dữ liệu, `Thu`, `Chi` ở SCR-02 bằng SCR-50 của tháng hiện tại và `đã chi` ở SCR-02 bằng SCR-40 |
| AC-NAV-05 | Nút Back hoạt động theo REQ-NAV-04; form có nhập dở luôn hỏi xác nhận |
| AC-NAV-06 | Lỗi migration giả lập hiện SCR-05 và không vào được app |
| AC-NAV-07 | Mọi số tiền hiển thị khớp bộ vector §6.1; ngày khớp §6.3 |
| AC-NAV-08 | Tắt "Nhắc hóa đơn" thì không còn thông báo hóa đơn nào được lên lịch |

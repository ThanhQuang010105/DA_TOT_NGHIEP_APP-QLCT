# Quy chuẩn Màu sắc, Thanh điều hướng & Bố cục (`qlct-ui-layout`)

> **Quy tắc bất biến:** Mọi màu giao diện lấy từ `colors` / `toneColor` trong `src/shared/theme.ts`; màu định danh ví và hạng mục lấy từ `COLOR_PALETTE` trong `src/core/palette.ts`. Tuyệt đối không viết mã màu hex/rgb/rgba/hsl thô vào màn hình hay component (`npm run check:ui-tokens` sẽ chặn tự động).

---

## 1. Các thanh cố định & Điều hướng (`app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `TabHeader.tsx`, `Fab.tsx`)

### 1.1. Bottom Tab Bar (`app/(tabs)/_layout.tsx`)
- **Cấu trúc 5 tab cố định (`REQ-NAV-01`):**
  1. `index` — `t('nav.tab.home')` — icon `'dashboard'` (SCR-02 Tổng quan)
  2. `transactions` — `t('nav.tab.transactions')` — icon `'receipt-long'` (SCR-12 Giao dịch)
  3. `reports` — `t('nav.tab.reports')` — icon `'bar-chart'` (SCR-50 Báo cáo)
  4. `budgets` — `t('nav.tab.budgets')` — icon `'account-balance-wallet'` (SCR-40 Ngân sách)
  5. `more` — `t('nav.tab.more')` — icon `'more-horiz'` (SCR-03 Tiện ích / Thêm)
- **Hành vi:** `backBehavior="initialRoute"` (`REQ-NAV-04`), `headerShown: false`, `tabBarHideOnKeyboard: true` (`REQ-NAV-05`), mỗi tab gắn `tabBarButtonTestID="tab-<name>"`.
- **Styling thanh tab:**
  - Nền `colors.surface`, chiều cao `68`, `paddingTop: 6`, `paddingBottom: 8`, viền trên mảnh `StyleSheet.hairlineWidth` màu `colors.surfaceContainerHigh`, `elevation: 8`, nhãn `fontSize: 11`, `fontWeight: '700'`.
  - Màu tab đang chọn (`tabBarActiveTintColor`): `colors.primaryStrong`; icon bọc trong viên thuốc nền `colors.secondaryContainer` (`width: 56`, `height: 30`, `borderRadius: 15`).
  - Màu tab không chọn (`tabBarInactiveTintColor`): `colors.muted`.

### 1.2. Top Header (`TabHeader.tsx` & Stack Header trong `app/_layout.tsx`)
- **Màn hình thuộc 5 Tab chính:** Đặt `<TabHeader title="..." subtitle?="..." right?={...} />` ở đầu màn hình:
  - Tự cộng vùng an toàn phía trên (`paddingTop: insets.top + 10`), `paddingHorizontal: space.md`, `paddingBottom: 10`, nền `colors.background`.
  - Chỉ truyền `subtitle` khi thật sự mang thông tin ngữ cảnh (ví dụ ở Tổng quan hoặc Tiện ích); không lặp lại tên ứng dụng trên mọi tab.
  - Khe `right` dùng cho nút lọc (`tune`), nút đồng bộ nhanh hoặc pill `+ Thêm` (như ở Tab Ngân sách).
- **Màn hình con & Modal trên Stack (`app/_layout.tsx`):**
  - Mặc định Stack gốc để `headerShown: false`, `contentStyle: { backgroundColor: colors.background }`.
  - Route con bật tiêu đề qua `<Stack.Screen options={{ headerShown: true, title: '...', presentation: 'modal' /* cho SCR-41, SCR-61, SCR-71 */ }} />` với nền `colors.background`, `headerShadowVisible: false`, chữ `colors.onSurface`.

### 1.3. Nút hành động nổi `Fab` (`src/shared/ui/Fab.tsx`)
- **Phạm vi hiển thị (`REQ-NAV-02`):** Chỉ đặt ở Tab 1 (`app/(tabs)/index.tsx`) và Tab 2 (`TransactionListScreen.tsx` khi `showFab !== false`) để mở `/transactions/new`.
- **Thông số thiết kế:** Squircle `56×56`dp, `borderRadius: 18`, `right: 16`, `bottom: 18`, nền `colors.primary`, icon `'add'` cỡ `28` màu `colors.onPrimary`, bóng màu `colors.primaryStrong`.

---

## 2. Hệ màu ngữ nghĩa Modern Fintech (`src/shared/theme.ts`)

### 2.1. Bề mặt, Nền Slate sạch & Hero Emerald
- `colors.background`: nền tổng thể xám lạnh sáng của mọi màn hình.
- `colors.surface`: nền trắng tinh của `Card`, `ListRow`, thanh Tab, ô nhập liệu, nắp chọn của `Segmented`, `BottomSheet` và `ConfirmDialog`.
- `colors.primaryHero`, `colors.onPrimaryMuted`, `colors.onPrimaryGlass`: bộ ba chuyên dụng cho **thẻ Hero Tổng số dư** (nền Emerald trầm sang trọng, nhãn phụ trắng mờ và huy hiệu bán trong suốt).
- `colors.surfaceContainerLow` / `colors.surfaceContainer` / `colors.surfaceContainerHigh` / `colors.surfaceContainerHighest`: các cấp bề mặt trung tính cho rãnh `Segmented`, rãnh `ProgressBar`, nền ô thống kê phụ, đường gióng biểu đồ, viền mảnh quanh `Card` (`colors.surfaceContainerHigh`) và vạch ngăn giữa các dòng trong cùng một nhóm (`colors.surfaceContainerHighest`).
- `colors.border` & `colors.outline`: viền ô nhập liệu và màu chữ gợi ý (`placeholderTextColor`), bộ đếm ký tự, mũi tên phụ hoặc mảng "Còn lại" trên biểu đồ Donut.
- `colors.overlay`, `colors.inverseSurface`, `colors.inverseOnSurface`: lớp phủ mờ `Modal` và nền/chữ `Snackbar`.

### 2.2. Chữ & Cặp màu Container Thông báo (`Banner` & Pill)
- `colors.onSurface`: chữ chính sắc nét; `colors.muted`: chữ phụ phân tách rõ với chữ chính; `colors.primaryStrong`: chữ liên kết, tiêu đề nhấn, tab đang chọn.
- **4 cặp Container chuẩn cho `<Banner />` và huy hiệu trạng thái (thay thế hoàn toàn màu viết cứng):**
  - Lỗi / Nguy hiểm (`danger`): nền `colors.errorContainer` + chữ/icon `colors.onErrorContainer` (hoặc `colors.error`).
  - Cảnh báo (`warning` — sắp hết ngân sách ≥80%, ngoại tuyến, số dư âm): nền vàng hổ phách nhạt `colors.warningContainer` + chữ/icon `colors.onWarningContainer` (thanh tiến độ dùng `colors.warning`).
  - Thông tin / Đồng bộ (`info`): nền xanh da trời nhạt `colors.tertiaryFixed` + chữ/icon `colors.onTertiaryFixed`.
  - Tích cực / Gợi ý (`success` / chọn lọc): nền bạc hà nhạt `colors.secondaryContainer` + chữ/icon `colors.onSecondaryContainer` / `colors.primaryStrong`.

---

## 3. Màu nghiệp vụ tài chính & Quy tắc Bảng màu (`theme.ts` & `palette.ts`)

| Nghiệp vụ | Token màu & Component chuẩn | Quy tắc hiển thị kèm dấu/nhãn (`REQ-UI-01`, `REQ-UI-02`) |
|---|---|---|
| **Thu nhập (`income`)** | `colors.income` (biểu tượng nút nhanh dùng nền `colors.secondaryContainer`) | Luôn kèm dấu `+` hoặc icon hướng lên (`<AmountText kind="income" ... />`). |
| **Chi tiêu (`expense`)** | `colors.expense` (cột biểu đồ so sánh dùng `colors.chartExpense`; nút nhanh dùng nền `colors.errorContainer`) | Luôn kèm dấu `-` / `−` hoặc icon hướng xuống (`<AmountText kind="expense" ... />`). |
| **Chuyển khoản (`transfer`)** | `colors.transfer` (nền phụ `colors.tertiaryFixed`); khi xem lịch sử của 1 ví cụ thể: chuyển đi dùng `colors.expense` (`−`), chuyển đến dùng `colors.income` (`+`) | Biểu tượng `'swap-horiz'`, ghi rõ `Ví nguồn → Ví đích`. |
| **Ngân sách (`budgets`)** | `<ProgressBar tone={...} />` qua `toneColor`: bình thường = `'primary'` (`colors.primary`), sắp hết ≥80% = `'warning'` (`colors.warning` + pill `colors.warningContainer`), vượt >100% = `'danger'` (`colors.error` + pill `colors.errorContainer`) | Luôn hiển thị phần trăm và `đã chi / hạn mức` kèm pill chữ trạng thái. |
| **Mục tiêu tiết kiệm (`goals`)** | Đang tích = `tone="primary"`; hoàn thành = `tone="success"` (`colors.success`); quá hạn = `tone="danger"` | Kèm số tiền cần để dành mỗi kỳ và số ngày còn lại. |
| **Ví & Hạng mục (`palette.ts`)** | Chọn từ `COLOR_PALETTE` (15 màu) qua `<ColorPicker />`, kiểm chuẩn bằng `normalizeColor(s)`. Biểu tượng hạng mục lấy từ `ICON_KEYS` (27 khóa) qua `<IconGrid />` và `categoryIcon(key)`. | Hiển thị bằng `<IconBadge />` dáng squircle bo mềm. |

---

## 4. Layout, Spacing, Tabular Numerals & Vùng an toàn

- **Thang khoảng cách (`space` & `sizes`):** đệm ngang chuẩn của màn hình và thẻ là `space.md` (`16`), khoảng cách giữa các phân đoạn trên Home là `20`–`24` (`space.lg`), vùng chạm tối thiểu `sizes.minTouch` (`48`dp), bo góc ô nhập `sizes.radius` (`12`), bo góc thẻ `sizes.radiusCard` (`16`), bo góc Hero Card `20`.
- **Chữ số thẳng cột (`tabular`):** Mọi số tiền, ngày ngắn và tỷ lệ `%` phải gắn `...tabular` (`fontVariant: ['tabular-nums']`) kết hợp `numberOfLines={1}` và `adjustsFontSizeToFit` (`minimumFontScale={0.75..0.85}`).
- **Safe Area & Đệm đáy tránh `Fab`:**
  - Màn hình biểu mẫu Stack dùng `<Screen footer={...}>` (tự cộng `insets.bottom`).
  - Màn hình có `<Fab />` chừa `paddingBottom: 92` (`FlatList`) hoặc `paddingBottom: 104` (`ScrollView`) để nút nổi không che nội dung cuối.

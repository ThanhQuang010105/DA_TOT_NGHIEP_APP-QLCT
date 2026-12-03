# Danh mục Component UI dùng chung (`src/shared/` & Pickers nghiệp vụ)

> Luôn ưu tiên nhập component từ `@/shared/ui` và `@/shared/Icon` thay vì tự dựng lại bằng primitive của `react-native`.

---

## 1. Biểu tượng (`src/shared/Icon.tsx` & `src/shared/icons.ts`)

| Thành phần / Hàm | Nguồn import | Công dụng & Props / Chữ ký chính |
|---|---|---|
| `Icon` | `@/shared/Icon` | Vẽ biểu tượng `MaterialIcons` (`@expo/vector-icons`). Props: `{ name: IconName; size?: number; color?: string }` (mặc định `size = 24`). |
| `categoryIcon(key)` | `@/shared/icons` | Ánh xạ 1 trong 27 khóa `ICON_KEYS` của hạng mục (`src/core/palette.ts`) sang `IconName` Material (rơi về `'more-horiz'` nếu lạ). |
| `walletTypeIcon(type)` | `@/shared/icons` | Trả `IconName` cho loại ví (`'cash' \| 'bank' \| 'e_wallet'` ➔ `'payments' \| 'account-balance' \| 'smartphone'`). |

---

## 2. Bố cục, Điều hướng & Thành phần cơ bản (`src/shared/ui/`)

| Component / Hook | Nguồn gốc | Công dụng | Props / Tham số chính |
|---|---|---|---|
| `Screen` | `basic.tsx` | Khung màn hình nền `colors.background`, bọc `KeyboardAvoidingView` + `ScrollView` (tắt được) và thanh `footer` cố định đáy có `SafeArea` cho màn hình biểu mẫu/Stack. | `{ children; footer?: ReactNode; scroll?: boolean; testID?: string }` |
| `TabHeader` | `TabHeader.tsx` | Thanh tiêu đề gọn sắc nét cho 5 màn hình Tab (hỗ trợ `subtitle` ngữ cảnh tùy chọn và khe công cụ `right`, tự cộng `insets.top`). | `{ title: string; subtitle?: string; right?: ReactNode }` |
| `Fab` | `Fab.tsx` | Nút nổi `+` dáng squircle góc dưới phải (56×56dp), chỉ dùng ở Tab 1 và Tab 2 (`REQ-NAV-02`). | `{ onPress: () => void; testID?: string }` |
| `Card` | `basic.tsx` | Thẻ nền `colors.surface`, bo góc `sizes.radiusCard`, viền mảnh `colors.surfaceContainerHigh` + `shadow`; tự bọc `Pressable` có hiệu ứng nhấn nếu truyền `onPress`. | `{ children; onPress?: () => void; testID?: string }` |
| `Banner` | `basic.tsx` | Hộp thông báo ngữ nghĩa có biểu tượng chuẩn cho lỗi đầu form (`danger`), cảnh báo số dư âm/quyền thông báo (`warning`), thông tin (`info`) và gợi ý tích lũy (`success`). | `{ text: string; tone?: 'danger' \| 'warning' \| 'info' \| 'success'; icon?: IconName; testID?: string }` |
| `ListRow` | `basic.tsx` | Dòng danh sách cao tối thiểu 64dp (khe trái, tiêu đề, phụ đề, khe phải, mũi tên `chevron`), dùng bên trong Inset Card. | `{ title: string; subtitle?: string; left?: ReactNode; right?: ReactNode; onPress?: () => void; chevron?: boolean; testID?: string }` |
| `SectionHeader` | `inputs.tsx` | Tiêu đề phân đoạn kèm nút liên kết phải có mũi tên (ví dụ "Xem tất cả", "Mở/Thu gọn"). | `{ title: string; actionLabel?: string; onAction?: () => void }` |
| `IconBadge` | `basic.tsx` | Huy hiệu squircle bo mềm chứa `Icon` trên nền pha mờ từ màu truyền vào (hoặc `colors.secondaryContainer`). | `{ icon: IconName; color: string; size?: number }` |
| `Button` | `basic.tsx` | Nút bấm cao tối thiểu 50dp, bo góc `14`, hỗ trợ 3 biến thể màu chuẩn và khóa `disabled`. | `{ label: string; onPress: () => void; variant?: 'primary' \| 'secondary' \| 'danger'; disabled?: boolean; testID?: string }` |
| `Segmented<T>` | `basic.tsx` | Thanh chuyển đổi phân đoạn kiểu nắp trượt trắng nổi trên rãnh `colors.surfaceContainer`. | `{ options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; disabled?: boolean; testID?: string }` |
| `useDiscardGuard(dirty)` | `basic.tsx` | Hook chặn sự kiện `beforeRemove` khi form đang sửa dở (`REQ-NAV-04`); trả về phần tử `<ConfirmDialog>` để render. | `(dirty: boolean): ReactElement` |

---

## 3. Ô nhập liệu & Hiển thị định lượng (`src/shared/ui/inputs.tsx`, `basic.tsx`, `pickers.tsx`)

| Component | Nguồn gốc | Công dụng | Props chính |
|---|---|---|---|
| `TextField` | `basic.tsx` | Ô nhập chữ chuẩn (tự gộp xuống dòng thành khoảng trắng, bộ đếm ký tự `n/max` cùng hàng nhãn, viền lỗi `colors.danger`). | `{ label: string; value: string; onChangeText: (v: string) => void; error?: string; placeholder?: string; maxLength?: number; counterFrom?: number; multiline?: boolean; editable?: boolean; keyboardType?: 'default' \| 'number-pad'; testID?: string; onSubmitEditing?: () => void }` |
| `MoneyInput` | `inputs.tsx` | Ô nhập tiền `Vnd` (`tabular-nums`, tối đa 11 chữ số, tự chấm ngăn nghìn, hậu tố `đ` tích hợp sẵn, hỗ trợ chế độ `hero` số lớn giữa thẻ). | `{ label: string; value: number \| null; onChange: (value: number \| null) => void; error?: string; testID?: string; hero?: { color: string; sign?: string } }` |
| `DateField` | `inputs.tsx` | Ô nhập ngày có icon lịch, hiển thị `dd/MM/yyyy`, trả `IsoDate` (hoặc chuỗi gõ dở để `logic` bắt lỗi), kèm chip chọn nhanh Hôm nay / Hôm qua. | `{ label: string; value: string; today: IsoDate; onChange: (value: string) => void; quick?: ('today' \| 'yesterday')[]; error?: string; testID?: string }` |
| `AmountText` | `inputs.tsx` | Hiển thị số tiền thẳng cột (`tabular-nums`) kèm dấu `+`/`-` (`formatSignedVnd`) và màu ngữ nghĩa theo `TransactionKind`, tự co chữ tối đa 85%. | `{ kind: TransactionKind; value: number; large?: boolean; testID?: string }` |
| `ProgressBar` | `inputs.tsx` | Thanh tiến độ kẹp `0–100%` tô màu theo `toneColor[tone]`, kèm dòng nhãn chữ bên dưới tùy chọn. | `{ percent: number; tone: Tone; label?: string; testID?: string }` |
| `Chip` | `inputs.tsx` | Viên thuốc lọc / chọn nhanh / gắn thẻ (khi chọn dùng nền `colors.secondaryContainer` + viền `colors.primary`), có nút xóa `close` khi truyền `onRemove`. | `{ label: string; selected?: boolean; onPress: () => void; onRemove?: () => void; testID?: string }` |
| `ColorPicker` | `pickers.tsx` | Lưới squircle chọn 15 màu chuẩn từ `COLOR_PALETTE` (vùng chạm `sizes.minTouch`, dấu kiểm `colors.onPrimary` khi chọn). | `{ label: string; value: string; onChange: (c: string) => void; disabled?: boolean; error?: string }` |
| `IconGrid` | `pickers.tsx` | Lưới squircle chọn 27 biểu tượng chuẩn từ `ICON_KEYS` tô màu theo màu hạng mục đang chọn. | `{ label: string; value: string; color: string; onChange: (k: string) => void; disabled?: boolean; error?: string }` |

---

## 4. Phản hồi, Trạng thái tải & Màn hình đặc biệt (`feedback.tsx`, `PlaceholderScreen.tsx`, `StartupErrorScreen.tsx`)

| Component / Hook | Nguồn gốc | Công dụng | Props / Chữ ký chính |
|---|---|---|---|
| `Async<T>` | `basic.tsx` | Bộ khung điều phối tự động `loading` (`Skeleton`) ➔ `error` (`ErrorState`) ➔ `ready` (`children(data)`), ghép trực tiếp với `useLoad` (`@/shared/hooks`). | `{ state: LoadState<T>; onRetry: () => void; errorMessage: string; skeletonLines?: number; children: (data: T) => ReactNode }` |
| `Skeleton` | `feedback.tsx` | Khung xương nhấp nháy chu kỳ 1 giây cho trạng thái đang tải danh sách/thẻ. | `{ lines?: number; height?: number; testID?: string }` |
| `EmptyState` | `feedback.tsx` | Trạng thái danh sách rỗng căn giữa (huy hiệu squircle `colors.primaryFixed`, câu hướng dẫn, 1 nút hành động chính). | `{ icon?: IconName; message: string; actionLabel?: string; onAction?: () => void; testID?: string }` |
| `ErrorState` | `feedback.tsx` | Trạng thái lỗi tải dữ liệu kèm icon cảnh báo và nút "Thử lại". | `{ message: string; onRetry: () => void; testID?: string }` |
| `SnackbarProvider` & `useSnackbar` | `feedback.tsx` | Hệ thống thông báo nổi góc dưới (1 cái mỗi lúc; mặc định 5000ms khi có nút hành động như Hoàn tác, 3000ms khi chỉ báo tin). | `snackbar.show({ message, actionLabel?, onAction?, durationMs? })`, `snackbar.hide()` |
| `ConfirmDialog` | `feedback.tsx` | Hộp thoại xác nhận giữa màn hình (nút Hủy bên trái, nút xác nhận bên phải dùng `colors.errorContainer` nếu `destructive`). | `{ visible: boolean; title: string; body: string; confirmLabel: string; cancelLabel: string; destructive?: boolean; onConfirm: () => void; onCancel: () => void }` |
| `BottomSheet` | `feedback.tsx` | Bảng trượt từ đáy màn hình (bấm nền mờ hoặc nút Back để đóng; chặn đóng khi `locked` đang lưu). | `{ visible: boolean; onClose: () => void; locked?: boolean; children: ReactNode }` |
| `StartupErrorScreen` | `StartupErrorScreen.tsx` | Màn hình SCR-05 khi mở SQLite / chạy migration thất bại (chỉ hiện mã lỗi + nút Thử lại, không có nút xóa DB). | `{ errorCode: string; onRetry: () => void }` |
| `PlaceholderScreen` | `PlaceholderScreen.tsx` | Khung màn hình chờ tạm trong quá trình dựng khung route mới. | `{ title: string; testID: string; children?: ReactNode }` |

---

## 5. Bộ chọn nghiệp vụ từ cổng UI của Module (`@/modules/*/ui`)

| Component | Nguồn import | Công dụng & Props chính |
|---|---|---|
| `WalletPicker` | `@/modules/wallets/ui` | Hàng chip cuộn ngang chọn ví kèm số dư tùy chọn (cảnh báo chữ `colors.warning` khi số dư âm). Props: `{ wallets: Wallet[]; value: string \| null; onChange: (id: string) => void; exclude?: string[]; balances?: Record<string, number>; testID?: string }`. |
| `CategoryPicker` | `@/modules/transactions/ui` | Lưới nhanh 5 hạng mục (có `<IconBadge />` màu riêng + viền `colors.primary` khi chọn) + ô "Xem tất cả" mở `BottomSheet` có tìm kiếm tiếng Việt. Props: `{ categories: Category[]; value: string \| null; onChange: (id: string) => void; testID?: string }`. |
| `TagField` (`TagInput`) | `@/modules/transactions/ui` | Ô tìm kiếm, gợi ý và gắn tối đa `MAX_TAGS_PER_TRANSACTION` thẻ cho giao dịch. Props: `{ tags: TagService; value: string[]; onChange: (v: string[]) => void; error?: string }`. |

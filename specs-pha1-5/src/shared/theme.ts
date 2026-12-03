// Hệ thiết kế Modern Vietnamese Fintech Super-App (tông Emerald tươi sắc nét + Slate trung tính sạch).
// Giữ đầy đủ tên token của 10 §5.2 và Material 3 để tương thích ngược, đồng thời bổ sung token container/glass
// giúp toàn bộ app/ và modules/*/ui/ đạt 0 mã màu hardcode.
export const colors = {
  // Ngữ nghĩa tài chính cốt lõi (10 §5.2)
  income: '#059669', // thu = Emerald 600 tươi, rõ nét
  expense: '#E11D48', // chi = Rose 600 hiện đại, dịu mắt
  transfer: '#0284C7', // chuyển = Sky 600 tách biệt rõ với thu/chi
  warning: '#D97706', // sắp hết ngân sách (≥80%) = Amber 600 cảnh báo thật sự
  danger: '#E11D48',
  success: '#10B981',
  muted: '#64748B', // chữ phụ Slate 500 tách bạch với chữ chính
  surface: '#FFFFFF', // nền thẻ trắng tinh
  background: '#F4F6F9', // nền tổng thể xám lạnh sáng kiểu Fintech
  onSurface: '#0F172A', // chữ chính Slate 900 sắc nét
  primary: '#059669', // nút chính, thanh tiến độ bình thường
  border: '#CBD5E1', // viền ô nhập Slate 300
  overlay: 'rgba(15, 23, 42, 0.48)',
  onPrimary: '#FFFFFF',

  // Bề mặt nhấn & tổ hợp màu Mở rộng (Super-App & Material 3)
  primaryStrong: '#047857', // chữ liên kết, biểu tượng nhấn, tab đang chọn
  primaryHero: '#065F46', // nền thẻ Hero Tổng số dư (Emerald 800 trầm sang)
  onPrimaryMuted: 'rgba(255, 255, 255, 0.78)', // nhãn phụ trên nền Hero đậm
  onPrimaryGlass: 'rgba(255, 255, 255, 0.16)', // huy hiệu/viên thuốc bán trong suốt trên nền đậm
  onPrimaryContainer: '#A7F3D0',
  primaryFixed: '#D1FAE5', // vòng nền icon trạng thái rỗng
  onPrimaryFixed: '#064E3B',
  secondary: '#475569',
  secondaryContainer: '#ECFDF5', // nền pill tab đang chọn, hộp gợi ý xanh nhạt
  onSecondaryContainer: '#047857',
  tertiary: '#0284C7',
  tertiaryContainer: '#0369A1',
  tertiaryFixed: '#E0F2FE', // nền badge thông tin/đang đồng bộ
  onTertiaryFixed: '#075985',
  warningContainer: '#FEF3C7', // nền hộp cảnh báo vàng hổ phách nhạt
  onWarningContainer: '#92400E', // chữ hộp cảnh báo vàng đậm
  error: '#E11D48',
  errorContainer: '#FFE4E6', // nền hộp lỗi / nút nguy hiểm nhạt
  onErrorContainer: '#9F1239', // chữ trên nền errorContainer
  errorGlass: 'rgba(159, 18, 57, 0.10)',
  chartExpense: '#F43F5E', // cột Chi trong biểu đồ so sánh
  surfaceContainerLow: '#F8FAFC',
  surfaceContainer: '#F1F5F9',
  surfaceContainerHigh: '#E2E8F0',
  surfaceContainerHighest: '#EDF2F7',
  outline: '#94A3B8',
  inverseSurface: '#0F172A',
  inverseOnSurface: '#F8FAFC',
  amountMuted: '#64748B',
} as const;

export type ColorToken = keyof typeof colors;

// Kích thước (10 §5.1): chữ nội dung ≥ 14sp, vùng chạm ≥ 48dp. Thang khoảng cách: 4, 8, 16, 24, 32.
export const sizes = {
  minTouch: 48,
  body: 14,
  title: 22,
  amountLarge: 30,
  radius: 12, // ô nhập, nút bấm, pill lớn
  radiusCard: 16, // thẻ nội dung chính
  gap: 12,
} as const;

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

/** Bóng mềm tinh tế kết hợp viền mảnh kiểu Fintech hiện đại. */
export const shadow = {
  shadowColor: '#0F172A',
  shadowOpacity: 0.05,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
} as const;

/** Chữ số thẳng cột (tabular numerals) bắt buộc cho mọi số tiền và phần trăm. */
export const tabular = {
  fontVariant: ['tabular-nums' as const],
} as const;

/** Kiểu chữ chuẩn theo thang phân cấp rõ ràng. */
export const type = {
  labelSm: { fontSize: 12, fontWeight: '500' as const },
  labelMd: { fontSize: 12, fontWeight: '600' as const, letterSpacing: 0.3 },
  labelLg: { fontSize: 14, fontWeight: '600' as const },
  bodyMd: { fontSize: 14, fontWeight: '400' as const },
  bodyLg: { fontSize: 16, fontWeight: '400' as const },
  headlineSm: { fontSize: 18, fontWeight: '700' as const, letterSpacing: -0.2 },
  headlineMd: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
  currency: { fontSize: 30, fontWeight: '700' as const, letterSpacing: -0.5, fontVariant: ['tabular-nums' as const] },
} as const;

/** Tone của thanh tiến độ và hộp thông báo: bình thường = primary, sắp hết = warning (Amber), vượt = danger (Rose), đạt = success. */
export type Tone = 'primary' | 'warning' | 'danger' | 'success';
export const toneColor: Record<Tone, string> = {
  primary: colors.primary,
  warning: colors.warning,
  danger: colors.error,
  success: colors.success,
};

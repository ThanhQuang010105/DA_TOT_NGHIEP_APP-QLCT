// Hệ thiết kế theo docs/specs/GUI.md (Material 3, tông xanh teal). Token giữ tên cũ của 10 §5.2 để mã hiện có không vỡ,
// và thêm token Material 3 mới. Phông chữ hệ thống (Roboto trên Android) thay cho Inter để khỏi thêm thư viện phông.
export const colors = {
  // Ngữ nghĩa (10 §5.2)
  income: '#005C55', // thu = primary
  expense: '#BA1A1A', // chi = error
  transfer: '#3B5560', // chuyển = tertiary
  warning: '#536D79', // sắp hết = tertiary-container (GUI: thanh 80%)
  danger: '#BA1A1A',
  success: '#0F766E',
  muted: '#3E4947', // on-surface-variant
  surface: '#FFFFFF', // surface-container-lowest (thẻ)
  background: '#F7F9FB', // surface / background
  onSurface: '#191C1E',
  primary: '#0F766E', // primary-container: nền nút, chip chọn, thanh tiến độ
  border: '#BDC9C6', // outline-variant
  overlay: 'rgba(0,0,0,0.4)',
  onPrimary: '#FFFFFF',

  // Material 3
  primaryStrong: '#005C55', // chữ liên kết, biểu tượng nhấn
  onPrimaryContainer: '#A3FAEF',
  primaryFixed: '#9CF2E8',
  onPrimaryFixed: '#00201D',
  secondary: '#54615A',
  secondaryContainer: '#D8E6DC',
  onSecondaryContainer: '#5A6760',
  tertiary: '#3B5560',
  tertiaryContainer: '#536D79',
  tertiaryFixed: '#CBE7F5',
  onTertiaryFixed: '#021F29',
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
  surfaceContainerLow: '#F2F4F6',
  surfaceContainer: '#ECEEF0',
  surfaceContainerHigh: '#E6E8EA',
  surfaceContainerHighest: '#E0E3E5',
  outline: '#6E7977',
  inverseSurface: '#2D3133',
  inverseOnSurface: '#EFF1F3',
  amountMuted: '#6E7977',
} as const;

export type ColorToken = keyof typeof colors;

// Kích thước (10 §5.1): chữ nội dung ≥ 14sp, vùng chạm ≥ 48dp. Thang khoảng cách của GUI: 4, 8, 16, 24, 32.
export const sizes = {
  minTouch: 48,
  body: 14,
  title: 22,
  amountLarge: 30,
  radius: 12, // rounded-xl
  radiusCard: 16, // rounded-2xl
  gap: 12,
} as const;

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

/** Bóng nhẹ của thẻ (shadow-sm). */
export const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.06,
  shadowRadius: 4,
  shadowOffset: { width: 0, height: 1 },
  elevation: 1,
} as const;

/** Kiểu chữ theo thang của GUI (label-sm 11, label-md 12, label-lg 14, body-md 14, body-lg 16, headline-sm 18...). */
export const type = {
  labelSm: { fontSize: 12, fontWeight: '500' as const }, // GUI 11px; nâng lên 12 để đạt chữ tối thiểu dễ đọc
  labelMd: { fontSize: 12, fontWeight: '600' as const, letterSpacing: 0.4 },
  labelLg: { fontSize: 14, fontWeight: '600' as const },
  bodyMd: { fontSize: 14, fontWeight: '400' as const },
  bodyLg: { fontSize: 16, fontWeight: '400' as const },
  headlineSm: { fontSize: 18, fontWeight: '600' as const },
  headlineMd: { fontSize: 22, fontWeight: '600' as const },
  currency: { fontSize: 30, fontWeight: '700' as const, letterSpacing: -0.3 },
} as const;

/** Tone của thanh tiến độ: bình thường = primary-container, sắp hết = tertiary-container, vượt = error (GUI). */
export type Tone = 'primary' | 'warning' | 'danger' | 'success';
export const toneColor: Record<Tone, string> = {
  primary: colors.primary,
  warning: colors.tertiaryContainer,
  danger: colors.error,
  success: colors.success,
};

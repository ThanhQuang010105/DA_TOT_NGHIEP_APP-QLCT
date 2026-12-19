// Thành phần cơ bản dùng chung cho mọi màn hình: Button, Banner, TextField, Card, ListRow, IconBadge, Segmented, Screen, Async...
import { useNavigation } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '@/core/i18n/vi';
import type { LoadState } from '../hooks';
import { Icon, type IconName } from '../Icon';
import { colors, shadow, sizes } from '../theme';
import { ConfirmDialog, ErrorState, Skeleton } from './feedback';

export function Button(props: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  testID?: string;
}) {
  const v = props.variant ?? 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={props.disabled}
      onPress={props.onPress}
      testID={props.testID}
      style={({ pressed }) => [
        styles.btn,
        v === 'primary' && styles.btnPrimary,
        v === 'secondary' && styles.btnSecondary,
        v === 'danger' && styles.btnDanger,
        pressed && !props.disabled && styles.btnPressed,
        props.disabled && { opacity: 0.5 },
      ]}
    >
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.85}
        style={[
          styles.btnText,
          v === 'secondary' && { color: colors.onSurface },
          v === 'danger' && { color: colors.onErrorContainer },
        ]}
      >
        {props.label}
      </Text>
    </Pressable>
  );
}

/** Hộp thông báo ngữ nghĩa (lỗi đầu biểu mẫu, cảnh báo số dư âm, gợi ý tiến độ) — thay thế hoàn toàn màu viết cứng. */
export function Banner(props: {
  text: string;
  tone?: 'danger' | 'warning' | 'info' | 'success';
  icon?: IconName;
  testID?: string;
}) {
  const tone = props.tone ?? 'danger';
  const cfg =
    tone === 'warning'
      ? { bg: colors.warningContainer, fg: colors.onWarningContainer, icon: props.icon ?? ('warning-amber' as IconName) }
      : tone === 'info'
        ? { bg: colors.tertiaryFixed, fg: colors.onTertiaryFixed, icon: props.icon ?? ('info-outline' as IconName) }
        : tone === 'success'
          ? { bg: colors.secondaryContainer, fg: colors.onSecondaryContainer, icon: props.icon ?? ('insights' as IconName) }
          : { bg: colors.errorContainer, fg: colors.onErrorContainer, icon: props.icon ?? ('error-outline' as IconName) };
  return (
    <View style={[styles.banner, { backgroundColor: cfg.bg }]} testID={props.testID}>
      <Icon name={cfg.icon} size={18} color={cfg.fg} />
      <Text style={[styles.bannerText, { color: cfg.fg }]}>{props.text}</Text>
    </View>
  );
}

export function TextField(props: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  error?: string;
  placeholder?: string;
  maxLength?: number;
  counterFrom?: number; // hiện bộ đếm n/max khi dài hơn mức này
  multiline?: boolean;
  editable?: boolean;
  keyboardType?: 'default' | 'number-pad';
  testID?: string;
  onSubmitEditing?: () => void;
}) {
  const n = [...props.value].length;
  const showCounter = props.maxLength !== undefined && n >= (props.counterFrom ?? 0);
  return (
    <View style={styles.fieldWrap}>
      {props.label ? (
        <View style={styles.labelRow}>
          <Text style={styles.label}>{props.label}</Text>
          {showCounter ? <Text style={styles.counter}>{`${n}/${props.maxLength}`}</Text> : null}
        </View>
      ) : null}
      <TextInput
        testID={props.testID}
        value={props.value}
        onChangeText={(v) => props.onChangeText(v.replace(/[\r\n]+/g, ' '))}
        placeholder={props.placeholder}
        placeholderTextColor={colors.outline}
        editable={props.editable ?? true}
        keyboardType={props.keyboardType}
        multiline={props.multiline}
        onSubmitEditing={props.onSubmitEditing}
        style={[
          styles.input,
          props.error ? { borderColor: colors.danger } : null,
          props.editable === false && { backgroundColor: colors.surfaceContainerLow, color: colors.muted },
        ]}
        accessibilityLabel={props.label}
      />
      {!props.label && showCounter ? <Text style={styles.counter}>{`${n}/${props.maxLength}`}</Text> : null}
      {props.error ? <Text style={styles.error}>{props.error}</Text> : null}
    </View>
  );
}

export function Card(props: { children: React.ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle>; testID?: string }) {
  if (props.onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={props.onPress}
        testID={props.testID}
        style={({ pressed }) => [styles.card, props.style, pressed && styles.cardPressed]}
      >
        {props.children}
      </Pressable>
    );
  }
  return (
    <View style={[styles.card, props.style]} testID={props.testID}>
      {props.children}
    </View>
  );
}

export function ListRow(props: {
  title: string;
  subtitle?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  onPress?: () => void;
  chevron?: boolean;
  testID?: string;
}) {
  return (
    <Pressable
      accessibilityRole={props.onPress ? 'button' : undefined}
      onPress={props.onPress}
      disabled={!props.onPress}
      testID={props.testID}
      style={({ pressed }) => [styles.row, pressed && props.onPress ? styles.rowPressed : null]}
    >
      {props.left ? <View style={{ marginRight: 12 }}>{props.left}</View> : null}
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle} numberOfLines={1}>{props.title}</Text>
        {props.subtitle ? <Text style={styles.rowSub} numberOfLines={2}>{props.subtitle}</Text> : null}
      </View>
      {props.right ? <View style={{ marginLeft: 10, alignItems: 'flex-end' }}>{props.right}</View> : null}
      {props.chevron ? <Icon name="chevron-right" size={20} color={colors.outline} /> : null}
    </Pressable>
  );
}

/** Huy hiệu biểu tượng squircle bo mềm kiểu Super-App, nền pha 14% màu gốc của hạng mục/ví. */
export function IconBadge(props: { icon: IconName; color: string; size?: number }) {
  const s = props.size ?? 42;
  const radius = Math.round(s * 0.32);
  const tint = /^#[0-9a-fA-F]{6}$/.test(props.color) ? `${props.color}22` : colors.secondaryContainer;
  return (
    <View style={{ width: s, height: s, borderRadius: radius, backgroundColor: tint, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={props.icon} size={Math.round(s * 0.52)} color={props.color} />
    </View>
  );
}

/** Thanh phân đoạn kiểu nắp trượt trắng nổi trên rãnh xám sáng (nhẹ mắt, không tranh chấp thị giác với nút chính). */
export function Segmented<T extends string>(props: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  disabled?: boolean;
  testID?: string;
}) {
  return (
    <View style={styles.segmented} testID={props.testID}>
      {props.options.map((o) => {
        const on = o.value === props.value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            disabled={props.disabled}
            onPress={() => props.onChange(o.value)}
            style={[styles.segment, on && styles.segmentOn, props.disabled && !on && { opacity: 0.45 }]}
            testID={`${props.testID ?? 'segmented'}-${o.value}`}
          >
            <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Màn hình cuộn có đệm; `footer` (nút Lưu) cố định dưới màn hình. */
export function Screen(props: { children: React.ReactNode; footer?: React.ReactNode; scroll?: boolean; testID?: string }) {
  const insets = useSafeAreaInsets();
  const content =
    props.scroll === false ? (
      <View style={{ flex: 1 }}>{props.children}</View>
    ) : (
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 28 }} keyboardShouldPersistTaps="handled">
        {props.children}
      </ScrollView>
    );
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      testID={props.testID}
    >
      {content}
      {props.footer ? <View style={[styles.footer, { paddingBottom: 12 + insets.bottom }]}>{props.footer}</View> : null}
    </KeyboardAvoidingView>
  );
}

/** Ghép trạng thái tải: khung chờ / lỗi + Thử lại / dữ liệu (REQ-UI-03). */
export function Async<T>(props: {
  state: LoadState<T>;
  onRetry: () => void;
  errorMessage: string;
  skeletonLines?: number;
  children: (data: T) => React.ReactNode;
}) {
  const s = props.state;
  if (s.status === 'loading') return <Skeleton lines={props.skeletonLines ?? 6} height={24} />;
  if (s.status === 'error') return <ErrorState message={props.errorMessage} onRetry={props.onRetry} />;
  return <>{props.children(s.data)}</>;
}

/**
 * Hỏi "Bỏ thay đổi?" khi thoát màn hình có dữ liệu nhập dở (REQ-NAV-04). Trả về phần tử hộp thoại để hiển thị.
 */
export function useDiscardGuard(dirty: boolean): React.ReactElement {
  const nav = useNavigation();
  const [pending, setPending] = useState<{ dispatch: () => void } | null>(null);
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const unsub = (nav as any).addListener('beforeRemove', (e: { preventDefault: () => void; data: { action: unknown } }) => {
      if (!dirtyRef.current) return;
      e.preventDefault();
      setPending({ dispatch: () => nav.dispatch(e.data.action as never) });
    });
    return unsub;
  }, [nav]);
  return (
    <ConfirmDialog
      visible={pending !== null}
      title={t('common.discardTitle')}
      body={t('common.discardBody')}
      confirmLabel={t('common.discardConfirm')}
      cancelLabel={t('common.discardKeep')}
      destructive
      onCancel={() => setPending(null)}
      onConfirm={() => {
        const p = pending;
        dirtyRef.current = false;
        setPending(null);
        p?.dispatch();
      }}
    />
  );
}

const styles = StyleSheet.create({
  btn: {
    minHeight: 50,
    paddingHorizontal: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  btnPrimary: {
    backgroundColor: colors.primary,
    shadowColor: colors.primaryStrong,
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  btnSecondary: { backgroundColor: colors.surface, borderColor: colors.border },
  btnDanger: { backgroundColor: colors.errorContainer },
  btnPressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },
  btnText: { color: colors.onPrimary, fontSize: 15, fontWeight: '700', letterSpacing: 0.1 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: sizes.radius,
    marginBottom: 14,
  },
  bannerText: { flex: 1, fontSize: 13, fontWeight: '600', lineHeight: 19 },
  fieldWrap: { gap: 6, marginBottom: 14 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 13, fontWeight: '600', color: colors.muted },
  input: {
    minHeight: sizes.minTouch + 2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: sizes.radius,
    paddingHorizontal: 14,
    fontSize: 15,
    backgroundColor: colors.surface,
    color: colors.onSurface,
  },
  counter: { fontSize: 12, color: colors.outline, textAlign: 'right' },
  error: { color: colors.error, fontSize: 12, fontWeight: '500' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: sizes.radiusCard,
    padding: 16,
    marginBottom: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  cardPressed: { opacity: 0.94, transform: [{ scale: 0.995 }] },
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.surfaceContainerHighest,
  },
  rowPressed: { backgroundColor: colors.surfaceContainerLow },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.onSurface },
  rowSub: { fontSize: 13, color: colors.muted, marginTop: 2, lineHeight: 18 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceContainer,
    borderRadius: 12,
    padding: 3,
    marginBottom: 14,
  },
  segment: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  segmentOn: {
    backgroundColor: colors.surface,
    ...shadow,
  },
  segmentText: { fontSize: 14, fontWeight: '600', color: colors.muted },
  segmentTextOn: { color: colors.primaryStrong, fontWeight: '700' },
  footer: {
    paddingTop: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.surfaceContainerHigh,
  },
});

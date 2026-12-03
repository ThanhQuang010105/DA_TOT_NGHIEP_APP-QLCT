// Thành phần cơ bản dùng chung cho mọi màn hình: Button, TextField, Card, ListRow, Segmented, Screen, Async, nút bảng...
import { Icon, type IconName } from '../Icon';
import { useNavigation } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '@/core/i18n/vi';
import type { LoadState } from '../hooks';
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
      style={[styles.btn, v === 'primary' && styles.btnPrimary, v === 'secondary' && styles.btnSecondary, v === 'danger' && styles.btnDanger, props.disabled && { opacity: 0.5 }]}
    >
      <Text style={[styles.btnText, v === 'secondary' && { color: colors.primaryStrong }, v === 'danger' && { color: colors.onErrorContainer }]}>{props.label}</Text>
    </Pressable>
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
    <View style={{ gap: 6, marginBottom: 12 }}>
      <Text style={styles.label}>{props.label}</Text>
      <TextInput
        testID={props.testID}
        value={props.value}
        onChangeText={(v) => props.onChangeText(v.replace(/[\r\n]+/g, ' '))}
        placeholder={props.placeholder}
        editable={props.editable ?? true}
        keyboardType={props.keyboardType}
        multiline={props.multiline}
        onSubmitEditing={props.onSubmitEditing}
        style={[styles.input, props.error ? { borderColor: colors.danger } : null, props.editable === false && { backgroundColor: colors.background }]}
        accessibilityLabel={props.label}
      />
      {showCounter ? <Text style={styles.counter}>{`${n}/${props.maxLength}`}</Text> : null}
      {props.error ? <Text style={styles.error}>{props.error}</Text> : null}
    </View>
  );
}

export function Card(props: { children: React.ReactNode; onPress?: () => void; testID?: string }) {
  const body = <View style={styles.card}>{props.children}</View>;
  return props.onPress ? (
    <Pressable accessibilityRole="button" onPress={props.onPress} testID={props.testID}>
      {body}
    </Pressable>
  ) : (
    <View testID={props.testID}>{body}</View>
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
    <Pressable accessibilityRole={props.onPress ? 'button' : undefined} onPress={props.onPress} disabled={!props.onPress} testID={props.testID} style={styles.row}>
      {props.left ? <View style={{ marginRight: 12 }}>{props.left}</View> : null}
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle} numberOfLines={1}>{props.title}</Text>
        {props.subtitle ? <Text style={styles.rowSub} numberOfLines={2}>{props.subtitle}</Text> : null}
      </View>
      {props.right ? <View style={{ marginLeft: 8, alignItems: 'flex-end' }}>{props.right}</View> : null}
      {props.chevron ? <Icon name="chevron-right" size={20} color={colors.muted} /> : null}
    </Pressable>
  );
}

export function IconBadge(props: { icon: IconName; color: string; size?: number }) {
  const s = props.size ?? 40;
  const tint = /^#[0-9a-fA-F]{6}$/.test(props.color) ? `${props.color}24` : colors.secondaryContainer; // ~14% màu hạng mục
  return (
    <View style={{ width: s, height: s, borderRadius: s / 2, backgroundColor: tint, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={props.icon} size={s * 0.5} color={props.color} />
    </View>
  );
}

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
            style={[styles.segment, on && styles.segmentOn, props.disabled && !on && { opacity: 0.4 }]}
            testID={`${props.testID ?? 'segmented'}-${o.value}`}
          >
            <Text style={[styles.segmentText, on && { color: colors.onPrimary, fontWeight: '700' }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Màn hình cuộn có đệm; `footer` (nút Lưu) cố định dưới màn hình. */
export function Screen(props: { children: React.ReactNode; footer?: React.ReactNode; scroll?: boolean; testID?: string }) {
  const insets = useSafeAreaInsets();
  const content = props.scroll === false ? <View style={{ flex: 1 }}>{props.children}</View> : (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
      {props.children}
    </ScrollView>
  );
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} testID={props.testID}>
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
 * `dirty` là true khi người dùng đã sửa gì đó; đặt về false trước khi đóng sau khi lưu thành công.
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
  btn: { minHeight: 52, paddingHorizontal: 20, borderRadius: sizes.radius, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'transparent' },
  btnPrimary: { backgroundColor: colors.primary },
  btnSecondary: { backgroundColor: colors.surface, borderColor: colors.border },
  btnDanger: { backgroundColor: colors.errorContainer },
  btnText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  label: { fontSize: 14, fontWeight: '600', color: colors.muted },
  input: { minHeight: sizes.minTouch + 4, borderWidth: 1, borderColor: colors.border, borderRadius: sizes.radius, paddingHorizontal: 14, fontSize: 16, backgroundColor: colors.surface, color: colors.onSurface },
  counter: { fontSize: 12, color: colors.outline, textAlign: 'right' },
  error: { color: colors.error, fontSize: 13 },
  card: { backgroundColor: colors.surface, borderRadius: sizes.radiusCard, padding: 16, marginBottom: 12, ...shadow },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16, backgroundColor: colors.surface, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.surfaceContainerHighest },
  rowTitle: { fontSize: 16, fontWeight: '600', color: colors.onSurface },
  rowSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  segmented: { flexDirection: 'row', backgroundColor: colors.surfaceContainer, borderRadius: 999, padding: 4, marginBottom: 12 },
  segment: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
  segmentOn: { backgroundColor: colors.primary },
  segmentText: { fontSize: 15, fontWeight: '600', color: colors.muted },
  footer: { padding: 12, paddingHorizontal: 16, backgroundColor: colors.surface, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
});

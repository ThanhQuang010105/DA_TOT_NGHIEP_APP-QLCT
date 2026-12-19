// Phản hồi và trạng thái chung: EmptyState, ErrorState, Skeleton, Snackbar, ConfirmDialog, BottomSheet (10 §5.3, §5.4, §8).
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '@/core/i18n/vi';
import { Icon, type IconName } from '../Icon';
import { colors, shadow, sizes } from '../theme';

export function EmptyState(props: { icon?: IconName; message: string; actionLabel?: string; onAction?: () => void; testID?: string }) {
  return (
    <View style={styles.center} testID={props.testID ?? 'empty-state-root'}>
      <View style={styles.emptyIcon}>
        <Icon name={props.icon ?? 'inbox'} size={32} color={colors.primaryStrong} />
      </View>
      <Text style={styles.message}>{props.message}</Text>
      {props.actionLabel && props.onAction ? (
        <Pressable accessibilityRole="button" onPress={props.onAction} style={styles.button} testID="empty-state-action">
          <Text style={styles.buttonText}>{props.actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function ErrorState(props: { message: string; onRetry: () => void; testID?: string }) {
  return (
    <View style={styles.center} testID={props.testID ?? 'error-state-root'}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.errorContainer }]}>
        <Icon name="error-outline" size={32} color={colors.error} />
      </View>
      <Text style={styles.message}>{props.message}</Text>
      <Pressable accessibilityRole="button" onPress={props.onRetry} style={styles.button} testID="error-state-retry">
        <Text style={styles.buttonText}>{t('common.retry')}</Text>
      </Pressable>
    </View>
  );
}

/** Khung chờ; nhịp nhấp nháy 1 giây/chu kỳ (< 1,2 giây theo 10 §8). */
export function Skeleton(props: { lines?: number; height?: number; testID?: string }) {
  const opacity = useRef(new Animated.Value(0.45)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.9, duration: 500, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 500, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  const { lines = 3, height = 18 } = props;
  return (
    <View testID={props.testID ?? 'skeleton-root'} style={{ gap: 10, padding: sizes.gap }}>
      {Array.from({ length: lines }, (_, i) => (
        <Animated.View
          key={i}
          style={{
            height,
            borderRadius: 8,
            backgroundColor: colors.surfaceContainerHigh,
            opacity,
            width: i === lines - 1 ? '62%' : '100%',
          }}
        />
      ))}
    </View>
  );
}

// --- Snackbar: một cái một lúc, cái mới thay cái cũ (10 §5.4) ---

export interface SnackbarOptions {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Mặc định 5000ms khi có nút (Hoàn tác), 3000ms khi không có (10 §5.4). */
  durationMs?: number;
}
interface SnackbarApi {
  show(o: SnackbarOptions): void;
  hide(): void;
}
const SnackbarContext = createContext<SnackbarApi | null>(null);

export function useSnackbar(): SnackbarApi {
  const ctx = useContext(SnackbarContext);
  if (!ctx) throw new Error('useSnackbar phải nằm trong SnackbarProvider');
  return ctx;
}

export function SnackbarProvider({ children }: { children: React.ReactNode }) {
  const [current, setCurrent] = useState<(SnackbarOptions & { key: number }) | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const counter = useRef(0);

  const hide = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setCurrent(null);
  }, []);
  const show = useCallback((o: SnackbarOptions) => {
    if (timer.current) clearTimeout(timer.current);
    const key = ++counter.current;
    setCurrent({ ...o, key });
    timer.current = setTimeout(
      () => setCurrent((c) => (c && c.key === key ? null : c)),
      o.durationMs ?? (o.actionLabel ? 5000 : 3000),
    );
  }, []);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const api = useMemo(() => ({ show, hide }), [show, hide]);

  return (
    <SnackbarContext.Provider value={api}>
      {children}
      {current ? (
        <View style={styles.snackbar} testID="snackbar-root" accessibilityLiveRegion="polite">
          <Text style={styles.snackbarText}>{current.message}</Text>
          {current.actionLabel ? (
            <Pressable
              accessibilityRole="button"
              testID="snackbar-action"
              onPress={() => {
                current.onAction?.();
                hide();
              }}
              style={styles.snackbarAction}
            >
              <Text style={styles.snackbarActionText}>{current.actionLabel}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </SnackbarContext.Provider>
  );
}

export function ConfirmDialog(props: {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal transparent visible={props.visible} animationType="fade" onRequestClose={props.onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.dialog} testID="confirm-dialog-root">
          <Text style={styles.dialogTitle}>{props.title}</Text>
          <Text style={styles.dialogBody}>{props.body}</Text>
          <View style={styles.dialogButtons}>
            <Pressable accessibilityRole="button" onPress={props.onCancel} style={styles.dialogButton} testID="confirm-dialog-cancel">
              <Text style={styles.dialogCancel}>{props.cancelLabel}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={props.onConfirm}
              style={[styles.dialogConfirmBtn, props.destructive && styles.dialogConfirmDanger]}
              testID="confirm-dialog-confirm"
            >
              <Text style={[styles.dialogConfirm, props.destructive && { color: colors.onErrorContainer }]}>{props.confirmLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/** Bảng trượt từ dưới. Back (Android) hoặc chạm nền để đóng; không đóng khi `locked` (đang gửi). */
export function BottomSheet(props: { visible: boolean; onClose: () => void; locked?: boolean; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const close = () => {
    if (!props.locked) props.onClose();
  };
  return (
    <Modal transparent visible={props.visible} animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={styles.backdropDismiss} onPress={close} testID="bottom-sheet-backdrop" />
        <View style={[styles.sheet, { paddingBottom: Math.max(24, insets.bottom + 14) }]} testID="bottom-sheet-root">
          <View style={styles.handle} />
          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {props.children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12, flex: 1 },
  emptyIcon: { width: 68, height: 68, borderRadius: 22, backgroundColor: colors.primaryFixed, alignItems: 'center', justifyContent: 'center' },
  message: { fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 21, maxWidth: 280 },
  button: { minHeight: 44, paddingHorizontal: 20, justifyContent: 'center', borderRadius: 12, backgroundColor: colors.primary, marginTop: 4 },
  buttonText: { color: colors.onPrimary, fontSize: 14, fontWeight: '700' },
  snackbar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 20,
    minHeight: sizes.minTouch,
    borderRadius: 14,
    backgroundColor: colors.inverseSurface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    ...shadow,
    shadowOpacity: 0.2,
    elevation: 6,
  },
  snackbarText: { flex: 1, color: colors.inverseOnSurface, fontSize: 14, fontWeight: '500', paddingVertical: 12 },
  snackbarAction: { minHeight: sizes.minTouch, paddingHorizontal: 16, justifyContent: 'center' },
  snackbarActionText: { color: colors.onPrimaryContainer, fontWeight: '700', fontSize: 14 },
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  backdropDismiss: { flex: 1 },
  dialog: {
    padding: 24,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignSelf: 'center',
    alignItems: 'stretch',
    width: '88%',
    maxWidth: 400,
    marginBottom: 'auto',
    marginTop: 'auto',
    ...shadow,
    shadowOpacity: 0.16,
    elevation: 8,
  },
  dialogTitle: { fontSize: 19, fontWeight: '700', color: colors.onSurface, marginBottom: 8 },
  dialogBody: { fontSize: 14, color: colors.muted, marginBottom: 20, lineHeight: 21 },
  dialogButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  dialogButton: { minHeight: 44, paddingHorizontal: 16, justifyContent: 'center', borderRadius: 10 },
  dialogConfirmBtn: { minHeight: 44, paddingHorizontal: 18, justifyContent: 'center', borderRadius: 10, backgroundColor: colors.secondaryContainer },
  dialogConfirmDanger: { backgroundColor: colors.errorContainer },
  dialogCancel: { color: colors.muted, fontSize: 14, fontWeight: '600' },
  dialogConfirm: { color: colors.primaryStrong, fontSize: 14, fontWeight: '700' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 28,
    minHeight: 120,
    maxHeight: '85%',
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: 14 },
});

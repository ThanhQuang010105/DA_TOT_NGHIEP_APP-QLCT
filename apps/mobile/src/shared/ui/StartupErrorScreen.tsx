import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '@/core/i18n/vi';
import { colors, sizes } from '../theme';

/**
 * SCR-05: lỗi khởi động / lỗi migration (REQ-NAV-40). Cố ý KHÔNG có nút xóa dữ liệu hay tạo DB mới,
 * để tránh mất dữ liệu do bấm nhầm. Mã lỗi chỉ là dòng nhỏ để người dùng đọc cho nhóm.
 */
export function StartupErrorScreen(props: { errorCode: string; onRetry: () => void }) {
  return (
    <View style={styles.root} testID="startup-error-root">
      <Text style={styles.title}>{t('startup.title')}</Text>
      <Text style={styles.body}>{t('startup.body')}</Text>
      <Pressable accessibilityRole="button" onPress={props.onRetry} style={styles.button} testID="startup-error-retry">
        <Text style={styles.buttonText}>{t('common.retry')}</Text>
      </Pressable>
      <Text style={styles.code} selectable testID="startup-error-code">
        {props.errorCode}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: 24, paddingTop: 48, gap: 16 },
  title: { fontSize: sizes.title, fontWeight: '700', color: colors.onSurface, textAlign: 'center' },
  body: { fontSize: sizes.body, color: colors.onSurface, textAlign: 'center' },
  button: { minHeight: sizes.minTouch, paddingHorizontal: 28, justifyContent: 'center', borderRadius: sizes.radius, backgroundColor: colors.primary },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  code: { fontSize: 12, color: colors.muted, textAlign: 'center' },
});

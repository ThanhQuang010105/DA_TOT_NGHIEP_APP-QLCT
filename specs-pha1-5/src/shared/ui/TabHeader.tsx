import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, space } from '../theme';

/**
 * Tiêu đề chuẩn của màn hình Tab: gọn, sắc nét, không lặp nhãn thừa.
 * Hỗ trợ `subtitle` tùy chọn (ví dụ lời chào/kỳ hiện tại) và khe công cụ bên phải `right`.
 */
export function TabHeader(props: { title: string; subtitle?: string; right?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingTop: insets.top + 10 }]} testID="tab-header">
      <View style={styles.left}>
        {props.subtitle ? <Text style={styles.subtitle} numberOfLines={1}>{props.subtitle}</Text> : null}
        <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>{props.title}</Text>
      </View>
      {props.right ? <View style={styles.right}>{props.right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.md,
    paddingBottom: 10,
    backgroundColor: colors.background,
    gap: 12,
  },
  left: { flex: 1 },
  subtitle: { fontSize: 12, fontWeight: '600', color: colors.muted, marginBottom: 2 },
  title: { fontSize: 24, fontWeight: '800', color: colors.onSurface, letterSpacing: -0.4 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});

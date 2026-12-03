import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, space } from '../theme';

/**
 * Tiêu đề của màn hình tab theo GUI.md: dòng nhỏ tên ứng dụng phía trên, tiêu đề đậm bên dưới,
 * chừa chỗ cho thanh trạng thái (các tab không dùng header của điều hướng).
 */
export function TabHeader(props: { title: string; right?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]} testID="tab-header">
      <View style={{ flex: 1 }}>
        <Text style={styles.app}>Quản lý chi tiêu</Text>
        <Text style={styles.title} accessibilityRole="header">{props.title}</Text>
      </View>
      {props.right}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.md, paddingBottom: 8, backgroundColor: colors.background },
  app: { fontSize: 12, fontWeight: '500', color: colors.muted },
  title: { fontSize: 20, fontWeight: '700', color: colors.onSurface, letterSpacing: -0.2 },
});

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { t } from '@/core/i18n/vi';
import { colors, sizes } from '../theme';
import { EmptyState } from './feedback';

/** Màn hình rỗng tạm của khung T03: tiêu đề tab + một dòng giải thích. Thay bằng nội dung thật ở các nhiệm vụ UI sau. */
export function PlaceholderScreen(props: { title: string; testID: string; children?: React.ReactNode }) {
  return (
    <View style={styles.root} testID={props.testID}>
      <Text style={styles.title}>{props.title}</Text>
      <EmptyState icon="construction" message={t('placeholder.pending')} />
      {props.children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  title: { fontSize: sizes.title, fontWeight: '700', color: colors.onSurface, padding: 16, paddingBottom: 0 },
});

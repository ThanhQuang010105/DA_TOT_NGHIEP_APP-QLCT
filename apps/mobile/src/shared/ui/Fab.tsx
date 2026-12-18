import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { t } from '@/core/i18n/vi';
import { Icon } from '../Icon';
import { colors } from '../theme';

/** Nút nổi `+` (REQ-NAV-02), squircle hiện đại có đổ bóng màu ngọc lục bảo; vùng chạm 56dp. */
export function Fab(props: { onPress: () => void; testID?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('nav.fab.addTransaction')}
      onPress={props.onPress}
      style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
      testID={props.testID ?? 'fab-add-transaction'}
    >
      <Icon name="add" size={28} color={colors.onPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 18,
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryStrong,
    shadowOpacity: 0.32,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  fabPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
});

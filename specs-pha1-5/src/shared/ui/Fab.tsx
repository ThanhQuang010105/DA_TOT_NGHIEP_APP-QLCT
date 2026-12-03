import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { t } from '@/core/i18n/vi';
import { Icon } from '../Icon';
import { colors, shadow } from '../theme';

/** Nút nổi `+` (REQ-NAV-02), bo góc vuông mềm như GUI.md; vùng chạm 56dp. */
export function Fab(props: { onPress: () => void; testID?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('nav.fab.addTransaction')}
      onPress={props.onPress}
      style={styles.fab}
      testID={props.testID ?? 'fab-add-transaction'}
    >
      <Icon name="add" size={28} color={colors.onPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute', right: 16, bottom: 16, width: 56, height: 56, borderRadius: 16, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', ...shadow, shadowOpacity: 0.2, shadowRadius: 8, elevation: 6,
  },
});

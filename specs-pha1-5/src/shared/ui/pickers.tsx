// Bộ chọn màu và biểu tượng dùng cho hạng mục và ví (F02 §6.2, F03 §6.3).
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLOR_PALETTE, ICON_KEYS } from '@/core/palette';
import { Icon } from '../Icon';
import { categoryIcon } from '../icons';
import { colors, sizes } from '../theme';

export function ColorPicker(props: { label: string; value: string; onChange: (c: string) => void; disabled?: boolean; error?: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.label}>{props.label}</Text>
      <View style={styles.wrap}>
        {COLOR_PALETTE.map((c) => {
          const on = c.toLowerCase() === props.value.toLowerCase();
          return (
            <Pressable
              key={c}
              accessibilityRole="button"
              accessibilityLabel={c}
              accessibilityState={{ selected: on }}
              disabled={props.disabled}
              onPress={() => props.onChange(c)}
              style={[styles.dotHit, props.disabled && { opacity: 0.5 }]}
              testID={`color-${c}`}
            >
              <View style={[styles.dot, { backgroundColor: c }, on && styles.dotSelected]}>
                {on ? <Icon name="check" size={18} color={colors.onPrimary} /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
      {props.error ? <Text style={styles.error}>{props.error}</Text> : null}
    </View>
  );
}

export function IconGrid(props: { label: string; value: string; color: string; onChange: (k: string) => void; disabled?: boolean; error?: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.label}>{props.label}</Text>
      <View style={styles.wrap}>
        {ICON_KEYS.map((k) => {
          const on = k === props.value;
          return (
            <Pressable
              key={k}
              accessibilityRole="button"
              accessibilityLabel={k}
              accessibilityState={{ selected: on }}
              disabled={props.disabled}
              onPress={() => props.onChange(k)}
              style={[styles.iconHit, on && { backgroundColor: props.color }, props.disabled && { opacity: 0.5 }]}
              testID={`icon-${k}`}
            >
              <Icon name={categoryIcon(k)} size={22} color={on ? colors.onPrimary : colors.onSurface} />
            </Pressable>
          );
        })}
      </View>
      {props.error ? <Text style={styles.error}>{props.error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  dotHit: { width: sizes.minTouch, height: sizes.minTouch, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  dotSelected: { borderWidth: 2, borderColor: colors.onSurface },
  iconHit: {
    width: sizes.minTouch,
    height: sizes.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
  },
  error: { color: colors.danger, fontSize: 12, fontWeight: '500', marginTop: 4 },
});

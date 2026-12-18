import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '@/core/i18n/vi';
import { Icon } from '@/shared/Icon';
import { categoryIcon } from '@/shared/icons';
import { colors, sizes } from '@/shared/theme';
import { IconBadge } from '@/shared/ui';
import type { Category } from '../types';
import { CategoryPickerSheet } from './CategoryPickerSheet';

/**
 * Chọn danh mục nhanh (10 §8, SCR-24): lưới 3 cột sắc nét (5 danh mục + ô "Khác")
 * mở `CategoryPickerSheet` dùng chung ở chế độ `pick`.
 */
export function CategoryPicker(props: {
  categories: Category[];
  value: string | null;
  onChange: (id: string) => void;
  disabledIds?: readonly string[];
  testID?: string;
}) {
  const [open, setOpen] = useState(false);
  const disabledSet = new Set(props.disabledIds ?? []);

  const sorted = [...props.categories];
  const head = sorted.slice(0, 5);
  const picked = sorted.find((c) => c.id === props.value);
  const shown = picked && !head.some((c) => c.id === picked.id) ? [...head.slice(0, 4), picked] : head;

  const pick = (id: string) => {
    props.onChange(id);
    setOpen(false);
  };

  return (
    <View testID={props.testID ?? 'category-picker-root'}>
      <View style={styles.tiles}>
        {shown.map((c) => {
          const disabled = disabledSet.has(c.id);
          const on = !disabled && c.id === props.value;
          return (
            <Pressable
              key={c.id}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityState={{ selected: on, disabled }}
              onPress={() => !disabled && props.onChange(c.id)}
              style={[styles.tile, on && styles.tileOn, disabled && styles.tileDisabled]}
              testID={`category-picker-${c.id}`}
            >
              <IconBadge icon={categoryIcon(c.icon)} color={c.color} size={36} />
              <Text style={[styles.tileText, on && styles.tileTextOn]} numberOfLines={1}>
                {c.name}
              </Text>
              {on ? (
                <View style={styles.tick}>
                  <Icon name="check-circle" size={16} color={colors.primary} />
                </View>
              ) : null}
            </Pressable>
          );
        })}
        <Pressable accessibilityRole="button" onPress={() => setOpen(true)} style={styles.tile} testID="category-picker-all">
          <View style={styles.moreIcon}>
            <Icon name="apps" size={20} color={colors.primaryStrong} />
          </View>
          <Text style={[styles.tileText, styles.moreText]} numberOfLines={1}>
            {t('category.picker.other')}
          </Text>
        </Pressable>
      </View>

      <CategoryPickerSheet
        visible={open}
        mode="pick"
        categories={sorted}
        selectedId={props.value}
        disabledIds={props.disabledIds}
        onSelect={pick}
        onClose={() => setOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: {
    width: '31.5%',
    minHeight: 78,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    gap: 6,
    borderRadius: sizes.radius,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.surfaceContainerHigh,
  },
  tileOn: {
    backgroundColor: colors.secondaryContainer,
    borderColor: colors.primary,
  },
  tileDisabled: { opacity: 0.4 },
  moreIcon: {
    width: 36,
    height: 36,
    borderRadius: sizes.radius,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileText: { fontSize: 12, fontWeight: '600', color: colors.onSurface, width: '100%', textAlign: 'center' },
  tileTextOn: { color: colors.primaryStrong, fontWeight: '700' },
  moreText: { color: colors.primaryStrong },
  tick: { position: 'absolute', top: 5, right: 5 },
});

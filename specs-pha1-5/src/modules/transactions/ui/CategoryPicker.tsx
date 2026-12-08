import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { t } from '@/core/i18n/vi';
import { compareNamesVi, normalizeNameKey } from '@/core/text';
import { Icon } from '@/shared/Icon';
import { categoryIcon } from '@/shared/icons';
import { colors, sizes } from '@/shared/theme';
import { BottomSheet, IconBadge } from '@/shared/ui';
import type { Category } from '../types';

/**
 * Chọn danh mục (10 §8, SCR-24): lưới 3 cột sắc nét (5 danh mục + ô "Khác") mở bảng chọn có ô tìm kiếm.
 * Khi được chọn, ô nổi viền màu thương hiệu và nền mint nhạt thay vì tô khối tối nặng nề.
 */
export function CategoryPicker(props: {
  categories: Category[];
  value: string | null;
  onChange: (id: string) => void;
  disabledIds?: readonly string[];
  testID?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const disabledSet = new Set(props.disabledIds ?? []);
  const sorted = [...props.categories];
  const head = sorted.slice(0, 5);
  const picked = sorted.find((c) => c.id === props.value);
  const shown = picked && !head.some((c) => c.id === picked.id) ? [...head.slice(0, 4), picked] : head;
  const key = normalizeNameKey(q);
  const filtered = sorted
    .filter((c) => key === '' || normalizeNameKey(c.name).includes(key))
    .sort((a, b) => compareNamesVi(a.name, b.name));
  const pick = (id: string) => {
    props.onChange(id);
    setOpen(false);
    setQ('');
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
          <Text style={[styles.tileText, { color: colors.primaryStrong }]} numberOfLines={1}>
            {t('category.picker.other')}
          </Text>
        </Pressable>
      </View>
      <BottomSheet visible={open} onClose={() => setOpen(false)}>
        <Text style={styles.title}>{t('category.picker.title')}</Text>
        <View style={styles.searchWrap}>
          <Icon name="search" size={20} color={colors.muted} />
          <TextInput
            testID="category-sheet-search"
            value={q}
            onChangeText={setQ}
            placeholder={t('category.picker.searchPlaceholder')}
            placeholderTextColor={colors.outline}
            style={styles.searchInput}
          />
        </View>
        {filtered.length === 0 ? <Text style={styles.empty}>{t('category.picker.empty')}</Text> : null}
        <ScrollView style={{ maxHeight: 380 }}>
          <View style={styles.grid}>
            {filtered.map((c) => {
              const disabled = disabledSet.has(c.id);
              const on = !disabled && c.id === props.value;
              return (
                <Pressable
                  key={c.id}
                  disabled={disabled}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on, disabled }}
                  onPress={() => !disabled && pick(c.id)}
                  style={[styles.cell, on && styles.cellOn, disabled && styles.tileDisabled]}
                  testID={`category-sheet-${c.id}`}
                >
                  <IconBadge icon={categoryIcon(c.icon)} color={c.color} size={42} />
                  <Text style={[styles.cellText, on && styles.tileTextOn]} numberOfLines={2}>
                    {c.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </BottomSheet>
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
    borderRadius: 12,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileText: { fontSize: 12, fontWeight: '600', color: colors.onSurface, width: '100%', textAlign: 'center' },
  tileTextOn: { color: colors.primaryStrong, fontWeight: '700' },
  tick: { position: 'absolute', top: 5, right: 5 },
  title: { fontSize: 18, fontWeight: '700', color: colors.onSurface, marginBottom: 10 },
  searchWrap: {
    minHeight: sizes.minTouch,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: sizes.radius,
    paddingHorizontal: 12,
    marginBottom: 12,
    backgroundColor: colors.surfaceContainerLow,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.onSurface, minHeight: sizes.minTouch },
  empty: { color: colors.muted, textAlign: 'center', padding: 20, fontSize: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: {
    width: '23.5%',
    minHeight: 88,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cellOn: { backgroundColor: colors.secondaryContainer, borderColor: colors.primary },
  cellText: { fontSize: 12, fontWeight: '500', textAlign: 'center', color: colors.onSurface, marginTop: 6 },
});

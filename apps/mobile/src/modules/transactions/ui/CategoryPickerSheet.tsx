import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { t } from '@/core/i18n/vi';
import { compareNamesVi, normalizeNameKey } from '@/core/text';
import { Icon } from '@/shared/Icon';
import { categoryIcon } from '@/shared/icons';
import { colors, sizes } from '@/shared/theme';
import { Banner, BottomSheet, IconBadge } from '@/shared/ui';
import type { Category } from '../types';

export type CategoryPickerSheetMode = 'pick' | 'change';

/**
 * SCR-24 Bảng chọn danh mục đầy đủ dùng chung (REQ-F02-05, REQ-F02-08).
 * Hỗ trợ hai chế độ: `pick` ("Chọn danh mục") và `change` ("Đổi danh mục").
 */
export function CategoryPickerSheet(props: {
  visible: boolean;
  mode?: CategoryPickerSheetMode;
  categories: Category[];
  selectedId: string | null;
  disabledIds?: readonly string[];
  busy?: boolean;
  error?: string | null;
  onSelect: (categoryId: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const mode = props.mode ?? 'pick';
  const disabledSet = new Set(props.disabledIds ?? []);

  useEffect(() => {
    if (!props.visible) setQuery('');
  }, [props.visible]);

  const key = normalizeNameKey(query);
  const filtered = [...props.categories]
    .filter((c) => key === '' || normalizeNameKey(c.name).includes(key))
    .sort((a, b) => compareNamesVi(a.name, b.name));

  const title = mode === 'change' ? t('category.picker.changeTitle') : t('category.picker.title');

  return (
    <BottomSheet visible={props.visible} onClose={props.onClose} locked={props.busy}>
      <Text style={styles.title} testID="category-sheet-title">
        {title}
      </Text>
      {props.error ? <Banner tone="danger" text={props.error} testID="category-sheet-error" /> : null}
      <View style={styles.searchWrap}>
        <Icon name="search" size={20} color={colors.muted} />
        <TextInput
          testID="category-sheet-search"
          value={query}
          onChangeText={setQuery}
          placeholder={t('category.picker.searchPlaceholder')}
          placeholderTextColor={colors.outline}
          editable={!props.busy}
          style={styles.searchInput}
        />
      </View>
      {filtered.length === 0 ? <Text style={styles.empty}>{t('category.picker.empty')}</Text> : null}
      <ScrollView style={styles.scroll}>
        <View style={styles.grid}>
          {filtered.map((c) => {
            const isDisabled = disabledSet.has(c.id);
            const on = !isDisabled && c.id === props.selectedId;
            const disabled = Boolean(props.busy) || isDisabled;
            return (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityState={{ selected: on, disabled }}
                disabled={disabled}
                onPress={() => !disabled && props.onSelect(c.id)}
                style={({ pressed }) => [
                  styles.cell,
                  on && styles.cellOn,
                  isDisabled && styles.cellDisabled,
                  pressed && !disabled && styles.cellPressed,
                ]}
                testID={`category-sheet-${c.id}`}
              >
                <IconBadge icon={categoryIcon(c.icon)} color={c.color} size={42} />
                <Text style={[styles.cellText, on && styles.cellTextOn]} numberOfLines={2}>
                  {c.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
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
  scroll: { maxHeight: 380 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: {
    width: '23.5%',
    minHeight: 88,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    borderRadius: sizes.radius,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cellOn: { backgroundColor: colors.secondaryContainer, borderColor: colors.primary },
  cellDisabled: { opacity: 0.4 },
  cellPressed: { opacity: 0.85 },
  cellText: { fontSize: 12, fontWeight: '500', textAlign: 'center', color: colors.onSurface, marginTop: 6 },
  cellTextOn: { color: colors.primaryStrong, fontWeight: '700' },
});

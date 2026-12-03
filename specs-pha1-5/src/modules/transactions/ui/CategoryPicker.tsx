import { Icon, type IconName } from '@/shared/Icon';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { compareNamesVi, normalizeNameKey } from '@/core/text';
import { categoryIcon } from '@/shared/icons';
import { colors, sizes } from '@/shared/theme';
import { BottomSheet } from '@/shared/ui';
import type { Category } from '../types';

/**
 * Chọn hạng mục (10 §8, SCR-24): hàng chip cuộn ngang + "Xem tất cả" mở bảng chọn có ô tìm.
 * Màn hình gọi cấp danh sách đã lọc đúng loại và chưa lưu trữ (trừ hạng mục đang giữ khi sửa).
 */
export function CategoryPicker(props: {
  categories: Category[];
  value: string | null;
  onChange: (id: string) => void;
  testID?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const sorted = [...props.categories];
  // Hiện tối đa 5 ô; nếu hạng mục đang chọn nằm ngoài thì thay ô cuối bằng nó (GUI: lưới 3 cột + ô "Xem tất cả")
  const head = sorted.slice(0, 5);
  const picked = sorted.find((c) => c.id === props.value);
  const shown = picked && !head.some((c) => c.id === picked.id) ? [...head.slice(0, 4), picked] : head;
  const key = normalizeNameKey(q);
  const filtered = sorted.filter((c) => key === '' || normalizeNameKey(c.name).includes(key)).sort((a, b) => compareNamesVi(a.name, b.name));
  const pick = (id: string) => {
    props.onChange(id);
    setOpen(false);
    setQ('');
  };
  return (
    <View testID={props.testID ?? 'category-picker-root'}>
      <View style={styles.tiles}>
        {shown.map((c) => {
          const on = c.id === props.value;
          return (
            <Pressable key={c.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => props.onChange(c.id)} style={[styles.tile, on && styles.tileOn]} testID={`category-picker-${c.id}`}>
              <View style={[styles.tileIcon, on && { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                <Icon name={categoryIcon(c.icon)} size={20} color={on ? '#FFFFFF' : c.color} />
              </View>
              <Text style={[styles.tileText, on && { color: '#FFFFFF', fontWeight: '700' }]} numberOfLines={1}>{c.name}</Text>
              {on ? <View style={styles.tick}><Icon name="check-circle" size={14} color="#FFFFFF" /></View> : null}
            </Pressable>
          );
        })}
        <Pressable accessibilityRole="button" onPress={() => setOpen(true)} style={styles.tile} testID="category-picker-all">
          <View style={styles.tileIcon}><Icon name="more-horiz" size={20} color={colors.muted} /></View>
          <Text style={styles.tileText} numberOfLines={1}>Xem tất cả</Text>
        </Pressable>
      </View>
      <BottomSheet visible={open} onClose={() => setOpen(false)}>
        <Text style={styles.title}>Chọn hạng mục</Text>
        <TextInput testID="category-sheet-search" value={q} onChangeText={setQ} placeholder="Tìm hạng mục" style={styles.search} />
        {filtered.length === 0 ? <Text style={styles.empty}>Không tìm thấy hạng mục</Text> : null}
        <ScrollView style={{ maxHeight: 360 }}>
          <View style={styles.grid}>
            {filtered.map((c) => {
              const on = c.id === props.value;
              return (
                <Pressable key={c.id} accessibilityRole="button" onPress={() => pick(c.id)} style={[styles.cell, on && { backgroundColor: c.color }]} testID={`category-sheet-${c.id}`}>
                  <Icon name={categoryIcon(c.icon)} size={28} color={on ? '#FFFFFF' : c.color} />
                  <Text style={[styles.cellText, on && { color: '#FFFFFF' }]} numberOfLines={2}>{c.name}</Text>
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
  tile: { width: '31.5%', minHeight: 72, alignItems: 'center', justifyContent: 'center', padding: 10, borderRadius: sizes.radius, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.surfaceContainerHighest },
  tileOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  tileIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.secondaryContainer, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  tileText: { fontSize: 12, fontWeight: '600', color: colors.onSurface, width: '100%', textAlign: 'center' },
  tick: { position: 'absolute', top: 6, right: 6 },
  title: { fontSize: 18, fontWeight: '700', color: colors.onSurface, marginBottom: 8 },
  search: { minHeight: sizes.minTouch, borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 12, marginBottom: 8, fontSize: 16 },
  empty: { color: colors.muted, textAlign: 'center', padding: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '25%', minHeight: 84, alignItems: 'center', justifyContent: 'center', padding: 6, borderRadius: 12 },
  cellText: { fontSize: 12, textAlign: 'center', color: colors.onSurface, marginTop: 4 },
});

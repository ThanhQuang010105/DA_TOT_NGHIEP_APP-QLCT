import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { t, type ViKey } from '@/core/i18n/vi';
import { MAX_TAGS_PER_TRANSACTION } from '@/core/palette';
import { normalizeNameKey, normalizeTagName, validateTagName } from '@/core/text';
import { colors, sizes } from '@/shared/theme';
import { Chip } from '@/shared/ui';
import type { TagService, TagWithCount } from '../types';

/** SCR-25: nhập và chọn thẻ (nhúng trong SCR-10/11). Dấu phẩy, Enter hoặc nút Thêm chốt một thẻ. */
export function TagInput(props: { tags: TagService; value: string[]; onChange: (v: string[]) => void; error?: string }) {
  const [text, setText] = useState('');
  const [local, setLocal] = useState<string | undefined>();
  const [suggestions, setSuggestions] = useState<TagWithCount[]>([]);

  useEffect(() => {
    let alive = true;
    props.tags.search(text, props.value).then((r) => alive && setSuggestions(r)).catch(() => alive && setSuggestions([]));
    return () => {
      alive = false;
    };
  }, [text, props.value, props.tags]);

  const commit = (raw: string) => {
    const name = normalizeTagName(raw);
    if (name === '') return;
    const code = validateTagName(name);
    if (code) return void setLocal(t(`error.${code}` as ViKey));
    if (props.value.some((v) => normalizeNameKey(v) === normalizeNameKey(name))) {
      setText('');
      return void setLocal(undefined);
    }
    if (props.value.length >= MAX_TAGS_PER_TRANSACTION) return void setLocal(t('error.TAG_TOO_MANY'));
    props.onChange([...props.value, name]);
    setText('');
    setLocal(undefined);
  };
  const onChangeText = (v: string) => {
    if (v.includes(',')) {
      const parts = v.split(',');
      parts.slice(0, -1).forEach(commit);
      setText(parts[parts.length - 1]);
    } else setText(v);
  };
  const typed = normalizeTagName(text);
  const canCreate = typed !== '' && !validateTagName(typed) && !suggestions.some((s) => normalizeNameKey(s.name) === normalizeNameKey(typed));

  return (
    <View testID="tag-input-root">
      <Text style={styles.label}>Thẻ (không bắt buộc)</Text>
      <View style={styles.chips}>
        {props.value.map((v) => (
          <Chip key={v} label={`#${v}`} selected onPress={() => {}} onRemove={() => props.onChange(props.value.filter((x) => x !== v))} />
        ))}
      </View>
      <View style={styles.inputRow}>
        <TextInput
          testID="tag-input-text"
          value={text}
          onChangeText={onChangeText}
          onSubmitEditing={() => commit(text)}
          placeholder="Gõ để tìm hoặc tạo thẻ"
          style={styles.input}
          blurOnSubmit={false}
        />
        <Pressable accessibilityRole="button" onPress={() => commit(text)} style={styles.add} testID="tag-input-add">
          <Text style={styles.addText}>Thêm</Text>
        </Pressable>
      </View>
      {props.error || local ? <Text style={styles.error}>{local ?? props.error}</Text> : null}
      <View style={styles.chips}>
        {suggestions.map((s) => (
          <Chip key={s.id} testID={`tag-suggest-${s.id}`} label={`#${s.name}`} onPress={() => commit(s.name)} />
        ))}
        {canCreate ? <Chip testID="tag-create" label={`Tạo thẻ #${typed}`} onPress={() => commit(typed)} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: sizes.body, color: colors.muted, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 6 },
  inputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: { flex: 1, minHeight: sizes.minTouch, borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 12, fontSize: 16, backgroundColor: colors.surface },
  add: { minHeight: sizes.minTouch, minWidth: sizes.minTouch, paddingHorizontal: 12, justifyContent: 'center' },
  addText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  error: { color: colors.danger, fontSize: 13, marginBottom: 4 },
});

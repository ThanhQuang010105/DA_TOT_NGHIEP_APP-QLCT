import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { t, tf, type ViKey } from '@/core/i18n/vi';
import { MAX_TAGS_PER_TRANSACTION } from '@/core/palette';
import { normalizeNameKey, normalizeTagName, validateTagName } from '@/core/text';
import { colors, sizes, tabular } from '@/shared/theme';
import { Chip } from '@/shared/ui';
import type { TagService, TagWithCount } from '../types';

/** SCR-25: nhập và chọn thẻ (nhúng trong SCR-10/11). Dấu phẩy, Enter hoặc nút Thêm chốt một thẻ. */
export function TagInput(props: { tags: TagService; value: string[]; onChange: (v: string[]) => void; error?: string }) {
  const [text, setText] = useState('');
  const [local, setLocal] = useState<string | undefined>();
  const [suggestions, setSuggestions] = useState<TagWithCount[]>([]);

  useEffect(() => {
    let alive = true;
    props.tags
      .search(text, props.value)
      .then((r) => alive && setSuggestions(r))
      .catch(() => alive && setSuggestions([]));
    return () => {
      alive = false;
    };
  }, [text, props.value, props.tags]);

  const commitList = (rawItems: string[]) => {
    const next = [...props.value];
    let err: string | undefined;
    for (const raw of rawItems) {
      const name = normalizeTagName(raw);
      if (name === '') continue;
      const code = validateTagName(name);
      if (code) {
        err = t(`error.${code}` as ViKey);
        break;
      }
      if (next.some((v) => normalizeNameKey(v) === normalizeNameKey(name))) continue;
      if (next.length >= MAX_TAGS_PER_TRANSACTION) {
        err = t('error.TAG_TOO_MANY');
        break;
      }
      next.push(name);
    }
    if (next.length !== props.value.length) props.onChange(next);
    setLocal(err);
    if (!err) setText('');
  };

  const commit = (raw: string) => commitList([raw]);

  const onChangeText = (v: string) => {
    if (local) setLocal(undefined);
    if (v.includes(',')) {
      const parts = v.split(',');
      commitList(parts.slice(0, -1));
      setText(parts[parts.length - 1]);
    } else {
      setText(v);
    }
  };

  const removeTag = (target: string) => {
    if (local) setLocal(undefined);
    props.onChange(props.value.filter((x) => x !== target));
  };

  const typed = normalizeTagName(text);
  const typedKey = normalizeNameKey(typed);
  const alreadySelected = typed !== '' && props.value.some((v) => normalizeNameKey(v) === typedKey);
  const alreadySuggested = typed !== '' && suggestions.some((s) => normalizeNameKey(s.name) === typedKey);
  const canCreate = typed !== '' && !validateTagName(typed) && !alreadySelected && !alreadySuggested;

  return (
    <View testID="tag-input-root">
      <View style={styles.labelRow}>
        <Text style={styles.label}>{t('tag.input.label')}</Text>
        <Text style={styles.counter} testID="tag-input-counter">
          {tf('tag.input.counter', { n: props.value.length, max: MAX_TAGS_PER_TRANSACTION })}
        </Text>
      </View>
      {props.value.length > 0 ? (
        <View style={styles.chips}>
          {props.value.map((v) => (
            <Chip key={v} label={`#${v}`} selected onPress={() => {}} onRemove={() => removeTag(v)} />
          ))}
        </View>
      ) : null}
      <View style={styles.inputRow}>
        <TextInput
          testID="tag-input-text"
          value={text}
          onChangeText={onChangeText}
          onSubmitEditing={() => commit(text)}
          placeholder={t('tag.input.placeholder')}
          placeholderTextColor={colors.outline}
          style={styles.input}
          blurOnSubmit={false}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => commit(text)}
          style={({ pressed }) => [styles.add, pressed && styles.addPressed]}
          testID="tag-input-add"
        >
          <Text style={styles.addText}>{t('tag.input.add')}</Text>
        </Pressable>
      </View>
      {props.error || local ? <Text style={styles.error}>{local ?? props.error}</Text> : null}
      {suggestions.length > 0 || canCreate ? (
        <View style={styles.suggestChips}>
          {suggestions.map((s) => (
            <Chip key={s.id} testID={`tag-suggest-${s.id}`} label={`#${s.name}`} onPress={() => commit(s.name)} />
          ))}
          {canCreate ? (
            <Chip testID="tag-create" label={tf('tag.input.createChip', { name: typed })} onPress={() => commit(typed)} />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  label: { fontSize: 13, fontWeight: '600', color: colors.muted },
  counter: { fontSize: 12, fontWeight: '600', color: colors.outline, ...tabular },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  suggestChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  inputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    flex: 1,
    minHeight: sizes.minTouch,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: sizes.radius,
    paddingHorizontal: 12,
    fontSize: 15,
    color: colors.onSurface,
    backgroundColor: colors.surface,
  },
  add: {
    minHeight: sizes.minTouch,
    minWidth: sizes.minTouch,
    paddingHorizontal: 14,
    borderRadius: sizes.radius,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPressed: { opacity: 0.8 },
  addText: { color: colors.primaryStrong, fontWeight: '700', fontSize: 14 },
  error: { color: colors.danger, fontSize: 12, fontWeight: '500', marginTop: 4 },
});

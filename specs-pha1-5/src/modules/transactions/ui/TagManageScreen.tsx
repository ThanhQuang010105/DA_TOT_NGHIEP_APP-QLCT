import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { t, tf } from '@/core/i18n/vi';
import { compareNamesVi, normalizeNameKey, normalizeTagName } from '@/core/text';
import { notifyDataChanged } from '@/shared/dataEvents';
import { useLoad } from '@/shared/hooks';
import { Icon } from '@/shared/Icon';
import { colors, shadow, sizes } from '@/shared/theme';
import { Async, BottomSheet, Button, ConfirmDialog, EmptyState, IconBadge, ListRow, Screen, TextField, useSnackbar } from '@/shared/ui';
import type { TagWithCount, TransactionUi } from '../types';

interface EditingTag {
  id: string;
  name: string;
  count: number;
}

/** SCR-22 Quản lý thẻ và SCR-23 sửa / xóa thẻ trong bảng trượt (REQ-F02-07). */
export function TagManageScreen(props: { ui: TransactionUi }) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<EditingTag | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const { state, reload } = useLoad(() => props.ui.tags.list());

  const open = (g: TagWithCount) => {
    setEditing({ id: g.id, name: g.name, count: g.usageCount });
    setName(g.name);
    setError(undefined);
  };

  const closeSheet = () => {
    if (busy) return;
    setEditing(null);
    setError(undefined);
  };

  const save = async () => {
    if (!editing || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      const r = await props.ui.tags.rename(editing.id, name);
      if (!r.ok) return void setError(r.error.message);
      setEditing(null);
      notifyDataChanged();
      reload();
      snackbar.show({ message: t('tag.edit.renameSuccess') });
    } catch {
      setError(t('tag.edit.saveError'));
    } finally {
      setBusy(false);
    }
  };

  const del = async () => {
    if (!editing || busy) return;
    setConfirmDel(false);
    setBusy(true);
    setError(undefined);
    try {
      const r = await props.ui.tags.remove(editing.id);
      if (!r.ok) return void setError(r.error.message);
      setEditing(null);
      notifyDataChanged();
      reload();
      snackbar.show({ message: t('tag.edit.deleteSuccess') });
    } catch {
      setError(t('tag.edit.saveError'));
    } finally {
      setBusy(false);
    }
  };

  const key = normalizeNameKey(normalizeTagName(q));
  const deleteBody =
    editing && editing.count > 0
      ? tf('tag.deleteConfirm.bodyUsed', { n: editing.count })
      : t('tag.deleteConfirm.bodyUnused');

  return (
    <Screen scroll={false}>
      <View style={styles.container}>
        <View style={styles.searchWrap}>
          <Icon name="search" size={20} color={colors.muted} />
          <TextInput
            testID="tag-search"
            value={q}
            onChangeText={setQ}
            placeholder={t('tag.manage.searchPlaceholder')}
            placeholderTextColor={colors.outline}
            style={styles.searchInput}
          />
        </View>
        <Async state={state} onRetry={reload} errorMessage={t('tag.manage.loadError')} skeletonLines={6}>
          {(tags) => {
            if (tags.length === 0) {
              return <EmptyState icon="sell" message={t('tag.manage.empty')} />;
            }
            const list = tags
              .filter((g) => key === '' || normalizeNameKey(g.name).includes(key))
              .sort((a, b) => compareNamesVi(a.name, b.name));
            if (list.length === 0) {
              return <EmptyState icon="search-off" message={t('tag.manage.searchEmpty')} testID="tag-search-empty" />;
            }
            return (
              <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.list}>
                  {list.map((g) => (
                    <ListRow
                      key={g.id}
                      testID={`tag-row-${g.id}`}
                      title={`#${g.name}`}
                      subtitle={tf('tag.manage.usageCount', { n: g.usageCount })}
                      left={<IconBadge icon="sell" color={colors.primary} size={38} />}
                      right={
                        <Pressable
                          testID={`tag-filter-${g.id}`}
                          accessibilityRole="button"
                          accessibilityLabel={t('tag.manage.viewTransactions')}
                          style={styles.filterBtn}
                          onPress={() =>
                            router.push({
                              pathname: '/transactions',
                              params: { filter: encodeURIComponent(JSON.stringify({ tagId: g.id })) },
                            })
                          }
                        >
                          <Icon name="open-in-new" size={18} color={colors.primaryStrong} />
                        </Pressable>
                      }
                      onPress={() => open(g)}
                    />
                  ))}
                </View>
              </ScrollView>
            );
          }}
        </Async>
      </View>

      <BottomSheet visible={editing !== null} onClose={closeSheet} locked={busy}>
        <TextField
          testID="tag-edit-name"
          label={t('tag.edit.label')}
          value={name}
          onChangeText={(v) => {
            setName(v);
            if (error) setError(undefined);
          }}
          maxLength={20}
          counterFrom={0}
          editable={!busy}
          error={error}
        />
        <View style={styles.sheetActions}>
          <View style={styles.sheetActionCol}>
            <Button testID="tag-delete" variant="danger" label={t('tag.edit.delete')} onPress={() => setConfirmDel(true)} disabled={busy} />
          </View>
          <View style={styles.sheetActionCol}>
            <Button testID="tag-save" label={t('common.save')} onPress={() => void save()} disabled={busy} />
          </View>
        </View>
      </BottomSheet>

      <ConfirmDialog
        visible={confirmDel}
        title={tf('tag.deleteConfirm.title', { name: editing?.name ?? '' })}
        body={deleteBody}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        destructive
        onCancel={() => setConfirmDel(false)}
        onConfirm={() => void del()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, flex: 1 },
  scrollContent: { paddingBottom: 24 },
  list: {
    borderRadius: sizes.radiusCard,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  searchWrap: {
    minHeight: sizes.minTouch,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: sizes.radius,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.onSurface, minHeight: sizes.minTouch },
  filterBtn: {
    minWidth: 40,
    minHeight: 40,
    borderRadius: 10,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetActions: { flexDirection: 'row', gap: 12 },
  sheetActionCol: { flex: 1 },
});

import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { t } from '@/core/i18n/vi';
import { COLOR_PALETTE } from '@/core/palette';
import { compareNamesVi, normalizeNameKey, normalizeTagName } from '@/core/text';
import type { AppError, CategoryKind } from '@/core/types';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { Icon } from '@/shared/Icon';
import { categoryIcon } from '@/shared/icons';
import { colors, shadow, sizes } from '@/shared/theme';
import {
  Async, Banner, BottomSheet, Button, Card, ColorPicker, ConfirmDialog, EmptyState, IconBadge, IconGrid, ListRow, Screen, SectionHeader,
  Segmented, TextField, useDiscardGuard, useSnackbar,
} from '@/shared/ui';
import type { Category, TransactionUi } from '../types';

const KINDS: { value: CategoryKind; label: string }[] = [
  { value: 'expense', label: 'Danh mục Chi' },
  { value: 'income', label: 'Danh mục Thu' },
];

/** SCR-20 Quản lý danh mục. */
export function CategoryManageScreen(props: { ui: TransactionUi }) {
  const router = useRouter();
  const [kind, setKind] = useState<CategoryKind>('expense');
  const [showArchived, setShowArchived] = useState(false);
  const { state, reload } = useLoad(() => props.ui.categories.list(kind, { includeArchived: true }), [kind]);
  return (
    <Screen
      footer={<Button testID="category-add" label="+ Thêm danh mục" onPress={() => router.push(`/settings/category/new?kind=${kind}`)} />}
    >
      <Segmented options={KINDS} value={kind} onChange={setKind} testID="category-kind" />
      <Async state={state} onRetry={reload} errorMessage="Không tải được danh mục.">
        {(all) => {
          const active = all.filter((c) => !c.archivedAt);
          const archived = all.filter((c) => c.archivedAt);
          if (all.length === 0) return <EmptyState message="Chưa có danh mục nào." actionLabel="Thêm danh mục" onAction={() => router.push(`/settings/category/new?kind=${kind}`)} />;
          const row = (c: Category) => (
            <ListRow
              key={c.id}
              testID={`category-row-${c.id}`}
              title={c.name}
              subtitle={c.isDefault ? 'Mặc định hệ thống' : undefined}
              left={<IconBadge icon={categoryIcon(c.icon)} color={c.color} />}
              chevron
              onPress={() => router.push(`/settings/category/${c.id}`)}
            />
          );
          return (
            <View style={{ gap: 10 }}>
              <View style={styles.list}>{active.map(row)}</View>
              {archived.length > 0 ? (
                <View style={{ gap: 6 }}>
                  <SectionHeader title={`Đã lưu trữ (${archived.length})`} actionLabel={showArchived ? 'Thu gọn' : 'Mở'} onAction={() => setShowArchived((v) => !v)} />
                  {showArchived ? <View style={styles.list}>{archived.map(row)}</View> : null}
                </View>
              ) : null}
            </View>
          );
        }}
      </Async>
    </Screen>
  );
}

/** SCR-21 Thêm / sửa danh mục (`id === 'new'` là thêm). */
export function CategoryFormScreen(props: { ui: TransactionUi; id: string; kind?: CategoryKind }) {
  const isNew = props.id === 'new';
  const { state, reload } = useLoad(async () => {
    if (isNew) {
      const list = await props.ui.categories.list(props.kind ?? 'expense', { includeArchived: true });
      return { category: null as Category | null, used: list.map((c) => c.color.toUpperCase()) };
    }
    const r = await props.ui.categories.get(props.id);
    return { category: r.ok ? r.value : null, used: [] as string[] };
  }, [props.id]);
  return (
    <Async state={state} onRetry={reload} errorMessage="Không tải được danh mục.">
      {(d) => (!isNew && !d.category ? <GoneBack /> : <CategoryForm ui={props.ui} isNew={isNew} category={d.category} kind={props.kind ?? 'expense'} used={d.used} />)}
    </Async>
  );
}

function GoneBack() {
  const router = useRouter();
  const snackbar = useSnackbar();
  React.useEffect(() => {
    snackbar.show({ message: 'Danh mục không còn tồn tại.' });
    router.back();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

function CategoryForm(props: { ui: TransactionUi; isNew: boolean; category: Category | null; kind: CategoryKind; used: string[] }) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const c = props.category;
  const readOnly = !!c?.archivedAt;
  const id = useRef(c?.id ?? props.ui.newId()).current;
  const [kind, setKind] = useState<CategoryKind>(c?.kind ?? props.kind);
  const [name, setName] = useState(c?.name ?? '');
  const [icon, setIcon] = useState(c?.icon ?? 'ellipsis');
  const [color, setColor] = useState<string>(c?.color ?? COLOR_PALETTE.find((x) => !props.used.includes(x)) ?? COLOR_PALETTE[9]);
  const [error, setError] = useState<AppError | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const guard = useDiscardGuard(dirty && !busy);
  const touch = <T,>(set: (v: T) => void) => (v: T) => {
    setDirty(true);
    set(v);
  };
  const protectedCat = c?.code === 'other_expense' || c?.code === 'other_income';

  const done = (msg: string) => {
    setDirty(false);
    notifyDataChanged();
    snackbar.show({ message: msg });
    router.back();
  };
  const save = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = c ? await props.ui.categories.update(c.id, { name, icon, color }) : await props.ui.categories.create({ id, kind, name, icon, color });
      if (!r.ok) return void setError(r.error);
      done(c ? 'Đã lưu thay đổi' : 'Đã thêm danh mục');
    } catch {
      setError({ code: 'SAVE_ERROR', message: 'Không lưu được danh mục. Vui lòng thử lại.' });
    } finally {
      setBusy(false);
    }
  };
  const archive = async () => {
    setConfirm(false);
    if (!c) return;
    const r = await props.ui.categories.archive(c.id);
    if (!r.ok) return void setError(r.error);
    done('Đã lưu trữ danh mục');
  };
  const restore = async () => {
    if (!c) return;
    const r = await props.ui.categories.restore(c.id);
    if (!r.ok) return void setError(r.error);
    done('Đã khôi phục danh mục');
  };

  return (
    <Screen footer={readOnly ? <Button testID="category-restore" label="Khôi phục" onPress={restore} /> : <Button testID="category-save" label={t('common.save')} onPress={save} disabled={busy} />}>
      {guard}
      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} /> : null}
      {readOnly ? <Banner tone="warning" text="Danh mục đã lưu trữ. Hãy khôi phục danh mục trước khi sửa." /> : null}

      <Card>
        <View style={styles.previewHead}>
          <IconBadge icon={categoryIcon(icon)} color={color} size={52} />
          <View style={{ flex: 1 }}>
            <Text style={styles.previewTitle} numberOfLines={1}>{name.trim() || 'Tên danh mục mới'}</Text>
            <Text style={styles.previewSub}>{kind === 'expense' ? 'Danh mục Chi tiêu' : 'Danh mục Thu nhập'}</Text>
          </View>
        </View>
        <TextField testID="category-name" label="Tên danh mục" value={name} onChangeText={touch(setName)} maxLength={30} counterFrom={20} editable={!readOnly} error={fieldMsg(error, 'name')} />
        {props.isNew ? <Segmented options={KINDS} value={kind} onChange={touch(setKind)} testID="category-form-kind" /> : null}
      </Card>

      <Card>
        <IconGrid label="Biểu tượng đại diện" value={icon} color={color} onChange={touch(setIcon)} disabled={readOnly} error={fieldMsg(error, 'icon')} />
        <ColorPicker label="Màu sắc nhận diện" value={color} onChange={touch(setColor)} disabled={readOnly} error={fieldMsg(error, 'color')} />
      </Card>

      {!props.isNew && !readOnly && !protectedCat ? <Button testID="category-archive" variant="danger" label="Lưu trữ danh mục" onPress={() => setConfirm(true)} /> : null}
      <ConfirmDialog visible={confirm} title="Lưu trữ danh mục?" body="Giao dịch cũ vẫn giữ nguyên. Danh mục sẽ không còn trong danh sách chọn." confirmLabel="Lưu trữ" cancelLabel={t('common.cancel')} destructive onCancel={() => setConfirm(false)} onConfirm={archive} />
    </Screen>
  );
}

/** SCR-22 Quản lý thẻ và SCR-23 sửa thẻ (bảng trượt). */
export function TagManageScreen(props: { ui: TransactionUi }) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<{ id: string; name: string; count: number } | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [confirmDel, setConfirmDel] = useState(false);
  const { state, reload } = useLoad(() => props.ui.tags.list());

  const open = (g: { id: string; name: string; usageCount: number }) => {
    setEditing({ id: g.id, name: g.name, count: g.usageCount });
    setName(g.name);
    setError(undefined);
  };
  const save = async () => {
    if (!editing) return;
    const r = await props.ui.tags.rename(editing.id, name);
    if (!r.ok) return void setError(r.error.message);
    setEditing(null);
    notifyDataChanged();
    reload();
    snackbar.show({ message: 'Đã đổi tên thẻ' });
  };
  const del = async () => {
    if (!editing) return;
    setConfirmDel(false);
    const r = await props.ui.tags.remove(editing.id);
    if (!r.ok) return void setError(r.error.message);
    setEditing(null);
    notifyDataChanged();
    reload();
    snackbar.show({ message: 'Đã xóa thẻ' });
  };

  const key = normalizeNameKey(normalizeTagName(q));
  return (
    <Screen scroll={false}>
      <View style={{ padding: 16, flex: 1 }}>
        <View style={styles.searchWrap}>
          <Icon name="search" size={20} color={colors.muted} />
          <TextInput testID="tag-search" value={q} onChangeText={setQ} placeholder="Tìm kiếm thẻ #..." placeholderTextColor={colors.outline} style={styles.searchInput} />
        </View>
        <Async state={state} onRetry={reload} errorMessage="Không tải được thẻ.">
          {(tags) => {
            const list = tags.filter((g) => key === '' || normalizeNameKey(g.name).includes(key)).sort((a, b) => compareNamesVi(a.name, b.name));
            if (tags.length === 0) return <EmptyState icon="sell" message="Chưa có thẻ nào. Bạn có thể gắn thẻ ngay khi ghi giao dịch." />;
            return (
              <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
                <View style={styles.list}>
                  {list.map((g) => (
                    <ListRow
                      key={g.id}
                      testID={`tag-row-${g.id}`}
                      title={`#${g.name}`}
                      subtitle={`${g.usageCount} giao dịch đã gắn`}
                      left={<IconBadge icon="sell" color={colors.primary} size={38} />}
                      right={
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Xem giao dịch"
                          style={styles.filterBtn}
                          onPress={() => router.push({ pathname: '/transactions', params: { filter: encodeURIComponent(JSON.stringify({ tagId: g.id })) } })}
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
      <BottomSheet visible={editing !== null} onClose={() => setEditing(null)}>
        <TextField testID="tag-edit-name" label="Đổi tên thẻ" value={name} onChangeText={setName} maxLength={20} counterFrom={0} error={error} />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}><Button testID="tag-delete" variant="danger" label="Xóa thẻ" onPress={() => setConfirmDel(true)} /></View>
          <View style={{ flex: 1 }}><Button testID="tag-save" label={t('common.save')} onPress={save} /></View>
        </View>
      </BottomSheet>
      <ConfirmDialog
        visible={confirmDel}
        title={`Xóa thẻ #${editing?.name ?? ''}?`}
        body={`Thẻ sẽ bị gỡ khỏi ${editing?.count ?? 0} giao dịch.`}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        destructive
        onCancel={() => setConfirmDel(false)}
        onConfirm={del}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    borderRadius: sizes.radiusCard,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  previewHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  previewTitle: { fontSize: 17, fontWeight: '700', color: colors.onSurface },
  previewSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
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
  filterBtn: { minWidth: 40, minHeight: 40, borderRadius: 10, backgroundColor: colors.secondaryContainer, alignItems: 'center', justifyContent: 'center' },
});

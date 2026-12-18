import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { t } from '@/core/i18n/vi';
import { COLOR_PALETTE } from '@/core/palette';
import type { AppError, CategoryKind } from '@/core/types';
import { notifyDataChanged } from '@/shared/dataEvents';
import { fieldMsg, topMsg } from '@/shared/errors';
import { useLoad } from '@/shared/hooks';
import { categoryIcon } from '@/shared/icons';
import { colors } from '@/shared/theme';
import {
  Async,
  Banner,
  Button,
  Card,
  ColorPicker,
  ConfirmDialog,
  IconBadge,
  IconGrid,
  Screen,
  Segmented,
  TextField,
  useDiscardGuard,
  useSnackbar,
} from '@/shared/ui';
import { PROTECTED_CATEGORY_CODES } from '../logic/categoryService';
import type { Category, TransactionUi } from '../types';

interface FormLoadedData {
  category: Category | null;
  usedByKind: Record<CategoryKind, string[]>;
}

/** SCR-21 Thêm / sửa / lưu trữ / khôi phục danh mục (`id === 'new'` là thêm mới). */
export function CategoryFormScreen(props: { ui: TransactionUi; id: string; kind?: CategoryKind }) {
  const isNew = props.id === 'new';
  const { state, reload } = useLoad<FormLoadedData>(async () => {
    if (isNew) {
      const [expense, income] = await Promise.all([
        props.ui.categories.list('expense', { includeArchived: true }),
        props.ui.categories.list('income', { includeArchived: true }),
      ]);
      return {
        category: null,
        usedByKind: {
          expense: expense.map((c) => c.color.toUpperCase()),
          income: income.map((c) => c.color.toUpperCase()),
        },
      };
    }
    const r = await props.ui.categories.get(props.id);
    return {
      category: r.ok ? r.value : null,
      usedByKind: { expense: [], income: [] },
    };
  }, [props.id]);

  return (
    <Async state={state} onRetry={reload} errorMessage={t('category.manage.loadError')} skeletonLines={6}>
      {(d) =>
        !isNew && !d.category ? (
          <MissingCategory />
        ) : (
          <CategoryForm
            ui={props.ui}
            isNew={isNew}
            category={d.category}
            kind={props.kind ?? 'expense'}
            usedByKind={d.usedByKind}
          />
        )
      }
    </Async>
  );
}

function MissingCategory() {
  const router = useRouter();
  const snackbar = useSnackbar();
  useEffect(() => {
    snackbar.show({ message: t('category.form.notFound') });
    router.back();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

function pickDefaultColor(used: string[]): string {
  return COLOR_PALETTE.find((x) => !used.includes(x)) ?? COLOR_PALETTE[9];
}

function CategoryForm(props: {
  ui: TransactionUi;
  isNew: boolean;
  category: Category | null;
  kind: CategoryKind;
  usedByKind: Record<CategoryKind, string[]>;
}) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const c = props.category;
  const readOnly = !!c?.archivedAt;
  const id = useRef(c?.id ?? props.ui.newId()).current;
  const [kind, setKind] = useState<CategoryKind>(c?.kind ?? props.kind);
  const [name, setName] = useState(c?.name ?? '');
  const [icon, setIcon] = useState(c?.icon ?? 'ellipsis');
  const [color, setColor] = useState<string>(c?.color ?? pickDefaultColor(props.usedByKind[c?.kind ?? props.kind]));
  const [colorTouched, setColorTouched] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const guard = useDiscardGuard(dirty && !busy);

  const kindOptions: { value: CategoryKind; label: string }[] = [
    { value: 'expense', label: t('category.kind.expense') },
    { value: 'income', label: t('category.kind.income') },
  ];
  const protectedCat = c?.code !== null && c?.code !== undefined && PROTECTED_CATEGORY_CODES.includes(c.code);

  const touch =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      setDirty(true);
      set(v);
    };

  const changeKind = (next: CategoryKind) => {
    setDirty(true);
    setKind(next);
    if (props.isNew && !colorTouched) {
      setColor(pickDefaultColor(props.usedByKind[next]));
    }
  };

  const changeColor = (next: string) => {
    setColorTouched(true);
    setDirty(true);
    setColor(next);
  };

  const finish = (msg: string) => {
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
      const r = c
        ? await props.ui.categories.update(c.id, { name, icon, color })
        : await props.ui.categories.create({ id, kind, name, icon, color });
      if (!r.ok) return void setError(r.error);
      finish(c ? t('category.form.saveSuccessEdit') : t('category.form.saveSuccessCreate'));
    } catch {
      setError({ code: 'SAVE_ERROR', message: t('category.form.saveError') });
    } finally {
      setBusy(false);
    }
  };

  const archive = async () => {
    if (busy || !c) return;
    setConfirmArchive(false);
    setBusy(true);
    setError(null);
    try {
      const r = await props.ui.categories.archive(c.id);
      if (!r.ok) return void setError(r.error);
      finish(t('category.form.archiveSuccess'));
    } catch {
      setError({ code: 'SAVE_ERROR', message: t('category.form.saveError') });
    } finally {
      setBusy(false);
    }
  };

  const restore = async () => {
    if (busy || !c) return;
    setBusy(true);
    setError(null);
    try {
      const r = await props.ui.categories.restore(c.id);
      if (!r.ok) return void setError(r.error);
      finish(t('category.form.restoreSuccess'));
    } catch {
      setError({ code: 'SAVE_ERROR', message: t('category.form.saveError') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      footer={
        readOnly ? (
          <Button testID="category-restore" label={t('category.form.restore')} onPress={() => void restore()} disabled={busy} />
        ) : (
          <Button testID="category-save" label={t('common.save')} onPress={() => void save()} disabled={busy} />
        )
      }
    >
      {guard}
      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} testID="category-form-error" /> : null}
      {readOnly ? <Banner tone="warning" text={t('category.form.archivedBanner')} /> : null}

      <Card>
        <View style={styles.previewHead}>
          <IconBadge icon={categoryIcon(icon)} color={color} size={52} />
          <View style={styles.previewBody}>
            <Text style={styles.previewTitle} numberOfLines={1}>
              {name.trim() || t('category.form.previewPlaceholder')}
            </Text>
            <Text style={styles.previewSub}>
              {kind === 'expense' ? t('category.kind.expenseFull') : t('category.kind.incomeFull')}
            </Text>
          </View>
        </View>
        <TextField
          testID="category-name"
          label={t('category.form.nameLabel')}
          value={name}
          onChangeText={touch(setName)}
          maxLength={30}
          counterFrom={20}
          editable={!readOnly && !busy}
          error={fieldMsg(error, 'name')}
        />
        {props.isNew ? (
          <Segmented options={kindOptions} value={kind} onChange={changeKind} disabled={busy} testID="category-form-kind" />
        ) : null}
      </Card>

      <Card>
        <IconGrid
          label={t('category.form.iconLabel')}
          value={icon}
          color={color}
          onChange={touch(setIcon)}
          disabled={readOnly || busy}
          error={fieldMsg(error, 'icon')}
        />
        <ColorPicker
          label={t('category.form.colorLabel')}
          value={color}
          onChange={changeColor}
          disabled={readOnly || busy}
          error={fieldMsg(error, 'color')}
        />
      </Card>

      {!props.isNew && !readOnly && !protectedCat ? (
        <Button
          testID="category-archive"
          variant="danger"
          label={t('category.form.archive')}
          onPress={() => setConfirmArchive(true)}
          disabled={busy}
        />
      ) : null}

      <ConfirmDialog
        visible={confirmArchive}
        title={t('category.form.archiveTitle')}
        body={t('category.form.archiveBody')}
        confirmLabel={t('category.form.archiveConfirm')}
        cancelLabel={t('common.cancel')}
        destructive
        onCancel={() => setConfirmArchive(false)}
        onConfirm={() => void archive()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  previewHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  previewBody: { flex: 1 },
  previewTitle: { fontSize: 17, fontWeight: '700', color: colors.onSurface },
  previewSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
});

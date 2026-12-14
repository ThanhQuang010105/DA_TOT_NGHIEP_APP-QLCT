import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { t, tf } from '@/core/i18n/vi';
import type { CategoryKind } from '@/core/types';
import { useLoad } from '@/shared/hooks';
import { categoryIcon } from '@/shared/icons';
import { colors, shadow, sizes } from '@/shared/theme';
import { Async, Button, EmptyState, IconBadge, ListRow, Screen, SectionHeader, Segmented } from '@/shared/ui';
import type { Category, TransactionUi } from '../types';

/** SCR-20 Quản lý danh mục Chi và Thu (REQ-F02-01..03). */
export function CategoryManageScreen(props: { ui: TransactionUi }) {
  const router = useRouter();
  const [kind, setKind] = useState<CategoryKind>('expense');
  const [showArchived, setShowArchived] = useState(false);
  const { state, reload } = useLoad(() => props.ui.categories.list(kind, { includeArchived: true }), [kind]);

  const kindOptions: { value: CategoryKind; label: string }[] = [
    { value: 'expense', label: t('category.kind.expense') },
    { value: 'income', label: t('category.kind.income') },
  ];

  const openCreate = () => router.push(`/settings/category/new?kind=${kind}`);

  return (
    <Screen footer={<Button testID="category-add" label={t('category.manage.add')} onPress={openCreate} />}>
      <Segmented options={kindOptions} value={kind} onChange={setKind} testID="category-kind" />
      <Async state={state} onRetry={reload} errorMessage={t('category.manage.loadError')} skeletonLines={6}>
        {(all) => {
          const active = all.filter((c) => !c.archivedAt);
          const archived = all.filter((c) => c.archivedAt);
          if (all.length === 0) {
            return (
              <EmptyState
                icon="category"
                message={t('category.manage.empty')}
                actionLabel={t('category.manage.addShort')}
                onAction={openCreate}
              />
            );
          }

          const renderRow = (c: Category) => (
            <ListRow
              key={c.id}
              testID={`category-row-${c.id}`}
              title={c.name}
              subtitle={c.isDefault ? t('category.manage.defaultBadge') : undefined}
              left={<IconBadge icon={categoryIcon(c.icon)} color={c.color} />}
              chevron
              onPress={() => router.push(`/settings/category/${c.id}`)}
            />
          );

          return (
            <View style={styles.sections}>
              {active.length > 0 ? <View style={styles.list}>{active.map(renderRow)}</View> : null}
              {archived.length > 0 ? (
                <View style={styles.archivedGroup}>
                  <SectionHeader
                    title={tf('category.manage.archivedSection', { n: archived.length })}
                    actionLabel={showArchived ? t('category.manage.collapse') : t('category.manage.expand')}
                    onAction={() => setShowArchived((v) => !v)}
                  />
                  {showArchived ? <View style={styles.list}>{archived.map(renderRow)}</View> : null}
                </View>
              ) : null}
            </View>
          );
        }}
      </Async>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sections: { gap: 12 },
  archivedGroup: { gap: 6 },
  list: {
    borderRadius: sizes.radiusCard,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
});

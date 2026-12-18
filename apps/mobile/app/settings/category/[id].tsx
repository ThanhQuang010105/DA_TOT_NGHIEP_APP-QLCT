import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useTransactionUi } from '@/config/ServicesContext';
import { CategoryFormScreen } from '@/modules/transactions/ui';

/** SCR-21: thêm (`new`) hoặc sửa danh mục. */
export default function CategoryEditRoute() {
  const ui = useTransactionUi();
  const { id, kind } = useLocalSearchParams<{ id: string; kind?: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: id === 'new' ? 'Thêm danh mục' : 'Sửa danh mục' }} />
      <CategoryFormScreen ui={ui} id={String(id)} kind={kind === 'income' ? 'income' : 'expense'} />
    </>
  );
}

import { Stack } from 'expo-router';
import React from 'react';
import { useTransactionUi } from '@/config/ServicesContext';
import { CategoryManageScreen } from '@/modules/transactions/ui';

/** SCR-20. */
export default function CategoriesRoute() {
  const ui = useTransactionUi();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Danh mục' }} />
      <CategoryManageScreen ui={ui} />
    </>
  );
}

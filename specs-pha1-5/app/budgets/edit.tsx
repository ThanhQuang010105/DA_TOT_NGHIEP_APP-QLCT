import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useBudgetUi } from '@/config/ServicesContext';
import { BudgetFormScreen } from '@/modules/budgets/ui';

/** SCR-41 (modal): thêm hoặc sửa ngân sách (`?id=`). */
export default function BudgetEditRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, presentation: 'modal', title: id ? 'Sửa ngân sách' : 'Thêm ngân sách' }} />
      <BudgetFormScreen ui={useBudgetUi()} id={id ? String(id) : undefined} />
    </>
  );
}

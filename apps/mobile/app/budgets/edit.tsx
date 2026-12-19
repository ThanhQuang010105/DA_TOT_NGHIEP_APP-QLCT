import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useBudgetUi } from '@/config/ServicesContext';
import { t } from '@/core/i18n/vi';
import { BudgetFormScreen } from '@/modules/budgets/ui';

/** SCR-41 (modal): thêm hoặc sửa ngân sách (`?id=`). */
export default function BudgetEditRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          presentation: 'modal',
          title: t(id ? 'budget.route.editTitle' : 'budget.route.createTitle'),
        }}
      />
      <BudgetFormScreen ui={useBudgetUi()} id={id ? String(id) : undefined} />
    </>
  );
}

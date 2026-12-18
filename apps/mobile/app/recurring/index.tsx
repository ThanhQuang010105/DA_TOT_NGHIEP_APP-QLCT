import { Stack } from 'expo-router';
import React from 'react';
import { useRecurringUi } from '@/config/ServicesContext';
import { RecurringListScreen } from '@/modules/recurring/ui';

/** SCR-60 (kèm SCR-62 là bảng "Đến hạn"). */
export default function RecurringRoute() {
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Giao dịch định kỳ' }} />
      <RecurringListScreen ui={useRecurringUi()} />
    </>
  );
}

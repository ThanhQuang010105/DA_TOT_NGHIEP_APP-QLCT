import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useRecurringUi } from '@/config/ServicesContext';
import { t } from '@/core/i18n/vi';
import { RecurringFormScreen } from '@/modules/recurring/ui';

/** SCR-61 (modal): thêm hoặc sửa quy tắc (`?id=`). */
export default function RecurringEditRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          presentation: 'modal',
          title: id ? t('recurring.form.titleEdit') : t('recurring.form.titleCreate'),
        }}
      />
      <RecurringFormScreen ui={useRecurringUi()} id={id ? String(id) : undefined} />
    </>
  );
}

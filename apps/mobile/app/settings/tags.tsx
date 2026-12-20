import { Stack } from 'expo-router';
import React from 'react';
import { useTransactionUi } from '@/config/ServicesContext';
import { TagManageScreen } from '@/modules/transactions/ui';

/** SCR-22 (và SCR-23 là bảng sửa thẻ bên trong). */
export default function TagsRoute() {
  const ui = useTransactionUi();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Nhãn' }} />
      <TagManageScreen ui={ui} />
    </>
  );
}

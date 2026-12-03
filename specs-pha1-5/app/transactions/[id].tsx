import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useTransactionUi } from '@/config/ServicesContext';
import { TransactionForm } from '@/modules/transactions/ui';

/** SCR-11: sửa giao dịch. */
export default function EditTransactionRoute() {
  const ui = useTransactionUi();
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Sửa giao dịch' }} />
      <TransactionForm ui={ui} id={String(id)} />
    </>
  );
}

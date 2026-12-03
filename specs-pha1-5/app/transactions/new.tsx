import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useTransactionUi } from '@/config/ServicesContext';
import { TransactionForm } from '@/modules/transactions/ui';

/** SCR-10: thêm giao dịch. `?kind=income` mở sẵn tab Thu (nút nhanh ở SCR-02). */
export default function NewTransactionRoute() {
  const ui = useTransactionUi();
  const { kind } = useLocalSearchParams<{ kind?: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Thêm giao dịch' }} />
      <TransactionForm ui={ui} defaultKind={kind === 'income' ? 'income' : 'expense'} />
    </>
  );
}

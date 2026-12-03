import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useTransactionUi } from '@/config/ServicesContext';
import { TransferForm } from '@/modules/transactions/ui';

/** SCR-34: sửa chuyển ví. */
export default function EditTransferRoute() {
  const ui = useTransactionUi();
  const { pairId } = useLocalSearchParams<{ pairId: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Sửa chuyển tiền' }} />
      <TransferForm ui={ui} pairId={String(pairId)} />
    </>
  );
}

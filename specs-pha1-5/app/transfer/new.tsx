import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useTransactionUi } from '@/config/ServicesContext';
import { TransferForm } from '@/modules/transactions/ui';

/** SCR-33: chuyển ví. `?from=<id>` chọn sẵn ví nguồn (mở từ SCR-31). */
export default function NewTransferRoute() {
  const ui = useTransactionUi();
  const { from } = useLocalSearchParams<{ from?: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Chuyển tiền' }} />
      <TransferForm ui={ui} fromWalletId={from ? String(from) : undefined} />
    </>
  );
}

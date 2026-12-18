import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useTransactionUi } from '@/config/ServicesContext';
import { WalletDetailScreen } from '@/modules/transactions/ui';

/** SCR-31: chi tiết ví (ghép `wallets` và `transactions`). */
export default function WalletDetailRoute() {
  const ui = useTransactionUi();
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Chi tiết ví' }} />
      <WalletDetailScreen ui={ui} id={String(id)} />
    </>
  );
}

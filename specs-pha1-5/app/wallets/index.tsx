import { Stack } from 'expo-router';
import React from 'react';
import { useServices } from '@/config/ServicesContext';
import { WalletListScreen } from '@/modules/wallets/ui';

/** SCR-30: ghép dữ liệu `wallets` và số dư từ `transactions` (00 §5.5). */
export default function WalletsRoute() {
  const s = useServices();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Ví' }} />
      <WalletListScreen wallets={s.wallets} loadBalances={() => s.balances.getWalletBalances({ includeArchived: true })} />
    </>
  );
}

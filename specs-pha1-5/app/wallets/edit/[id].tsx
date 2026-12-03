import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useServices } from '@/config/ServicesContext';
import { WalletFormScreen } from '@/modules/wallets/ui';

/** SCR-32: thêm (`new`) hoặc sửa ví. */
export default function WalletEditRoute() {
  const s = useServices();
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: id === 'new' ? 'Thêm ví' : 'Sửa ví' }} />
      <WalletFormScreen
        wallets={s.wallets}
        id={String(id)}
        newId={() => s.ids.next()}
        loadBalance={async (wid) => (await s.balances.getWalletBalances({ includeArchived: true })).items.find((i) => i.walletId === wid)?.balance ?? 0}
      />
    </>
  );
}

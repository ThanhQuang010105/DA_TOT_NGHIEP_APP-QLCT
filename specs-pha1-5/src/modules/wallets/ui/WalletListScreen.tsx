import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatVnd } from '@/core/money';
import { t } from '@/core/i18n/vi';
import { useLoad } from '@/shared/hooks';
import { walletTypeIcon } from '@/shared/icons';
import { colors, sizes } from '@/shared/theme';
import { Async, Button, EmptyState, IconBadge, ListRow, Screen, SectionHeader } from '@/shared/ui';
import type { BalanceLookup, Wallet, WalletService } from '../types';

const TYPE_LABEL = { cash: 'wallet.type.cash', bank: 'wallet.type.bank', e_wallet: 'wallet.type.e_wallet' } as const;

/** SCR-30: tổng số dư và danh sách ví. Số dư do chỗ ghép cấp qua `loadBalances` (wallets không biết giao dịch). */
export function WalletListScreen(props: { wallets: WalletService; loadBalances: () => Promise<BalanceLookup> }) {
  const router = useRouter();
  const [showArchived, setShowArchived] = useState(false);
  const { state, reload } = useLoad(async () => {
    const [all, balances] = await Promise.all([props.wallets.listAllWallets(), props.loadBalances()]);
    return { all, byId: Object.fromEntries(balances.items.map((i) => [i.walletId, i.balance])), total: balances.total };
  });

  return (
    <Screen
      scroll
      footer={
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}><Button testID="wallets-add" label="+ Thêm ví" onPress={() => router.push('/wallets/edit/new')} /></View>
          <View style={{ flex: 1 }}><Button testID="wallets-transfer" variant="secondary" label="Chuyển tiền" onPress={() => router.push('/transfer/new')} /></View>
        </View>
      }
    >
      <Async state={state} onRetry={reload} errorMessage="Không tải được danh sách ví.">
        {({ all, byId, total }) => {
          const active = all.filter((w) => !w.archivedAt);
          const archived = all.filter((w) => w.archivedAt);
          if (all.length === 0) {
            return <EmptyState message="Chưa có ví nào." actionLabel="Thêm ví" onAction={() => router.push('/wallets/edit/new')} />;
          }
          const row = (w: Wallet) => {
            const bal = byId[w.id] ?? w.initialBalance;
            return (
              <ListRow
                key={w.id}
                testID={`wallet-row-${w.id}`}
                title={w.name}
                subtitle={bal < 0 ? `${t(TYPE_LABEL[w.type])} · Số dư theo sổ ghi chép, có thể khác số dư thật` : t(TYPE_LABEL[w.type])}
                left={<IconBadge icon={walletTypeIcon(w.type)} color={w.color} />}
                right={<Text style={[styles.amount, bal < 0 && { color: colors.danger }]} numberOfLines={1}>{formatVnd(bal)}</Text>}
                onPress={() => router.push(w.archivedAt ? `/wallets/edit/${w.id}` : `/wallets/${w.id}`)}
              />
            );
          };
          return (
            <View>
              <View style={styles.totalCard} testID="wallets-total">
                <Text style={styles.totalLabel}>Tổng số dư</Text>
                <Text style={[styles.totalValue, total < 0 && { color: colors.danger }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>{formatVnd(total)}</Text>
              </View>
              <View style={styles.list}>{active.map(row)}</View>
              {archived.length > 0 ? (
                <View>
                  <SectionHeader title={`Đã lưu trữ (${archived.length})`} actionLabel={showArchived ? 'Thu gọn' : 'Mở'} onAction={() => setShowArchived((v) => !v)} />
                  {showArchived ? <View style={styles.list}>{archived.map(row)}</View> : null}
                </View>
              ) : null}
            </View>
          );
        }}
      </Async>
    </Screen>
  );
}

const styles = StyleSheet.create({
  totalCard: { backgroundColor: colors.surface, borderRadius: sizes.radius, padding: 16, marginBottom: 12 },
  totalLabel: { fontSize: sizes.body, color: colors.muted },
  totalValue: { fontSize: sizes.amountLarge, fontWeight: '700', color: colors.onSurface, marginTop: 4 },
  list: { borderRadius: sizes.radius, overflow: 'hidden' },
  amount: { fontSize: 15, fontWeight: '600', color: colors.onSurface },
});

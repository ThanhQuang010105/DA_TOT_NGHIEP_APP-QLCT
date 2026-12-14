import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import { useLoad } from '@/shared/hooks';
import { walletTypeIcon } from '@/shared/icons';
import { colors, shadow, sizes, tabular } from '@/shared/theme';
import { Async, Button, EmptyState, IconBadge, ListRow, Screen, SectionHeader } from '@/shared/ui';
import type { BalanceLookup, Wallet, WalletService } from '../types';

const TYPE_LABEL = { cash: 'wallet.type.cash', bank: 'wallet.type.bank', e_wallet: 'wallet.type.e_wallet' } as const;

/** SCR-30: tổng số dư Hero Card và danh sách ví dạng Inset Card. */
export function WalletListScreen(props: { wallets: WalletService; loadBalances: () => Promise<BalanceLookup> }) {
  const router = useRouter();
  const [showArchived, setShowArchived] = useState(false);
  const { state, reload } = useLoad(async () => {
    const [all, balances, defaultId] = await Promise.all([
      props.wallets.listAllWallets(), props.loadBalances(), props.wallets.getDefaultWalletId(),
    ]);
    return { all, byId: Object.fromEntries(balances.items.map((i) => [i.walletId, i.balance])), total: balances.total, defaultId };
  });

  return (
    <Screen
      scroll
      footer={
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Button testID="wallets-add" label={t('wallet.addAction')} onPress={() => router.push('/wallets/edit/new')} />
          </View>
          <View style={{ flex: 1 }}>
            <Button testID="wallets-transfer" variant="secondary" label={t('wallet.transfer')} onPress={() => router.push('/transfer/new')} />
          </View>
        </View>
      }
    >
      <Async state={state} onRetry={reload} errorMessage={t('wallet.listLoadError')}>
        {({ all, byId, total, defaultId }) => {
          const active = all.filter((w) => !w.archivedAt);
          const archived = all.filter((w) => w.archivedAt);
          if (all.length === 0) {
            return <EmptyState icon="account-balance-wallet" message={t('wallet.empty')} actionLabel={t('wallet.add')} onAction={() => router.push('/wallets/edit/new')} />;
          }
          const row = (w: Wallet) => {
            const bal = byId[w.id] ?? w.initialBalance;
            return (
              <ListRow
                key={w.id}
                testID={`wallet-row-${w.id}`}
                title={w.name}
                subtitle={[
                  t(TYPE_LABEL[w.type]),
                  w.id === defaultId ? t('wallet.default') : null,
                  bal < 0 ? t('wallet.negativeHint') : null,
                ].filter(Boolean).join(' · ')}
                left={<IconBadge icon={walletTypeIcon(w.type)} color={w.color} />}
                right={<Text style={[styles.amount, bal < 0 && { color: colors.danger }]} numberOfLines={1} adjustsFontSizeToFit>{formatVnd(bal)}</Text>}
                chevron
                onPress={() => router.push(w.archivedAt ? `/wallets/edit/${w.id}` : `/wallets/${w.id}`)}
              />
            );
          };
          return (
            <View style={{ gap: 12 }}>
              <View style={styles.totalCard} testID="wallets-total">
                <Text style={styles.totalLabel}>{t('wallet.totalLabel')}</Text>
                <Text
                  style={[styles.totalValue, total < 0 && { color: colors.errorContainer }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.85}
                >
                  {formatVnd(total)}
                </Text>
                <Text style={styles.totalCount}>{tf('wallet.activeCount', { count: active.length })}</Text>
              </View>

              <SectionHeader title={t('wallet.active')} />
              <View style={styles.list}>{active.map(row)}</View>

              {archived.length > 0 ? (
                <View style={{ gap: 6 }}>
                  <SectionHeader
                    title={tf('wallet.archivedCount', { count: archived.length })}
                    actionLabel={t(showArchived ? 'wallet.collapse' : 'wallet.expand')}
                    onAction={() => setShowArchived((v) => !v)}
                  />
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
  totalCard: {
    backgroundColor: colors.primaryHero,
    borderRadius: 20,
    padding: 20,
    shadowColor: colors.primaryStrong,
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  totalLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, color: colors.onPrimaryMuted },
  totalValue: { fontSize: 32, fontWeight: '800', color: colors.onPrimary, marginTop: 6, ...tabular },
  totalCount: { fontSize: 12, fontWeight: '500', color: colors.onPrimaryMuted, marginTop: 6 },
  list: {
    borderRadius: sizes.radiusCard,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  amount: { fontSize: 15, fontWeight: '700', color: colors.onSurface, ...tabular },
});

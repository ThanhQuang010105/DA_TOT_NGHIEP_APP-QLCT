import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatVnd } from '@/core/money';
import { t } from '@/core/i18n/vi';
import { useLoad } from '@/shared/hooks';
import { colors, sizes } from '@/shared/theme';
import { Async, Button, EmptyState } from '@/shared/ui';
import type { TransactionUi } from '../types';
import { TransactionListScreen } from './TransactionListScreen';

const TYPE_LABEL = { cash: 'wallet.type.cash', bank: 'wallet.type.bank', e_wallet: 'wallet.type.e_wallet' } as const;

/** SCR-31: chi tiết ví (số dư, nút Sửa/Chuyển) + lịch sử giao dịch của ví (BR-F03-23). */
export function WalletDetailScreen(props: { ui: TransactionUi; id: string }) {
  const { ui } = props;
  const router = useRouter();
  const { state, reload } = useLoad(async () => {
    const wallet = await ui.wallets.getWallet(props.id);
    const bal = (await ui.balances.getWalletBalances({ includeArchived: true })).items.find((i) => i.walletId === props.id)?.balance ?? 0;
    return { wallet, bal };
  }, [props.id]);
  return (
    <Async state={state} onRetry={reload} errorMessage="Không tải được ví.">
      {({ wallet, bal }) =>
        !wallet ? (
          <EmptyState message="Ví không còn tồn tại." actionLabel={t('common.close')} onAction={() => router.back()} />
        ) : (
          <TransactionListScreen
            ui={ui}
            lockedFilter={{ walletId: wallet.id }}
            perspectiveWalletId={wallet.id}
            showFilter={false}
            showFab={false}
            emptyAction={{ label: 'Thêm giao dịch', onPress: () => router.push('/transactions/new') }}
            header={
              <View style={styles.header} testID="wallet-detail-header">
                <Text style={styles.name}>{wallet.name}</Text>
                <Text style={styles.type}>{t(TYPE_LABEL[wallet.type])}</Text>
                <Text style={[styles.balance, bal < 0 && { color: colors.danger }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>{formatVnd(bal)}</Text>
                <Text style={styles.sub}>{`Số dư ban đầu: ${formatVnd(wallet.initialBalance)}`}</Text>
                <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
                  <View style={{ flex: 1 }}><Button testID="wallet-detail-edit" variant="secondary" label={t('common.edit')} onPress={() => router.push(`/wallets/edit/${wallet.id}`)} /></View>
                  {!wallet.archivedAt ? (
                    <View style={{ flex: 1 }}><Button testID="wallet-detail-transfer" label="Chuyển từ ví này" onPress={() => router.push(`/transfer/new?from=${wallet.id}`)} /></View>
                  ) : null}
                </View>
              </View>
            }
          />
        )
      }
    </Async>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.surface, padding: 16, marginBottom: 4 },
  name: { fontSize: sizes.title, fontWeight: '700', color: colors.onSurface },
  type: { fontSize: 13, color: colors.muted },
  balance: { fontSize: sizes.amountLarge, fontWeight: '700', color: colors.onSurface, marginTop: 8 },
  sub: { fontSize: 13, color: colors.muted },
});

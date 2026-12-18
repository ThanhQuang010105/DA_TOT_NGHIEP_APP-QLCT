import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { t } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import { useLoad } from '@/shared/hooks';
import { walletTypeIcon } from '@/shared/icons';
import { colors, shadow, sizes, tabular } from '@/shared/theme';
import { Async, Button, EmptyState, IconBadge } from '@/shared/ui';
import type { TransactionUi } from '../types';
import { TransactionListScreen } from './TransactionListScreen';

const TYPE_LABEL = { cash: 'wallet.type.cash', bank: 'wallet.type.bank', e_wallet: 'wallet.type.e_wallet' } as const;

/** SCR-31: chi tiết ví (thẻ thông tin ví + nút Sửa/Chuyển) + lịch sử giao dịch của ví (BR-F03-23). */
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
              <View style={styles.headerCard} testID="wallet-detail-header">
                <View style={styles.topRow}>
                  <IconBadge icon={walletTypeIcon(wallet.type)} color={wallet.color} size={46} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{wallet.name}</Text>
                    <Text style={styles.type}>{t(TYPE_LABEL[wallet.type])}</Text>
                  </View>
                </View>
                <Text style={styles.balanceLabel}>SỐ DƯ HIỆN TẠI</Text>
                <Text
                  style={[styles.balance, bal < 0 && { color: colors.danger }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.85}
                >
                  {formatVnd(bal)}
                </Text>
                {bal < 0 ? <Text style={styles.sub}>{t('walletDetail.negativeHint')}</Text> : null}
                <Text style={styles.sub}>{`Số dư ban đầu: ${formatVnd(wallet.initialBalance)}`}</Text>
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
                  <View style={{ flex: 1 }}>
                    <Button testID="wallet-detail-edit" variant="secondary" label={t('common.edit')} onPress={() => router.push(`/wallets/edit/${wallet.id}`)} />
                  </View>
                  {!wallet.archivedAt ? (
                    <View style={{ flex: 1.3 }}>
                      <Button testID="wallet-detail-transfer" label="Chuyển từ ví này" onPress={() => router.push(`/transfer/new?from=${wallet.id}`)} />
                    </View>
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
  headerCard: {
    backgroundColor: colors.surface,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
    padding: 18,
    borderRadius: sizes.radiusCard,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  name: { fontSize: 19, fontWeight: '700', color: colors.onSurface },
  type: { fontSize: 13, color: colors.muted, marginTop: 1 },
  balanceLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, color: colors.muted },
  balance: { fontSize: 30, fontWeight: '800', color: colors.onSurface, marginTop: 4, ...tabular },
  sub: { fontSize: 12, color: colors.muted, marginTop: 4, ...tabular },
});

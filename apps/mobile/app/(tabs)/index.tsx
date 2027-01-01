import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useServices } from '@/config/ServicesContext';
import { formatDate, formatDayMonth, monthLabel } from '@/core/date';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import { useLoad } from '@/shared/hooks';
import { Icon, type IconName } from '@/shared/Icon';
import { categoryIcon, walletTypeIcon } from '@/shared/icons';
import { colors, shadow, sizes, space, tabular } from '@/shared/theme';
import { Async, EmptyState, Fab, IconBadge, ProgressBar, TabHeader } from '@/shared/ui';

/**
 * SCR-02 Tổng quan (REQ-HOME-01..12): phong cách Modern Fintech Super-App.
 * 1 thẻ Hero Tổng số dư màu Emerald trầm nổi bật, cụm thao tác nhanh gọn, thẻ dòng tiền tháng,
 * ngân sách cảnh báo, hóa đơn sắp tới và danh sách giao dịch gần đây dạng Inset Card.
 */
export default function HomeScreen() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} testID="screen-home">
      <TabHeader
        title="Tổng quan"
        subtitle="Tài chính cá nhân thông minh"
        right={
          <View style={styles.headerActions}>
            <Pressable
              testID="home-account"
              accessibilityRole="button"
              accessibilityLabel="Tài khoản và đồng bộ"
              onPress={() => router.push('/settings/account')}
              style={({ pressed }) => [styles.headerAction, pressed && styles.pressed]}
            >
              <Icon name="cloud-done" size={20} color={colors.primaryStrong} />
            </Pressable>
            <Pressable
              testID="home-settings"
              accessibilityRole="button"
              accessibilityLabel="Cài đặt"
              onPress={() => router.push('/settings')}
              style={({ pressed }) => [styles.headerAction, pressed && styles.pressed]}
            >
              <Icon name="settings" size={20} color={colors.primaryStrong} />
            </Pressable>
          </View>
        }
      />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.md, paddingTop: 4, paddingBottom: 168, gap: 20 }}>
        <BalanceBlock />
        <QuickActionsRow />
        <PendingDraftsBlock />
        <MonthBlock />
        <BudgetBlock />
        <BillBlock />
        <RecentBlock />
      </ScrollView>
      <Pressable
        testID="fab-ai-assistant"
        accessibilityRole="button"
        accessibilityLabel={t('nav.fab.aiAssistant')}
        onPress={() => router.push('/assistant' as never)}
        style={({ pressed }) => [styles.aiFab, pressed && styles.aiFabPressed]}
      >
        <Icon name="auto-awesome" size={26} color={colors.primaryStrong} />
      </Pressable>
      <Fab onPress={() => router.push('/transactions/new')} />
    </View>
  );
}

/** Nhắc các khoản trong Hộp giao dịch nháp chưa được xác nhận. */
function PendingDraftsBlock() {
  const s = useServices();
  const router = useRouter();
  const { state } = useLoad(() => s.drafts.countPending());
  const count = state.status === 'ready' ? state.data : 0;
  if (count === 0) return null;
  return (
    <Pressable
      testID="home-drafts"
      accessibilityRole="button"
      onPress={() => router.push('/drafts' as never)}
      style={({ pressed }) => [styles.card, styles.allLink, pressed && styles.pressed]}
    >
      <Text style={styles.allText}>{tf('draft.home.pending', { count })}</Text>
      <Icon name="chevron-right" size={18} color={colors.primaryStrong} />
    </Pressable>
  );
}

function QuickActionsRow() {
  const router = useRouter();
  return (
    <View style={styles.quick}>
      <Pressable
        testID="home-quick-expense"
        accessibilityRole="button"
        onPress={() => router.push('/transactions/new')}
        style={({ pressed }) => [styles.quickCard, pressed && styles.pressed]}
      >
        <View style={[styles.quickIconWrap, { backgroundColor: colors.errorContainer }]}>
          <Icon name="south-west" size={18} color={colors.expense} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.quickTitle}>Chi tiền</Text>
          <Text style={styles.quickSub} numberOfLines={1}>Ghi khoản chi</Text>
        </View>
      </Pressable>

      <Pressable
        testID="home-quick-income"
        accessibilityRole="button"
        onPress={() => router.push('/transactions/new?kind=income')}
        style={({ pressed }) => [styles.quickCard, pressed && styles.pressed]}
      >
        <View style={[styles.quickIconWrap, { backgroundColor: colors.secondaryContainer }]}>
          <Icon name="north-east" size={18} color={colors.income} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.quickTitle}>Thu tiền</Text>
          <Text style={styles.quickSub} numberOfLines={1}>Ghi khoản thu</Text>
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/transfer/new')}
        style={({ pressed }) => [styles.quickTransferBtn, pressed && styles.pressed]}
      >
        <View style={[styles.quickIconWrap, { backgroundColor: colors.tertiaryFixed }]}>
          <Icon name="swap-horiz" size={18} color={colors.transfer} />
        </View>
        <Text style={styles.quickTransferLabel} numberOfLines={1}>Chuyển ví</Text>
      </Pressable>
    </View>
  );
}

function Header(props: { title: string; icon?: IconName; iconColor?: string; onAll?: () => void; badge?: number }) {
  return (
    <View style={styles.sectionRow}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {props.icon ? <Icon name={props.icon} size={19} color={props.iconColor ?? colors.primaryStrong} /> : null}
        <Text style={styles.sectionTitle}>{props.title}</Text>
        {props.badge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{props.badge}</Text>
          </View>
        ) : null}
      </View>
      {props.onAll ? (
        <Pressable accessibilityRole="button" onPress={props.onAll} style={styles.allLink}>
          <Text style={styles.allText}>Xem tất cả</Text>
          <Icon name="chevron-right" size={18} color={colors.primaryStrong} />
        </Pressable>
      ) : null}
    </View>
  );
}

function Pill(props: { icon: IconName; text: string; bg: string; fg: string }) {
  return (
    <View style={[styles.pill, { backgroundColor: props.bg }]}>
      <Icon name={props.icon} size={13} color={props.fg} />
      <Text style={[styles.pillText, { color: props.fg }]}>{props.text}</Text>
    </View>
  );
}

function BalanceBlock() {
  const s = useServices();
  const router = useRouter();
  const pulse = useRef(new Animated.Value(0)).current;
  const { state, reload } = useLoad(async () => {
    const [b, wallets] = await Promise.all([s.balances.getWalletBalances(), s.wallets.listActiveWallets()]);
    return { b, walletMap: new Map(wallets.map((w) => [w.id, w])) };
  });

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [pulse]);

  const decorStyle = {
    opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] }),
    transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.12] }) }],
  };

  return (
    <Async state={state} onRetry={reload} errorMessage="Không tải được tổng số dư." skeletonLines={3}>
      {({ b, walletMap }) => (
        <Pressable
          testID="home-balance"
          accessibilityRole="button"
          onPress={() => router.push('/wallets')}
          style={({ pressed }) => [styles.heroCard, pressed && styles.pressed]}
        >
          <Animated.View style={[styles.heroDecorCircle, decorStyle]} pointerEvents="none" />
          <View style={styles.rowBetween}>
            <Text style={styles.heroLabel}>TỔNG TÀI SẢN HIỆN CÓ</Text>
            <Pill icon="account-balance-wallet" text={`${b.items.length} ví`} bg={colors.onPrimaryGlass} fg={colors.onPrimary} />
          </View>
          <Text
            style={[styles.heroCurrency, b.total < 0 && { color: colors.errorContainer }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {formatVnd(b.total)}
          </Text>
          {b.items.length > 0 ? (
            <View style={styles.walletPillsWrap}>
              {b.items.slice(0, 4).map((i) => {
                const w = walletMap.get(i.walletId);
                return (
                  <View key={i.walletId} style={styles.walletChip}>
                    <Icon name={walletTypeIcon(w?.type ?? 'cash')} size={13} color={colors.onPrimaryContainer} />
                    <Text style={styles.walletChipText} numberOfLines={1}>
                      {`${w?.name ?? ''}: ${formatVnd(i.balance)}`}
                    </Text>
                  </View>
                );
              })}
            </View>
          ) : null}
        </Pressable>
      )}
    </Async>
  );
}

function MonthBlock() {
  const s = useServices();
  const router = useRouter();
  const { state, reload } = useLoad(async () => {
    const r = await s.reports.getReport({ period: 'month', anchor: s.clock.today() });
    if (!r.ok) throw new Error(r.error.message);
    return r.value;
  });
  return (
    <Async state={state} onRetry={reload} errorMessage="Không tải được số liệu tháng này." skeletonLines={3}>
      {(r) => (
        <Pressable
          testID="home-month"
          accessibilityRole="button"
          onPress={() => router.push('/reports')}
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}
        >
          <View style={[styles.rowBetween, { marginBottom: 14 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={styles.calIcon}>
                <Icon name="bar-chart" size={18} color={colors.primaryStrong} />
              </View>
              <View>
                <Text style={styles.monthTitle}>{monthLabel(r.range.from)}</Text>
                <Text style={styles.monthSub}>Bấm để xem phân tích chi tiết</Text>
              </View>
            </View>
            <Icon name="chevron-right" size={20} color={colors.outline} />
          </View>
          <View style={styles.metricsGrid}>
            <Tile icon="arrow-upward" label="Thu nhập" value={formatVnd(r.totals.income)} sign="+" color={colors.income} />
            <View style={styles.metricDivider} />
            <Tile icon="arrow-downward" label="Chi tiêu" value={formatVnd(r.totals.expense)} sign="−" color={colors.expense} />
            <View style={styles.metricDivider} />
            <Tile
              icon="account-balance"
              label="Còn lại"
              value={formatVnd(r.totals.net)}
              sign={r.totals.net > 0 ? '+' : ''}
              color={r.totals.net < 0 ? colors.danger : colors.onSurface}
            />
          </View>
        </Pressable>
      )}
    </Async>
  );
}

function Tile(props: { icon: IconName; label: string; value: string; sign: string; color: string }) {
  return (
    <View style={styles.tile}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
        <Icon name={props.icon} size={13} color={props.color} />
        <Text style={styles.tileLabel}>{props.label}</Text>
      </View>
      <Text style={[styles.tileValue, { color: props.color }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {props.sign + props.value.replace(/^-/, props.value.startsWith('-') ? '-' : '')}
      </Text>
    </View>
  );
}

function BudgetBlock() {
  const s = useServices();
  const router = useRouter();
  const { state, reload } = useLoad(async () => {
    const all = await s.budgets.list();
    return all
      .filter((b) => b.level !== null)
      .sort((a, b) => (a.level === b.level ? b.percent - a.percent : a.level === 'over' ? -1 : 1))
      .slice(0, 3);
  });
  if (state.status === 'ready' && state.data.length === 0) return null;
  return (
    <View testID="home-budgets" style={{ gap: 10 }}>
      <Header title="Ngân sách cần chú ý" icon="notifications-active" iconColor={colors.warning} onAll={() => router.push('/budgets')} />
      <Async state={state} onRetry={reload} errorMessage="Không tải được ngân sách." skeletonLines={2}>
        {(list) => (
          <View style={{ gap: 10 }}>
            {list.map((b) => {
              const over = b.level === 'over';
              return (
                <Pressable
                  key={b.budget.id}
                  accessibilityRole="button"
                  onPress={() => router.push('/budgets')}
                  style={({ pressed }) => [styles.card, { gap: 10 }, pressed && styles.pressed]}
                >
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                      <IconBadge icon={categoryIcon(b.category.icon)} color={over ? colors.error : b.category.color} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemTitle} numberOfLines={1}>{b.category.name}</Text>
                        <Text style={styles.itemSub}>{`${formatVnd(b.spent)} / ${formatVnd(b.budget.limitAmount)}`}</Text>
                      </View>
                    </View>
                    {over ? (
                      <Pill icon="error-outline" text={`Vượt ${b.percent}%`} bg={colors.errorContainer} fg={colors.onErrorContainer} />
                    ) : (
                      <Pill icon="warning-amber" text={`${b.percent}% · Sắp hết`} bg={colors.warningContainer} fg={colors.onWarningContainer} />
                    )}
                  </View>
                  <ProgressBar percent={b.percent} tone={over ? 'danger' : 'warning'} />
                </Pressable>
              );
            })}
          </View>
        )}
      </Async>
    </View>
  );
}

function BillBlock() {
  const s = useServices();
  const router = useRouter();
  const { state, reload } = useLoad(async () => {
    const due = await s.recurring.listDue();
    const upcoming = await s.recurring.listUpcoming(7);
    // Kỳ "nhắc trước" chưa đến hạn nằm ở cả hai danh sách (BR-F06-08 và BR-F06-19): chỉ giữ một dòng.
    const unique = new Map([...due, ...upcoming].map((d) => [d.ruleId + d.dueOn, d]));
    return [...unique.values()].slice(0, 3);
  });
  if (state.status === 'ready' && state.data.length === 0) return null;
  const count = state.status === 'ready' ? state.data.length : undefined;
  return (
    <View testID="home-bills" style={{ gap: 10 }}>
      <Header title="Hóa đơn sắp đến" badge={count} onAll={() => router.push('/recurring')} />
      <Async state={state} onRetry={reload} errorMessage="Không tải được hóa đơn." skeletonLines={2}>
        {(list) => (
          <View style={styles.listCard}>
            {list.map((d, idx) => {
              const late = d.daysUntil < 0;
              return (
                <Pressable
                  key={d.ruleId + d.dueOn}
                  accessibilityRole="button"
                  onPress={() => router.push({ pathname: '/recurring', params: { ruleId: d.ruleId } } as never)}
                  style={({ pressed }) => [
                    styles.txRow,
                    idx < list.length - 1 && styles.rowDivider,
                    pressed && { backgroundColor: colors.surfaceContainerLow },
                  ]}
                >
                  <IconBadge icon="receipt-long" color={late ? colors.error : colors.transfer} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle} numberOfLines={1}>{d.name}</Text>
                    <Text style={styles.itemAmount}>{formatVnd(d.amount)}</Text>
                  </View>
                  {late ? (
                    <Pill icon="alarm-off" text={`Quá hạn ${-d.daysUntil} ngày`} bg={colors.errorContainer} fg={colors.onErrorContainer} />
                  ) : (
                    <Pill
                      icon="schedule"
                      text={d.daysUntil === 0 ? 'Hôm nay' : `Còn ${d.daysUntil} ngày (${formatDayMonth(d.dueOn)})`}
                      bg={d.daysUntil === 0 ? colors.warningContainer : colors.surfaceContainer}
                      fg={d.daysUntil === 0 ? colors.onWarningContainer : colors.muted}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        )}
      </Async>
    </View>
  );
}

function RecentBlock() {
  const s = useServices();
  const router = useRouter();
  const { state, reload } = useLoad(async () => {
    const page = await s.transactions.list({}, null, 5);
    if (!page.ok) throw new Error(page.error.message);
    const [exp, inc, wallets] = await Promise.all([
      s.categories.list('expense', { includeArchived: true }),
      s.categories.list('income', { includeArchived: true }),
      s.wallets.listAllWallets(),
    ]);
    return {
      items: page.value.items,
      cats: new Map([...exp, ...inc].map((c) => [c.id, c])),
      wallets: new Map(wallets.map((w) => [w.id, w.name])),
    };
  });
  return (
    <View testID="home-recent" style={{ gap: 10 }}>
      <Header title="Giao dịch gần đây" onAll={() => router.push('/transactions')} />
      <Async state={state} onRetry={reload} errorMessage="Không tải được giao dịch." skeletonLines={3}>
        {({ items, cats, wallets }) =>
          items.length === 0 ? (
            <View style={styles.card}>
              <EmptyState icon="receipt-long" message="Chưa có giao dịch. Chạm + để thêm giao dịch đầu tiên." />
            </View>
          ) : (
            <View style={styles.listCard}>
              {items.map(({ transaction: tx, transferToWalletId }, idx) => {
                const transfer = tx.kind === 'transfer_out';
                const cat = tx.categoryId ? cats.get(tx.categoryId) : undefined;
                const income = tx.kind === 'income';
                return (
                  <Pressable
                    key={tx.id}
                    testID={`home-tx-${tx.id}`}
                    accessibilityRole="button"
                    onPress={() => router.push(transfer ? `/transfer/${tx.transferPairId}` : `/transactions/${tx.id}`)}
                    style={({ pressed }) => [
                      styles.txRow,
                      idx < items.length - 1 && styles.rowDivider,
                      pressed && { backgroundColor: colors.surfaceContainerLow },
                    ]}
                  >
                    <IconBadge
                      icon={transfer ? 'swap-horiz' : categoryIcon(cat?.icon ?? 'ellipsis')}
                      color={transfer ? colors.transfer : income ? colors.income : cat?.color ?? colors.muted}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle} numberOfLines={1}>
                        {transfer ? 'Chuyển ví' : tx.note || cat?.name || ''}
                      </Text>
                      <Text style={styles.itemSub} numberOfLines={1}>
                        {transfer
                          ? `${wallets.get(tx.walletId)} → ${wallets.get(transferToWalletId ?? '')}`
                          : `${cat?.name ?? ''} · ${wallets.get(tx.walletId) ?? ''} · ${formatDate(tx.occurredOn)}`}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.amount,
                        { color: transfer ? colors.transfer : income ? colors.income : colors.expense },
                      ]}
                      numberOfLines={1}
                    >
                      {transfer ? formatVnd(tx.amount) : `${income ? '+' : '−'}${formatVnd(tx.amount)}`}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )
        }
      </Async>
    </View>
  );
}

const styles = StyleSheet.create({
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    backgroundColor: colors.primaryHero,
    borderRadius: 20,
    padding: 20,
    overflow: 'hidden',
    shadowColor: colors.primaryStrong,
    shadowOpacity: 0.24,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  heroDecorCircle: {
    position: 'absolute',
    right: -28,
    top: -32,
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: colors.onPrimaryGlass,
  },
  heroLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.9, color: colors.onPrimaryMuted },
  heroCurrency: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.onPrimary,
    letterSpacing: -0.6,
    marginTop: 8,
    marginBottom: 14,
    ...tabular,
  },
  walletPillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  walletChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.onPrimaryGlass,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  walletChipText: { fontSize: 12, fontWeight: '600', color: colors.onPrimary, maxWidth: 190, ...tabular },
  quick: { flexDirection: 'row', gap: 10 },
  quickCard: {
    flex: 1.2,
    minHeight: 58,
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  quickTransferBtn: {
    flex: 0.85,
    minHeight: 58,
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  quickIconWrap: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  quickTitle: { fontSize: 14, fontWeight: '700', color: colors.onSurface },
  quickSub: { fontSize: 11, color: colors.muted, marginTop: 1 },
  quickTransferLabel: { fontSize: 12, fontWeight: '700', color: colors.onSurface },
  card: {
    backgroundColor: colors.surface,
    borderRadius: sizes.radiusCard,
    padding: space.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: sizes.radiusCard,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  pressed: { opacity: 0.92, transform: [{ scale: 0.995 }] },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  calIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: colors.secondaryContainer, alignItems: 'center', justifyContent: 'center' },
  monthTitle: { fontSize: 15, fontWeight: '700', color: colors.onSurface },
  monthSub: { fontSize: 12, color: colors.muted, marginTop: 1 },
  metricsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  metricDivider: { width: StyleSheet.hairlineWidth, height: 32, backgroundColor: colors.surfaceContainerHigh },
  tile: { flex: 1, alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  tileLabel: { fontSize: 12, fontWeight: '600', color: colors.muted },
  tileValue: { fontSize: 14, fontWeight: '800', ...tabular },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.onSurface, letterSpacing: -0.2 },
  allLink: { minHeight: 36, flexDirection: 'row', alignItems: 'center' },
  allText: { fontSize: 13, fontWeight: '600', color: colors.primaryStrong },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, backgroundColor: colors.errorContainer },
  badgeText: { fontSize: 11, fontWeight: '700', color: colors.onErrorContainer },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  pillText: { fontSize: 11, fontWeight: '700' },
  itemTitle: { fontSize: 15, fontWeight: '600', color: colors.onSurface },
  itemSub: { fontSize: 12, color: colors.muted, marginTop: 2, ...tabular },
  itemAmount: { fontSize: 13, fontWeight: '700', color: colors.onSurface, marginTop: 2, ...tabular },
  txRow: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 11 },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.surfaceContainerHighest },
  amount: { fontSize: 14, fontWeight: '700', ...tabular },
  aiFab: {
    position: 'absolute',
    right: 16,
    bottom: 86,
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryStrong,
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  aiFabPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
});

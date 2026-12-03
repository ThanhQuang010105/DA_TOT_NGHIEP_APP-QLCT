import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useServices } from '@/config/ServicesContext';
import { formatDate, formatDayMonth, monthLabel } from '@/core/date';
import { formatVnd } from '@/core/money';
import { Icon, type IconName } from '@/shared/Icon';
import { useLoad } from '@/shared/hooks';
import { categoryIcon } from '@/shared/icons';
import { colors, shadow, sizes, space } from '@/shared/theme';
import { Async, EmptyState, Fab, IconBadge, ProgressBar, TabHeader } from '@/shared/ui';

const DOT_COLORS = [colors.primary, colors.tertiary, colors.secondary, colors.tertiaryContainer, colors.outline];

/**
 * SCR-02 Tổng quan (REQ-HOME-01..12), bố cục theo GUI.md. Mỗi khối tải độc lập: một khối lỗi chỉ hiện lỗi nhỏ trong khối đó.
 * Mọi số liệu lấy qua API công khai của module, khớp với SCR-50 và SCR-40 (AC-NAV-04).
 */
export default function HomeScreen() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} testID="screen-home">
      <TabHeader title="Tổng quan" />
      <ScrollView contentContainerStyle={{ padding: space.md, paddingBottom: 104, gap: space.lg }}>
        <BalanceBlock />
        <MonthBlock />
        <View style={styles.quick}>
          <Pressable testID="home-quick-expense" accessibilityRole="button" onPress={() => router.push('/transactions/new')} style={[styles.quickBtn, { backgroundColor: colors.errorContainer }]}>
            <View style={[styles.quickDot, { backgroundColor: 'rgba(147,0,10,0.1)' }]}><Icon name="remove" size={20} color={colors.onErrorContainer} /></View>
            <Text style={[styles.quickText, { color: colors.onErrorContainer }]}>− Chi tiền</Text>
          </Pressable>
          <Pressable testID="home-quick-income" accessibilityRole="button" onPress={() => router.push('/transactions/new?kind=income')} style={[styles.quickBtn, { backgroundColor: colors.primary }]}>
            <View style={[styles.quickDot, { backgroundColor: 'rgba(255,255,255,0.2)' }]}><Icon name="add" size={20} color={colors.onPrimary} /></View>
            <Text style={[styles.quickText, { color: colors.onPrimary }]}>+ Thu tiền</Text>
          </Pressable>
        </View>
        <BudgetBlock />
        <BillBlock />
        <RecentBlock />
      </ScrollView>
      <Fab onPress={() => router.push('/transactions/new')} />
    </View>
  );
}

function Header(props: { title: string; icon?: IconName; iconColor?: string; onAll?: () => void; badge?: number }) {
  return (
    <View style={styles.sectionRow}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {props.icon ? <Icon name={props.icon} size={20} color={props.iconColor ?? colors.primaryStrong} /> : null}
        <Text style={styles.sectionTitle}>{props.title}</Text>
        {props.badge ? <View style={styles.badge}><Text style={styles.badgeText}>{props.badge}</Text></View> : null}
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
      <Icon name={props.icon} size={14} color={props.fg} />
      <Text style={[styles.pillText, { color: props.fg }]}>{props.text}</Text>
    </View>
  );
}

function BalanceBlock() {
  const s = useServices();
  const router = useRouter();
  const { state, reload } = useLoad(async () => {
    const [b, wallets] = await Promise.all([s.balances.getWalletBalances(), s.wallets.listActiveWallets()]);
    return { b, names: new Map(wallets.map((w) => [w.id, w.name])) };
  });
  return (
    <Async state={state} onRetry={reload} errorMessage="Không tải được tổng số dư." skeletonLines={3}>
      {({ b, names }) => (
        <Pressable testID="home-balance" accessibilityRole="button" onPress={() => router.push('/wallets')} style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardLabel}>TỔNG SỐ DƯ</Text>
            <Pill icon="account-balance-wallet" text={`${b.items.length} ví`} bg={colors.secondaryContainer} fg={colors.onSecondaryContainer} />
          </View>
          <Text style={[styles.currency, b.total < 0 && { color: colors.error }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{formatVnd(b.total)}</Text>
          <View style={styles.dots}>
            {b.items.map((i, k) => (
              <View key={i.walletId} style={styles.dotItem}>
                <View style={[styles.dot, { backgroundColor: DOT_COLORS[k % DOT_COLORS.length] }]} />
                <Text style={styles.dotText}>{`${names.get(i.walletId) ?? ''}: ${formatVnd(i.balance)}`}</Text>
              </View>
            ))}
          </View>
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
        <Pressable testID="home-month" accessibilityRole="button" onPress={() => router.push('/reports')} style={styles.card}>
          <View style={[styles.rowBetween, { marginBottom: 12 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={styles.calIcon}><Icon name="calendar-month" size={18} color={colors.primaryStrong} /></View>
              <Text style={styles.monthTitle}>{monthLabel(r.range.from)}</Text>
            </View>
            <Icon name="expand-more" size={22} color={colors.muted} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Tile icon="arrow-upward" label="Thu nhập" value={formatVnd(r.totals.income)} sign="+" color={colors.primaryStrong} />
            <Tile icon="arrow-downward" label="Chi tiêu" value={formatVnd(r.totals.expense)} sign="−" color={colors.error} />
            <Tile icon="savings" label="Còn lại" value={formatVnd(r.totals.net)} sign="" color={r.totals.net < 0 ? colors.error : colors.tertiary} />
          </View>
        </Pressable>
      )}
    </Async>
  );
}

function Tile(props: { icon: IconName; label: string; value: string; sign: string; color: string }) {
  return (
    <View style={styles.tile}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
        <Icon name={props.icon} size={14} color={props.color} />
        <Text style={[styles.tileLabel, { color: props.color }]}>{props.label}</Text>
      </View>
      <Text style={[styles.tileValue, { color: props.color }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{props.sign + props.value.replace(/^-/, '')}</Text>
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
  if (state.status === 'ready' && state.data.length === 0) return null; // rỗng thì ẩn cả khối
  return (
    <View testID="home-budgets" style={{ gap: 12 }}>
      <Header title="Ngân sách cần chú ý" icon="notifications-active" iconColor={colors.error} onAll={() => router.push('/budgets')} />
      <Async state={state} onRetry={reload} errorMessage="Không tải được ngân sách." skeletonLines={2}>
        {(list) => (
          <>
            {list.map((b) => {
              const over = b.level === 'over';
              return (
                <Pressable key={b.budget.id} accessibilityRole="button" onPress={() => router.push('/budgets')} style={[styles.card, { gap: 10 }]}>
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                      <IconBadge icon={categoryIcon(b.category.icon)} color={over ? colors.error : b.category.color} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemTitle} numberOfLines={1}>{b.category.name}</Text>
                        <Text style={styles.itemSub}>{`${formatVnd(b.spent)} / ${formatVnd(b.budget.limitAmount)}`}</Text>
                      </View>
                    </View>
                    {over ? (
                      <Pill icon="error" text={`Vượt ${b.percent}%`} bg={colors.errorContainer} fg={colors.onErrorContainer} />
                    ) : (
                      <Pill icon="warning" text={`${b.percent}% – Sắp hết`} bg={colors.surfaceContainerHighest} fg={colors.onSurface} />
                    )}
                  </View>
                  <ProgressBar percent={b.percent} tone={over ? 'danger' : 'warning'} />
                </Pressable>
              );
            })}
          </>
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
    return [...due, ...upcoming].slice(0, 3);
  });
  if (state.status === 'ready' && state.data.length === 0) return null;
  const count = state.status === 'ready' ? state.data.length : undefined;
  return (
    <View testID="home-bills" style={{ gap: 12 }}>
      <Header title="Hóa đơn sắp đến" badge={count} onAll={() => router.push('/recurring')} />
      <Async state={state} onRetry={reload} errorMessage="Không tải được hóa đơn." skeletonLines={2}>
        {(list) => (
          <View style={{ gap: 8 }}>
            {list.map((d) => {
              const late = d.daysUntil < 0;
              return (
                <Pressable key={d.ruleId + d.dueOn} accessibilityRole="button" onPress={() => router.push('/recurring')} style={[styles.card, styles.rowBetween]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                    <IconBadge icon="receipt-long" color={late ? colors.error : colors.tertiary} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle} numberOfLines={1}>{d.name}</Text>
                      <Text style={styles.itemAmount}>{formatVnd(d.amount)}</Text>
                    </View>
                  </View>
                  {late ? (
                    <Pill icon="alarm-off" text={`Quá hạn ${-d.daysUntil} ngày`} bg={colors.errorContainer} fg={colors.onErrorContainer} />
                  ) : (
                    <Pill icon="calendar-today" text={d.daysUntil === 0 ? 'Đến hạn hôm nay' : `Còn ${d.daysUntil} ngày (${formatDayMonth(d.dueOn)})`} bg={colors.surfaceContainerHigh} fg={colors.muted} />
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
    return { items: page.value.items, cats: new Map([...exp, ...inc].map((c) => [c.id, c])), wallets: new Map(wallets.map((w) => [w.id, w.name])) };
  });
  return (
    <View testID="home-recent" style={{ gap: 12 }}>
      <Header title="Giao dịch gần đây" onAll={() => router.push('/transactions')} />
      <Async state={state} onRetry={reload} errorMessage="Không tải được giao dịch." skeletonLines={3}>
        {({ items, cats, wallets }) =>
          items.length === 0 ? (
            <EmptyState icon="receipt-long" message="Chưa có giao dịch. Chạm + để thêm giao dịch đầu tiên." />
          ) : (
            <View style={styles.listCard}>
              {items.map(({ transaction: tx, transferToWalletId }) => {
                const transfer = tx.kind === 'transfer_out';
                const cat = tx.categoryId ? cats.get(tx.categoryId) : undefined;
                const income = tx.kind === 'income';
                return (
                  <Pressable
                    key={tx.id}
                    testID={`home-tx-${tx.id}`}
                    accessibilityRole="button"
                    onPress={() => router.push(transfer ? `/transfer/${tx.transferPairId}` : `/transactions/${tx.id}`)}
                    style={styles.txRow}
                  >
                    <IconBadge icon={transfer ? 'swap-horiz' : categoryIcon(cat?.icon ?? 'ellipsis')} color={transfer ? colors.transfer : income ? colors.primaryStrong : cat?.color ?? colors.muted} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle} numberOfLines={1}>{transfer ? 'Chuyển ví' : tx.note || cat?.name || ''}</Text>
                      <Text style={styles.itemSub} numberOfLines={1}>
                        {transfer ? `${wallets.get(tx.walletId)} → ${wallets.get(transferToWalletId ?? '')}` : `${cat?.name ?? ''} • ${wallets.get(tx.walletId) ?? ''} • ${formatDate(tx.occurredOn)}`}
                      </Text>
                    </View>
                    <Text style={[styles.amount, { color: transfer ? colors.transfer : income ? colors.primaryStrong : colors.error }]} numberOfLines={1}>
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
  card: { backgroundColor: colors.surface, borderRadius: sizes.radiusCard, padding: space.md, ...shadow },
  listCard: { backgroundColor: colors.surface, borderRadius: sizes.radiusCard, overflow: 'hidden', ...shadow },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardLabel: { fontSize: 12, fontWeight: '600', letterSpacing: 1, color: colors.muted },
  currency: { fontSize: 32, fontWeight: '700', color: colors.onSurface, letterSpacing: -0.5, marginTop: 8, marginBottom: 12 },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  dotItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotText: { fontSize: 12, color: colors.muted },
  calIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: colors.surfaceContainer, alignItems: 'center', justifyContent: 'center' },
  monthTitle: { fontSize: 15, fontWeight: '700', color: colors.onSurface },
  tile: { flex: 1, backgroundColor: colors.surfaceContainerLow, borderRadius: sizes.radius, padding: 8, alignItems: 'center', gap: 4 },
  tileLabel: { fontSize: 12, fontWeight: '600' },
  tileValue: { fontSize: 14, fontWeight: '700' },
  quick: { flexDirection: 'row', gap: space.md },
  quickBtn: { flex: 1, height: 56, borderRadius: sizes.radius, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  quickDot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  quickText: { fontSize: 15, fontWeight: '700' },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: colors.onSurface },
  allLink: { minHeight: sizes.minTouch, flexDirection: 'row', alignItems: 'center' },
  allText: { fontSize: 13, fontWeight: '600', color: colors.primaryStrong },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, backgroundColor: colors.errorContainer },
  badgeText: { fontSize: 12, fontWeight: '700', color: colors.onErrorContainer },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  pillText: { fontSize: 12, fontWeight: '700' },
  itemTitle: { fontSize: 15, fontWeight: '600', color: colors.onSurface },
  itemSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  itemAmount: { fontSize: 14, fontWeight: '700', color: colors.onSurface, marginTop: 2 },
  txRow: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 10 },
  amount: { fontSize: 14, fontWeight: '700' },
});

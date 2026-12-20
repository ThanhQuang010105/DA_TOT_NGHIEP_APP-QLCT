import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { addMonthsClamped, endOfMonth, formatDate, isIsoDate, startOfMonth } from '@/core/date';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { IsoDate } from '@/core/types';
import { notifyDataChanged, subscribeDataChanged } from '@/shared/dataEvents';
import type { LoadState } from '@/shared/hooks';
import { Icon } from '@/shared/Icon';
import { categoryIcon } from '@/shared/icons';
import { colors, sizes, tabular } from '@/shared/theme';
import { BottomSheet, Button, Chip, DateField, EmptyState, ErrorState, Fab, IconBadge, Skeleton, TabHeader, useSnackbar } from '@/shared/ui';
import { groupByDate } from '../logic/groupByDate';
import { canQuickChangeCategory } from '../logic/validateCategory';
import type { ListKind, TagWithCount, Transaction, TransactionCursor, TransactionFilter, TransactionListItem, TransactionUi } from '../types';
import { CategoryPicker } from './CategoryPicker';
import { CategoryPickerSheet } from './CategoryPickerSheet';
import { loadRefData, type RefData } from './refData';

type Row =
  | { type: 'header'; key: string; label: string; netDay: number }
  | { type: 'item'; key: string; item: TransactionListItem; isFirst: boolean; isLast: boolean };

const KIND_LABEL: Record<ListKind, string> = { expense: 'Chi', income: 'Thu', transfer: 'Chuyển ví' };

/**
 * SCR-12 Danh sách giao dịch (cũng dùng làm lịch sử ví ở SCR-31 qua `header`/`perspectiveWalletId`).
 * Giao diện nhóm ngày dạng Inset Card hiện đại, số tiền thẳng cột `tabular-nums`, bộ lọc ở `BottomSheet` SCR-13.
 */
export function TransactionListScreen(props: {
  ui: TransactionUi;
  initialFilter?: TransactionFilter;
  header?: React.ReactNode;
  perspectiveWalletId?: string;
  lockedFilter?: TransactionFilter;
  showFilter?: boolean;
  showFab?: boolean;
  emptyAction?: { label: string; onPress: () => void };
}) {
  const { ui } = props;
  const router = useRouter();
  const snackbar = useSnackbar();
  const [filter, setFilter] = useState<TransactionFilter>(props.initialFilter ?? {});
  const [sheet, setSheet] = useState(false);
  const [quickTarget, setQuickTarget] = useState<Transaction | null>(null);
  const [quickBusy, setQuickBusy] = useState(false);
  const [quickError, setQuickError] = useState<string | null>(null);
  const [state, setState] = useState<LoadState<{ items: TransactionListItem[]; cursor: TransactionCursor | null }>>({ status: 'loading' });
  const [ref, setRef] = useState<RefData | null>(null);
  const [moreBusy, setMoreBusy] = useState(false);
  const [moreError, setMoreError] = useState(false);
  const seq = useRef(0);
  const effective = { ...filter, ...(props.lockedFilter ?? {}) };
  const effKey = JSON.stringify(effective);

  const loadFirst = useCallback(async (silent: boolean) => {
    const my = ++seq.current;
    if (!silent) setState({ status: 'loading' });
    try {
      const [r, refData] = await Promise.all([ui.transactions.list(JSON.parse(effKey) as TransactionFilter, null), loadRefData(ui)]);
      if (my !== seq.current) return;
      setRef(refData);
      if (!r.ok) return void setState({ status: 'error', message: r.error.message });
      setState({ status: 'ready', data: { items: r.value.items, cursor: r.value.nextCursor } });
      setMoreError(false);
    } catch (e) {
      if (my === seq.current) setState({ status: 'error', message: String(e) });
    }
  }, [ui, effKey]);

  useFocusEffect(useCallback(() => { void loadFirst(state.status === 'ready'); }, [loadFirst])); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => subscribeDataChanged(() => void loadFirst(true)), [loadFirst]);

  const loadMore = async () => {
    if (state.status !== 'ready' || !state.data.cursor || moreBusy) return;
    setMoreBusy(true);
    setMoreError(false);
    try {
      const r = await ui.transactions.list(effective, state.data.cursor);
      if (!r.ok) throw new Error(r.error.message);
      setState((s) => (s.status === 'ready' ? { status: 'ready', data: { items: [...s.data.items, ...r.value.items], cursor: r.value.nextCursor } } : s));
    } catch {
      setMoreError(true);
    } finally {
      setMoreBusy(false);
    }
  };

  const today = ui.today();
  const rows: Row[] = [];
  if (state.status === 'ready') {
    for (const g of groupByDate(state.data.items, today)) {
      const label =
        g.label.kind === 'today'
          ? `${t('common.today')}, ${formatDate(g.label.date)}`
          : g.label.kind === 'yesterday'
            ? `${t('common.yesterday')}, ${formatDate(g.label.date)}`
            : formatDate(g.label.date);
      const netDay = g.items.reduce((acc, it) => {
        if (it.transaction.kind === 'income') return acc + it.transaction.amount;
        if (it.transaction.kind === 'expense') return acc - it.transaction.amount;
        return acc;
      }, 0);
      rows.push({ type: 'header', key: `h-${g.label.date}`, label, netDay });
      g.items.forEach((item, idx) =>
        rows.push({
          type: 'item',
          key: item.transaction.id,
          item,
          isFirst: idx === 0,
          isLast: idx === g.items.length - 1,
        }),
      );
    }
  }

  const catById = new Map((ref?.categories ?? []).map((c) => [c.id, c]));
  const tagById = new Map((ref?.tags ?? []).map((g) => [g.id, g]));
  const walletName = (id: string | null) => ref?.wallets.find((w) => w.id === id)?.name ?? '';
  const filtering = Object.keys(filter).length > 0;

  const openQuickCategory = (tx: Transaction) => {
    if (!canQuickChangeCategory(tx.kind)) return;
    setQuickError(null);
    setQuickTarget(tx);
  };

  const applyQuickCategory = async (categoryId: string) => {
    if (!quickTarget || quickBusy) return;
    const changed = quickTarget.categoryId !== categoryId;
    setQuickBusy(true);
    setQuickError(null);
    try {
      const r = await ui.transactions.changeCategory(quickTarget.id, categoryId);
      if (!r.ok) {
        setQuickError(r.error.message || t('category.picker.changeError'));
        return;
      }
      setQuickTarget(null);
      if (changed) {
        notifyDataChanged();
        snackbar.show({ message: t('category.picker.changeSuccess') });
      }
    } catch {
      setQuickError(t('category.picker.changeError'));
    } finally {
      setQuickBusy(false);
    }
  };

  const renderItem = ({ item: row }: { item: Row }) => {
    if (row.type === 'header') {
      return (
        <View style={styles.groupHeaderRow}>
          <Text style={styles.groupHeader}>{row.label}</Text>
          {row.netDay !== 0 ? (
            <Text style={[styles.groupNet, { color: row.netDay > 0 ? colors.income : colors.muted }]}>
              {`${row.netDay > 0 ? '+' : ''}${formatVnd(row.netDay)}`}
            </Text>
          ) : null}
        </View>
      );
    }
    const { transaction: tx, transferToWalletId, tagNames } = row.item;
    const isTransfer = tx.kind === 'transfer_out' || tx.kind === 'transfer_in';
    const cat = tx.categoryId ? catById.get(tx.categoryId) : undefined;
    const tags = tagNames.map((n) => `#${n}`).join(' ');
    const cardShape = [
      styles.row,
      row.isFirst && styles.rowFirst,
      row.isLast && styles.rowLast,
      !row.isLast && styles.rowDivider,
    ];

    if (isTransfer) {
      const persp = props.perspectiveWalletId;
      const kind = persp ? (tx.walletId === persp ? 'transfer_out' : 'transfer_in') : null;
      return (
        <Pressable
          testID={`tx-row-${tx.id}`}
          accessibilityRole="button"
          onPress={() => router.push(`/transfer/${tx.transferPairId}`)}
          style={({ pressed }) => [...cardShape, pressed && styles.rowPressed]}
        >
          <IconBadge icon="swap-horiz" color={colors.transfer} />
          <View style={styles.rowBody}>
            <Text style={styles.rowTitle}>Chuyển ví</Text>
            <Text style={styles.rowSub} numberOfLines={1}>
              {`${walletName(tx.walletId)} → ${walletName(transferToWalletId)}${tx.note ? ` · ${tx.note}` : ''}`}
            </Text>
          </View>
          <Text
            style={[
              styles.amount,
              { color: kind === 'transfer_out' ? colors.expense : kind === 'transfer_in' ? colors.income : colors.transfer },
            ]}
          >
            {kind ? `${kind === 'transfer_out' ? '−' : '+'}${formatVnd(tx.amount)}` : formatVnd(tx.amount)}
          </Text>
        </Pressable>
      );
    }
    return (
      <Pressable
        testID={`tx-row-${tx.id}`}
        accessibilityRole="button"
        onPress={() => router.push(`/transactions/${tx.id}`)}
        onLongPress={() => openQuickCategory(tx)}
        style={({ pressed }) => [...cardShape, pressed && styles.rowPressed]}
      >
        <IconBadge icon={categoryIcon(cat?.icon ?? 'ellipsis')} color={tx.kind === 'income' ? colors.income : cat?.color ?? colors.muted} />
        <View style={styles.rowBody}>
          <Text style={styles.rowTitle} numberOfLines={1}>{tx.note || cat?.name || ''}</Text>
          <Text style={styles.rowSub} numberOfLines={1}>{[cat?.name, walletName(tx.walletId), tags].filter(Boolean).join(' · ')}</Text>
        </View>
        <Text style={[styles.amount, { color: tx.kind === 'income' ? colors.income : colors.expense }]} numberOfLines={1}>
          {`${tx.kind === 'income' ? '+' : '−'}${formatVnd(tx.amount)}`}
        </Text>
      </Pressable>
    );
  };

  const chips: { label: string; clear: () => void }[] = [];
  if (filter.kinds?.length) chips.push({ label: filter.kinds.map((k) => KIND_LABEL[k]).join(', '), clear: () => setFilter({ ...filter, kinds: undefined }) });
  if (filter.from || filter.to) chips.push({ label: `${filter.from ? formatDate(filter.from) : '…'} – ${filter.to ? formatDate(filter.to) : '…'}`, clear: () => setFilter({ ...filter, from: undefined, to: undefined }) });
  if (filter.walletId) chips.push({ label: walletName(filter.walletId), clear: () => setFilter({ ...filter, walletId: undefined }) });
  if (filter.categoryId) chips.push({ label: catById.get(filter.categoryId)?.name ?? 'Danh mục', clear: () => setFilter({ ...filter, categoryId: undefined }) });
  if (filter.tagId) {
    const tagName = tagById.get(filter.tagId)?.name;
    chips.push({ label: tagName ? `#${tagName}` : t('tag.filter.fallback'), clear: () => setFilter({ ...filter, tagId: undefined }) });
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} testID="transaction-list-root">
      {props.showFilter !== false ? (
        <TabHeader
          title="Giao dịch"
          right={
            <Pressable
              testID="transaction-filter-open"
              accessibilityRole="button"
              accessibilityLabel="Bộ lọc"
              onPress={() => setSheet(true)}
              style={[styles.filterBtn, filtering && styles.filterBtnActive]}
            >
              <Icon name="tune" size={20} color={filtering ? colors.primaryStrong : colors.onSurface} />
              <Text style={[styles.filterBtnLabel, filtering && { color: colors.primaryStrong }]}>Lọc</Text>
              {filtering ? <View style={styles.dot} /> : null}
            </Pressable>
          }
        />
      ) : null}
      {chips.length > 0 ? (
        <View style={styles.chipRow}>
          {chips.map((c) => (
            <Chip key={c.label} label={c.label} selected onPress={() => {}} onRemove={c.clear} />
          ))}
        </View>
      ) : null}
      {state.status === 'loading' ? <Skeleton lines={6} height={44} /> : null}
      {state.status === 'error' ? <ErrorState message="Không tải được giao dịch." onRetry={() => void loadFirst(false)} /> : null}
      {state.status === 'ready' ? (
        <FlatList
          data={rows}
          keyExtractor={(r) => r.key}
          renderItem={renderItem}
          onEndReached={() => void loadMore()}
          onEndReachedThreshold={0.4}
          ListHeaderComponent={<>{props.header}</>}
          ListEmptyComponent={
            filtering ? (
              <EmptyState icon="search-off" message="Không có giao dịch phù hợp với bộ lọc." actionLabel="Xóa bộ lọc" onAction={() => setFilter({})} />
            ) : (
              <EmptyState
                icon="receipt-long"
                message={props.perspectiveWalletId ? 'Ví này chưa có giao dịch.' : 'Chưa có giao dịch nào. Bấm + để ghi khoản đầu tiên.'}
                actionLabel={props.emptyAction?.label}
                onAction={props.emptyAction?.onPress}
              />
            )
          }
          ListFooterComponent={
            <>
              {moreError ? (
                <Pressable onPress={() => void loadMore()} style={styles.footer}>
                  <Text style={styles.footerText}>Không tải thêm được. Chạm để thử lại</Text>
                </Pressable>
              ) : moreBusy ? (
                <Text style={styles.footerText}>Đang tải thêm…</Text>
              ) : null}
            </>
          }
          contentContainerStyle={{ paddingBottom: 92 }}
        />
      ) : null}
      {props.showFab !== false ? <Fab onPress={() => router.push('/transactions/new')} /> : null}
      <FilterSheet
        visible={sheet}
        onClose={() => setSheet(false)}
        ui={ui}
        ref_={ref}
        value={filter}
        onApply={(f) => {
          setFilter(f);
          setSheet(false);
        }}
      />
      <CategoryPickerSheet
        visible={quickTarget !== null}
        mode="change"
        categories={(ref?.categories ?? []).filter((c) => !c.archivedAt && quickTarget !== null && c.kind === quickTarget.kind)}
        selectedId={quickTarget?.categoryId ?? null}
        busy={quickBusy}
        error={quickError}
        onSelect={(id) => void applyQuickCategory(id)}
        onClose={() => {
          if (!quickBusy) {
            setQuickTarget(null);
            setQuickError(null);
          }
        }}
      />
    </View>
  );
}

function FilterSheet(props: { visible: boolean; onClose: () => void; ui: TransactionUi; ref_: RefData | null; value: TransactionFilter; onApply: (f: TransactionFilter) => void }) {
  const today = props.ui.today();
  const [f, setF] = useState<TransactionFilter>(props.value);
  const [tags, setTags] = useState<TagWithCount[]>([]);
  const [custom, setCustom] = useState(false);
  const [tried, setTried] = useState(false);
  const [from, setFrom] = useState(String(props.value.from ?? ''));
  const [to, setTo] = useState(String(props.value.to ?? ''));
  const thisMonth = { from: startOfMonth(today), to: today };
  const prevStart = startOfMonth(addMonthsClamped(today, -1));
  const prevMonth = { from: prevStart, to: endOfMonth(prevStart) };

  useEffect(() => {
    if (props.visible) {
      setF(props.value);
      const isThisMonth = props.value.from === thisMonth.from && props.value.to === thisMonth.to;
      const isPrevMonth = props.value.from === prevMonth.from && props.value.to === prevMonth.to;
      const hasRange = Boolean(props.value.from || props.value.to);
      setCustom(hasRange && !isThisMonth && !isPrevMonth);
      setTried(false);
      setFrom(String(props.value.from ?? ''));
      setTo(String(props.value.to ?? ''));
      props.ui.tags.list().then(setTags).catch(() => setTags([]));
    }
  }, [props.visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const transferOnly = f.kinds?.includes('transfer');
  const toggleKind = (k: ListKind) => {
    const cur = f.kinds ?? [];
    const next = cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k];
    setF({ ...f, kinds: next.length ? next : undefined, ...(next.includes('transfer') ? { categoryId: undefined, tagId: undefined } : {}) });
  };
  // Ngày gõ dở/sai không được bỏ qua âm thầm: báo lỗi khi đã gõ đủ 10 ký tự hoặc đã bấm Áp dụng.
  const badDate = (v: string) => custom && v !== '' && !isIsoDate(v);
  const dateErr = (v: string) => (badDate(v) && (tried || v.length >= 10) ? t('error.DATE_INVALID') : undefined);
  const rangeErr = custom && isIsoDate(from) && isIsoDate(to) && to < from ? t('filter.time.rangeOrder') : undefined;
  const shownFrom = custom ? from : String(f.from ?? '');
  const shownTo = custom ? to : String(f.to ?? '');
  const a = isIsoDate(shownFrom) ? formatDate(shownFrom) : null;
  const b = isIsoDate(shownTo) ? formatDate(shownTo) : null;
  const summary = a && b ? tf('filter.time.both', { from: a, to: b })
    : a ? tf('filter.time.fromOnly', { from: a })
    : b ? tf('filter.time.toOnly', { to: b })
    : custom ? t('filter.time.pick') : null;
  const apply = () => {
    setTried(true);
    if (rangeErr || badDate(from) || badDate(to)) return;
    const next = { ...f };
    if (custom) {
      next.from = isIsoDate(from) ? from : undefined;
      next.to = isIsoDate(to) ? to : undefined;
    }
    props.onApply(next);
  };

  return (
    <BottomSheet visible={props.visible} onClose={props.onClose}>
      <Text style={styles.sheetTitle}>Bộ lọc giao dịch</Text>
      <Text style={styles.sheetLabel}>Loại giao dịch</Text>
      <View style={styles.sheetChipRow}>
        {(['expense', 'income', 'transfer'] as ListKind[]).map((k) => (
          <Chip key={k} testID={`filter-kind-${k}`} label={KIND_LABEL[k]} selected={!!f.kinds?.includes(k)} onPress={() => toggleKind(k)} />
        ))}
      </View>
      <Text style={styles.sheetLabel}>Thời gian</Text>
      <View style={styles.sheetChipRow}>
        <Chip label="Tất cả" selected={!custom && !f.from && !f.to} onPress={() => { setCustom(false); setF({ ...f, from: undefined, to: undefined }); }} />
        <Chip label="Tháng này" selected={!custom && f.from === thisMonth.from} onPress={() => { setCustom(false); setF({ ...f, ...thisMonth }); }} />
        <Chip label="Tháng trước" selected={!custom && f.from === prevMonth.from} onPress={() => { setCustom(false); setF({ ...f, ...prevMonth }); }} />
        <Chip label={t('filter.time.custom')} selected={custom} onPress={() => setCustom(true)} />
      </View>
      {summary && !rangeErr ? <Text style={styles.rangeSummary} testID="filter-range-summary">{summary}</Text> : null}
      {custom ? (
        <View style={{ marginTop: 8 }}>
          <DateField label="Từ ngày" value={from} today={today} onChange={setFrom} quick={[]} error={dateErr(from)} />
          <DateField label="Đến ngày" value={to} today={today} onChange={setTo} quick={[]} minDate={isIsoDate(from) ? from : undefined} error={dateErr(to) ?? rangeErr} />
        </View>
      ) : null}
      <Text style={styles.sheetLabel}>Ví</Text>
      <View style={styles.sheetChipRow}>
        {(props.ref_?.wallets ?? []).map((w) => (
          <Chip key={w.id} label={w.archivedAt ? `${w.name} (đã lưu trữ)` : w.name} selected={f.walletId === w.id} onPress={() => setF({ ...f, walletId: f.walletId === w.id ? undefined : w.id })} />
        ))}
      </View>
      {!transferOnly ? (
        <>
          <Text style={styles.sheetLabel}>Danh mục</Text>
          <CategoryPicker
            categories={(props.ref_?.categories ?? []).filter((c) => !c.archivedAt && (!f.kinds || f.kinds.length === 0 || f.kinds.includes(c.kind)))}
            value={f.categoryId ?? null}
            onChange={(id) => setF({ ...f, categoryId: f.categoryId === id ? undefined : id })}
          />
          {tags.length > 0 ? (
            <>
              <Text style={styles.sheetLabel}>Nhãn</Text>
              <View style={styles.sheetChipRow}>
                {tags.map((g) => (
                  <Chip key={g.id} label={`#${g.name}`} selected={f.tagId === g.id} onPress={() => setF({ ...f, tagId: f.tagId === g.id ? undefined : g.id })} />
                ))}
              </View>
            </>
          ) : null}
        </>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
        <View style={{ flex: 1 }}>
          <Button testID="filter-clear" variant="secondary" label="Xóa bộ lọc" onPress={() => { setF({}); setCustom(false); props.onApply({}); }} />
        </View>
        <View style={{ flex: 1 }}>
          <Button testID="filter-apply" label="Áp dụng" onPress={apply} />
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  rangeSummary: { fontSize: 13, fontWeight: '600', color: colors.primaryStrong, marginTop: 8 },
  filterBtn: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  filterBtnActive: {
    backgroundColor: colors.secondaryContainer,
    borderColor: colors.primary,
  },
  filterBtnLabel: { fontSize: 13, fontWeight: '700', color: colors.onSurface },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, paddingBottom: 8 },
  sheetChipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 4 },
  groupHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 6,
  },
  groupHeader: { fontSize: 12, fontWeight: '700', color: colors.muted, letterSpacing: 0.3 },
  groupNet: { fontSize: 12, fontWeight: '700', ...tabular },
  row: {
    marginHorizontal: 16,
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: colors.surface,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
  },
  rowFirst: {
    borderTopLeftRadius: sizes.radiusCard,
    borderTopRightRadius: sizes.radiusCard,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  rowLast: {
    borderBottomLeftRadius: sizes.radiusCard,
    borderBottomRightRadius: sizes.radiusCard,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: 2,
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.surfaceContainerHighest,
  },
  rowPressed: { backgroundColor: colors.surfaceContainerLow },
  rowBody: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.onSurface },
  rowSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  amount: { fontSize: 14, fontWeight: '700', color: colors.onSurface, ...tabular },
  footer: { padding: 16 },
  footerText: { textAlign: 'center', color: colors.muted, padding: 12, fontSize: 13 },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: colors.onSurface, marginBottom: 6 },
  sheetLabel: { fontSize: 13, fontWeight: '600', color: colors.muted, marginTop: 10, marginBottom: 4 },
});

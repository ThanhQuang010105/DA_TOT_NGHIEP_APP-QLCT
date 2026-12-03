import { Icon, type IconName } from '@/shared/Icon';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { addMonthsClamped, endOfMonth, formatDate, startOfMonth } from '@/core/date';
import { t } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { IsoDate } from '@/core/types';
import { subscribeDataChanged } from '@/shared/dataEvents';
import { categoryIcon } from '@/shared/icons';
import { colors, sizes } from '@/shared/theme';
import { BottomSheet, Button, Chip, DateField, EmptyState, ErrorState, Fab, IconBadge, Skeleton, TabHeader } from '@/shared/ui';
import type { LoadState } from '@/shared/hooks';
import { groupByDate } from '../logic/groupByDate';
import type { ListKind, TagWithCount, TransactionCursor, TransactionFilter, TransactionListItem, TransactionUi } from '../types';
import { CategoryPicker } from './CategoryPicker';
import { loadRefData, type RefData } from './refData';

type Row = { type: 'header'; key: string; label: string } | { type: 'item'; key: string; item: TransactionListItem };

const KIND_LABEL: Record<ListKind, string> = { expense: 'Chi', income: 'Thu', transfer: 'Chuyển ví' };

/**
 * SCR-12 Danh sách giao dịch (cũng dùng làm lịch sử ví ở SCR-31 qua `header`/`perspectiveWalletId`).
 * Phân trang theo con trỏ, nhóm theo ngày, bộ lọc ở bảng trượt SCR-13.
 */
export function TransactionListScreen(props: {
  ui: TransactionUi;
  initialFilter?: TransactionFilter;
  header?: React.ReactNode;
  perspectiveWalletId?: string;
  lockedFilter?: TransactionFilter; // điều kiện luôn áp dụng, không bỏ được (ví dụ ví đang xem)
  showFilter?: boolean;
  showFab?: boolean;
  emptyAction?: { label: string; onPress: () => void };
}) {
  const { ui } = props;
  const router = useRouter();
  const [filter, setFilter] = useState<TransactionFilter>(props.initialFilter ?? {});
  const [sheet, setSheet] = useState(false);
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
        g.label.kind === 'today' ? `${t('common.today')}, ${formatDate(g.label.date)}` : g.label.kind === 'yesterday' ? `${t('common.yesterday')}, ${formatDate(g.label.date)}` : formatDate(g.label.date);
      rows.push({ type: 'header', key: `h-${g.label.date}`, label });
      g.items.forEach((item) => rows.push({ type: 'item', key: item.transaction.id, item }));
    }
  }

  const catById = new Map((ref?.categories ?? []).map((c) => [c.id, c]));
  const walletName = (id: string | null) => ref?.wallets.find((w) => w.id === id)?.name ?? '';
  const filtering = Object.keys(filter).length > 0;

  const renderItem = ({ item: row }: { item: Row }) => {
    if (row.type === 'header') return <Text style={styles.groupHeader}>{row.label}</Text>;
    const { transaction: tx, transferToWalletId, tagNames } = row.item;
    const isTransfer = tx.kind === 'transfer_out' || tx.kind === 'transfer_in';
    const cat = tx.categoryId ? catById.get(tx.categoryId) : undefined;
    const tags = tagNames.map((n) => `#${n}`).join(' ');
    const sub = [tx.note, tags].filter(Boolean).join(' · ');
    if (isTransfer) {
      // Một dòng cho cả cặp (DEC-38); dấu theo ví đang xem (DEC-42)
      const persp = props.perspectiveWalletId;
      const kind = persp ? (tx.walletId === persp ? 'transfer_out' : 'transfer_in') : null;
      return (
        <Pressable testID={`tx-row-${tx.id}`} accessibilityRole="button" onPress={() => router.push(`/transfer/${tx.transferPairId}`)} style={styles.row}>
          <IconBadge icon="swap-horiz" color={colors.transfer} />
          <View style={styles.rowBody}>
            <Text style={styles.rowTitle}>Chuyển ví</Text>
            <Text style={styles.rowSub} numberOfLines={1}>{`${walletName(tx.walletId)} → ${walletName(transferToWalletId)}${tx.note ? ` · ${tx.note}` : ''}`}</Text>
          </View>
          <Text style={[styles.plain, { color: kind === 'transfer_out' ? colors.error : kind === 'transfer_in' ? colors.primaryStrong : colors.transfer }]}>{kind ? `${kind === 'transfer_out' ? '−' : '+'}${formatVnd(tx.amount)}` : formatVnd(tx.amount)}</Text>
        </Pressable>
      );
    }
    return (
      <Pressable testID={`tx-row-${tx.id}`} accessibilityRole="button" onPress={() => router.push(`/transactions/${tx.id}`)} style={styles.row}>
        <IconBadge icon={categoryIcon(cat?.icon ?? 'ellipsis')} color={tx.kind === 'income' ? colors.primaryStrong : cat?.color ?? colors.muted} />
        <View style={styles.rowBody}>
          <Text style={styles.rowTitle} numberOfLines={1}>{tx.note || cat?.name || ''}</Text>
          <Text style={styles.rowSub} numberOfLines={1}>{[cat?.name, walletName(tx.walletId), tags].filter(Boolean).join(' • ')}</Text>
        </View>
        <Text style={[styles.plain, { color: tx.kind === 'income' ? colors.primaryStrong : colors.error }]} numberOfLines={1}>{`${tx.kind === 'income' ? '+' : '−'}${formatVnd(tx.amount)}`}</Text>
      </Pressable>
    );
  };

  const chips: { label: string; clear: () => void }[] = [];
  if (filter.kinds?.length) chips.push({ label: filter.kinds.map((k) => KIND_LABEL[k]).join(', '), clear: () => setFilter({ ...filter, kinds: undefined }) });
  if (filter.from || filter.to) chips.push({ label: `${filter.from ? formatDate(filter.from) : '…'} – ${filter.to ? formatDate(filter.to) : '…'}`, clear: () => setFilter({ ...filter, from: undefined, to: undefined }) });
  if (filter.walletId) chips.push({ label: walletName(filter.walletId), clear: () => setFilter({ ...filter, walletId: undefined }) });
  if (filter.categoryId) chips.push({ label: catById.get(filter.categoryId)?.name ?? 'Hạng mục', clear: () => setFilter({ ...filter, categoryId: undefined }) });
  if (filter.tagId) chips.push({ label: 'Thẻ', clear: () => setFilter({ ...filter, tagId: undefined }) });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} testID="transaction-list-root">
      {props.showFilter !== false ? (
        <TabHeader
          title="Giao dịch"
          right={
            <Pressable testID="transaction-filter-open" accessibilityRole="button" accessibilityLabel="Bộ lọc" onPress={() => setSheet(true)} style={styles.filterBtn}>
              <Icon name="filter-list" size={24} color={colors.onSurface} />
              {filtering ? <View style={styles.dot} /> : null}
            </Pressable>
          }
        />
      ) : null}
      {chips.length > 0 ? (
        <View style={styles.chipRow}>
          {chips.map((c) => (<Chip key={c.label} label={c.label} selected onPress={() => {}} onRemove={c.clear} />))}
        </View>
      ) : null}
      {state.status === 'loading' ? <Skeleton lines={6} height={40} /> : null}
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
              <EmptyState message="Không có giao dịch phù hợp" actionLabel="Xóa bộ lọc" onAction={() => setFilter({})} />
            ) : (
              <EmptyState icon="receipt-long" message={props.perspectiveWalletId ? 'Ví này chưa có giao dịch.' : 'Chưa có giao dịch nào. Bấm + để ghi khoản đầu tiên'} actionLabel={props.emptyAction?.label} onAction={props.emptyAction?.onPress} />
            )
          }
          ListFooterComponent={
            <>
              {moreError ? (
                <Pressable onPress={() => void loadMore()} style={styles.footer}><Text style={styles.footerText}>Không tải thêm được. Chạm để thử lại</Text></Pressable>
              ) : moreBusy ? (
                <Text style={styles.footerText}>Đang tải thêm…</Text>
              ) : null}
            </>
          }
          contentContainerStyle={{ paddingBottom: 88 }}
        />
      ) : null}
      {props.showFab !== false ? <Fab onPress={() => router.push('/transactions/new')} /> : null}
      <FilterSheet visible={sheet} onClose={() => setSheet(false)} ui={ui} ref_={ref} value={filter} onApply={(f) => { setFilter(f); setSheet(false); }} />
    </View>
  );
}

function FilterSheet(props: { visible: boolean; onClose: () => void; ui: TransactionUi; ref_: RefData | null; value: TransactionFilter; onApply: (f: TransactionFilter) => void }) {
  const today = props.ui.today();
  const [f, setF] = useState<TransactionFilter>(props.value);
  const [tags, setTags] = useState<TagWithCount[]>([]);
  const [custom, setCustom] = useState(false);
  const [from, setFrom] = useState(String(props.value.from ?? ''));
  const [to, setTo] = useState(String(props.value.to ?? ''));
  useEffect(() => {
    if (props.visible) {
      setF(props.value);
      setCustom(false);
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
  const thisMonth = { from: startOfMonth(today), to: today };
  const prevStart = startOfMonth(addMonthsClamped(today, -1));
  const prevMonth = { from: prevStart, to: endOfMonth(prevStart) };
  const rangeErr = custom && from && to && /^\d{4}-/.test(from) && /^\d{4}-/.test(to) && to < from ? 'Ngày kết thúc phải sau ngày bắt đầu.' : undefined;
  const apply = () => {
    if (rangeErr) return;
    const next = { ...f };
    if (custom) {
      next.from = /^\d{4}-\d{2}-\d{2}$/.test(from) ? (from as IsoDate) : undefined;
      next.to = /^\d{4}-\d{2}-\d{2}$/.test(to) ? (to as IsoDate) : undefined;
    }
    props.onApply(next);
  };

  return (
    <BottomSheet visible={props.visible} onClose={props.onClose}>
      <Text style={styles.sheetTitle}>Bộ lọc</Text>
      <Text style={styles.sheetLabel}>Loại</Text>
      <View style={styles.chipRow}>
        {(['expense', 'income', 'transfer'] as ListKind[]).map((k) => (
          <Chip key={k} testID={`filter-kind-${k}`} label={KIND_LABEL[k]} selected={!!f.kinds?.includes(k)} onPress={() => toggleKind(k)} />
        ))}
      </View>
      <Text style={styles.sheetLabel}>Thời gian</Text>
      <View style={styles.chipRow}>
        <Chip label="Tất cả" selected={!custom && !f.from && !f.to} onPress={() => { setCustom(false); setF({ ...f, from: undefined, to: undefined }); }} />
        <Chip label="Tháng này" selected={!custom && f.from === thisMonth.from} onPress={() => { setCustom(false); setF({ ...f, ...thisMonth }); }} />
        <Chip label="Tháng trước" selected={!custom && f.from === prevMonth.from} onPress={() => { setCustom(false); setF({ ...f, ...prevMonth }); }} />
        <Chip label="Tùy chọn" selected={custom} onPress={() => setCustom(true)} />
      </View>
      {custom ? (
        <View>
          <DateField label="Từ ngày" value={from} today={today} onChange={setFrom} quick={[]} />
          <DateField label="Đến ngày" value={to} today={today} onChange={setTo} quick={[]} error={rangeErr} />
        </View>
      ) : null}
      <Text style={styles.sheetLabel}>Ví</Text>
      <View style={styles.chipRow}>
        {(props.ref_?.wallets ?? []).map((w) => (
          <Chip key={w.id} label={w.archivedAt ? `${w.name} (đã lưu trữ)` : w.name} selected={f.walletId === w.id} onPress={() => setF({ ...f, walletId: f.walletId === w.id ? undefined : w.id })} />
        ))}
      </View>
      {!transferOnly ? (
        <>
          <Text style={styles.sheetLabel}>Hạng mục</Text>
          <CategoryPicker
            categories={(props.ref_?.categories ?? []).filter((c) => !c.archivedAt && (!f.kinds || f.kinds.length === 0 || f.kinds.includes(c.kind)))}
            value={f.categoryId ?? null}
            onChange={(id) => setF({ ...f, categoryId: f.categoryId === id ? undefined : id })}
          />
          <Text style={styles.sheetLabel}>Thẻ</Text>
          <View style={styles.chipRow}>
            {tags.map((g) => (<Chip key={g.id} label={`#${g.name}`} selected={f.tagId === g.id} onPress={() => setF({ ...f, tagId: f.tagId === g.id ? undefined : g.id })} />))}
          </View>
        </>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
        <View style={{ flex: 1 }}><Button testID="filter-clear" variant="secondary" label="Xóa bộ lọc" onPress={() => { setF({}); setCustom(false); props.onApply({}); }} /></View>
        <View style={{ flex: 1 }}><Button testID="filter-apply" label="Áp dụng" onPress={apply} /></View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 12 },
  title: { fontSize: sizes.title, fontWeight: '700', color: colors.onSurface },
  filterBtn: { minWidth: sizes.minTouch, minHeight: sizes.minTouch, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 10, right: 10, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.danger },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, paddingVertical: 4 },
  groupHeader: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5, color: colors.muted, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 6, backgroundColor: colors.background },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10, backgroundColor: colors.surface, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.surfaceContainerHighest },
  rowBody: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.onSurface },
  rowSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  rowWallet: { fontSize: 12, color: colors.muted },
  plain: { fontSize: 14, fontWeight: '700', color: colors.onSurface },
  footer: { padding: 16 },
  footerText: { textAlign: 'center', color: colors.muted, padding: 12 },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: colors.onSurface, marginBottom: 8 },
  sheetLabel: { fontSize: 14, color: colors.muted, marginTop: 8 },
});


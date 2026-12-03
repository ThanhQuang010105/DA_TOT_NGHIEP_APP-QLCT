import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useTransactionUi } from '@/config/ServicesContext';
import type { TransactionFilter } from '@/modules/transactions';
import { TransactionListScreen } from '@/modules/transactions/ui';

/** SCR-12: danh sách giao dịch. Tham số `filter` là JSON đã mã hóa của TransactionFilter (10 §10). */
export default function TransactionsTab() {
  const ui = useTransactionUi();
  const { filter } = useLocalSearchParams<{ filter?: string }>();
  let initial: TransactionFilter | undefined;
  try {
    initial = filter ? (JSON.parse(decodeURIComponent(String(filter))) as TransactionFilter) : undefined;
  } catch {
    initial = undefined;
  }
  // `key` làm mới bộ lọc ban đầu khi tham số đổi (liên kết sâu từ báo cáo, thẻ, ví)
  return <TransactionListScreen key={String(filter ?? '')} ui={ui} initialFilter={initial} />;
}

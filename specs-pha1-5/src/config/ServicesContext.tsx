import React, { createContext, useContext, useMemo } from 'react';
import type { TransactionUi } from '@/modules/transactions';
import type { AppServices } from './composition';

const ServicesContext = createContext<AppServices | null>(null);

/** Cung cấp các dịch vụ đã ghép cho `app/` (10 §3, PRP-10). Chỉ `app/` dùng; `ui` của module nhận qua props. */
export function ServicesProvider(props: { services: AppServices; children: React.ReactNode }) {
  return <ServicesContext.Provider value={props.services}>{props.children}</ServicesContext.Provider>;
}

export function useServices(): AppServices {
  const s = useContext(ServicesContext);
  if (!s) throw new Error('useServices phải nằm trong ServicesProvider');
  return s;
}

/** Gói dịch vụ cấp cho `ui` của module `transactions` (ui không import config nên app/ ghép sẵn). */
export function useTransactionUi(): TransactionUi {
  const s = useServices();
  return useMemo(
    () => ({
      transactions: s.transactions,
      categories: s.categories,
      tags: s.tags,
      transfers: s.transfers,
      balances: s.balances,
      wallets: s.wallets,
      newId: () => s.ids.next(),
      today: () => s.clock.today(),
    }),
    [s],
  );
}

// --- Các gói dịch vụ cho `ui` của từng module (ui không import config nên app/ ghép sẵn) ---
import { Alert } from 'react-native';
import { periodRange } from '@/core/date';
import { ensurePermission } from '@/infra/notifications';
import type { BudgetUi } from '@/modules/budgets/ui';
import type { GoalUi } from '@/modules/goals/ui';
import type { RecurringUi } from '@/modules/recurring/ui';
import type { ReportUi } from '@/modules/reports/ui';

/** Giải thích rồi mới xin quyền thông báo (REQ-NTF-31). Từ chối không chặn việc đang làm. */
function askNotificationPermission(why: string): Promise<void> {
  return new Promise((resolve) => {
    Alert.alert(
      'Bật thông báo?',
      why,
      [
        { text: 'Để sau', style: 'cancel', onPress: () => resolve() },
        { text: 'Cho phép', onPress: () => void ensurePermission().finally(resolve) },
      ],
      { cancelable: true, onDismiss: () => resolve() },
    );
  });
}

export function useBudgetUi(): BudgetUi {
  const s = useServices();
  return useMemo(
    () => ({
      budgets: s.budgets,
      expenseCategories: () => s.transactionsApi.listCategories('expense'),
      spentThisPeriod: (categoryId, period) => s.transactionsApi.sumExpenseForCategory(categoryId, periodRange(period, s.clock.today())),
      newId: () => s.ids.next(),
      today: () => s.clock.today(),
      onFirstBudget: () => askNotificationPermission('Để nhắc bạn khi chi tiêu sắp hết hoặc vượt ngân sách.'),
    }),
    [s],
  );
}

export function useRecurringUi(): RecurringUi {
  const s = useServices();
  return useMemo(
    () => ({
      recurring: s.recurring,
      activeWallets: () => s.wallets.listActiveWallets(),
      allWallets: () => s.wallets.listAllWallets(),
      categoriesOf: (kind) => s.transactionsApi.listCategories(kind),
      newId: () => s.ids.next(),
      today: () => s.clock.today(),
      onRemindRule: () => askNotificationPermission('Để nhắc bạn khi sắp đến hạn hóa đơn.'),
    }),
    [s],
  );
}

export function useGoalUi(): GoalUi {
  const s = useServices();
  return useMemo(() => ({ goals: s.goals, newId: () => s.ids.next(), today: () => s.clock.today() }), [s]);
}

export function useReportUi(): ReportUi {
  const s = useServices();
  return useMemo(() => ({ reports: s.reports, today: () => s.clock.today() }), [s]);
}

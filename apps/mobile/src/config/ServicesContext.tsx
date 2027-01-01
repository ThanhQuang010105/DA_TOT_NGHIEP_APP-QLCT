import React, { createContext, useContext, useMemo } from 'react';
import { Alert } from 'react-native';
import { addDays, periodRange } from '@/core/date';
import { ensurePermission } from '@/infra/notifications';
import { createReceiptImagePicker } from '@/infra/receiptImage';
import type { BudgetUi } from '@/modules/budgets/ui';
import { findBestDuplicateMatch, planDuplicateMerge } from '@/modules/capture';
import { vnd } from '@/core/types';
import type { AiAssistantUi, ReceiptCaptureUi } from '@/modules/capture/ui';
import type { DraftsUi } from '@/modules/drafts';
import type { GoalUi } from '@/modules/goals/ui';
import type { RecurringUi } from '@/modules/recurring/ui';
import type { ReportUi } from '@/modules/reports/ui';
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
      receipts: s.receiptStorage,
      inbox: {
        async hold(input) {
          const r = await s.drafts.add({ ...input, id: s.ids.next(), origin: 'receipt', amount: vnd(input.amount) });
          return r.ok ? r.value.id : null;
        },
        settle: (id) => s.drafts.close(id),
        discard: (id) => s.drafts.discard(id),
      },
      dedup: {
        async findDuplicate(input) {
          const from = addDays(input.occurredOn, -1);
          const to = addDays(input.occurredOn, 1);
          const [pageRes, cats] = await Promise.all([
            s.transactions.list({ from, to, kinds: [input.kind] }, null, 100),
            s.transactionsApi.listCategories(input.kind),
          ]);
          if (!pageRes.ok) return null;
          const otherIds = cats
            .filter((c) => c.code === 'other_expense' || c.code === 'other_income')
            .map((c) => c.id);
          const candidates = pageRes.value.items
            .filter((item) => item.transaction.kind === 'expense' || item.transaction.kind === 'income')
            .map((item) => ({
              id: item.transaction.id,
              kind: item.transaction.kind as 'expense' | 'income',
              amount: item.transaction.amount,
              occurredOn: item.transaction.occurredOn,
              note: item.transaction.note,
              source: item.transaction.source,
              createdAt: item.transaction.createdAt,
              walletId: item.transaction.walletId,
              categoryId: item.transaction.categoryId,
            }));
          const best = findBestDuplicateMatch(candidates, {
            ...input,
            createdAt: s.clock.now(),
          });
          if (!best) return null;
          const plan = planDuplicateMerge(best.existing, input, otherIds);
          return {
            existingId: best.existing.id,
            existingAmount: best.existing.amount,
            existingOccurredOn: best.existing.occurredOn,
            existingNote: best.existing.note,
            existingCategoryId: best.existing.categoryId,
            existingWalletId: best.existing.walletId,
            existingSource: best.existing.source,
            score: best.score,
            mergedNote: plan.note,
            mergedOccurredOn: plan.occurredOn,
            mergedCategoryId: plan.categoryId,
          };
        },
      },
      newId: () => s.ids.next(),
      today: () => s.clock.today(),
    }),
    [s],
  );
}

// --- Các gói dịch vụ cho `ui` của từng module (ui không import config nên app/ ghép sẵn) ---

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

export function useDraftsUi(): DraftsUi {
  const s = useServices();
  return useMemo(
    () => ({
      drafts: s.drafts,
      categoriesOf: (kind) => s.transactionsApi.listCategories(kind),
      activeWallets: () => s.wallets.listActiveWallets(),
      async balances() {
        const summary = await s.balances.getWalletBalances();
        return Object.fromEntries(summary.items.map((item) => [item.walletId, item.balance]));
      },
      today: () => s.clock.today(),
    }),
    [s],
  );
}

export function useCaptureUi(): ReceiptCaptureUi {
  const s = useServices();
  return useMemo(
    () => ({
      capture: s.capture,
      picker: createReceiptImagePicker(),
    }),
    [s],
  );
}

export function useTextAssistantUi(): AiAssistantUi {
  const s = useServices();
  return useMemo(
    () => ({
      textCapture: s.textCapture,
      connectivity: s.connectivity,
      inbox: {
        async add(drafts) {
          for (const d of drafts) {
            const r = await s.drafts.add({
              id: d.draftId,
              transactionId: d.transactionId,
              origin: 'chat',
              kind: d.kind,
              amount: d.amount,
              occurredOn: d.occurredOn,
              walletId: d.walletId || null,
              categoryId: d.categoryId,
              note: d.note,
              transfer: d.transferSuggestion
                ? {
                    fromWalletId: d.transferSuggestion.suggestedFromWalletId,
                    toWalletId: d.transferSuggestion.suggestedToWalletId,
                  }
                : null,
              lowConfidence: d.lowConfidence || d.usedFallback,
            });
            if (!r.ok) return r;
          }
          return { ok: true, value: undefined };
        },
        async snapshots(ids) {
          const found = await Promise.all(ids.map((id) => s.drafts.get(id)));
          return found.flatMap((r) => {
            if (!r.ok) return [];
            const { id, status, kind, amount, occurredOn, walletId, categoryId, note } = r.value;
            const shown = status === 'pending' ? 'pending' : status === 'confirmed' ? 'saved' : 'discarded';
            return [{ draftId: id, status: shown, kind, amount, occurredOn, walletId, categoryId, note }];
          });
        },
        discard: (id) => s.drafts.reject(id),
      },
      async loadContext() {
        const [wallets, defaultWalletId, expCats, incCats] = await Promise.all([
          s.wallets.listActiveWallets(),
          s.wallets.getDefaultWalletId(),
          s.categories.list('expense'),
          s.categories.list('income'),
        ]);
        return {
          wallets,
          defaultWalletId,
          categories: [...expCats, ...incCats],
        };
      },
      async loadExistingCandidates(anchor) {
        const from = addDays(anchor, -7);
        const to = addDays(anchor, 1);
        const page = await s.transactions.list({ from, to }, null, 100);
        if (!page.ok) return [];
        return page.value.items
          .filter((item) => item.transaction.kind === 'expense' || item.transaction.kind === 'income')
          .map((item) => ({
            id: item.transaction.id,
            kind: item.transaction.kind as 'expense' | 'income',
            amount: item.transaction.amount,
            occurredOn: item.transaction.occurredOn,
            note: item.transaction.note,
          }));
      },
      async loadCategoryStats(categoryIds) {
        const entries = await Promise.all(
          categoryIds.map(async (id) => [id, await s.transactionsApi.getCategoryStats(id)] as const),
        );
        return Object.fromEntries(entries);
      },
      today: () => s.clock.today(),
      newId: () => s.ids.next(),
    }),
    [s],
  );
}

import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useBudgetUi } from '@/config/ServicesContext';
import { BudgetListScreen } from '@/modules/budgets/ui';

/** SCR-40. */
export default function BudgetsTab() {
  const { budgetId } = useLocalSearchParams<{ budgetId?: string }>();
  return <BudgetListScreen ui={useBudgetUi()} highlightBudgetId={budgetId ? String(budgetId) : undefined} />;
}

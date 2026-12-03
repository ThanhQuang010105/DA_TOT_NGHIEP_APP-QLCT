import React from 'react';
import { useBudgetUi } from '@/config/ServicesContext';
import { BudgetListScreen } from '@/modules/budgets/ui';

/** SCR-40. */
export default function BudgetsTab() {
  return <BudgetListScreen ui={useBudgetUi()} />;
}

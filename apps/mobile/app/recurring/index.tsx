import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useRecurringUi } from '@/config/ServicesContext';
import { t } from '@/core/i18n/vi';
import { RecurringListScreen } from '@/modules/recurring/ui';

/** SCR-60 (kèm SCR-62 là bảng "Đến hạn"). */
export default function RecurringRoute() {
  const { ruleId } = useLocalSearchParams<{ ruleId?: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: t('recurring.list.title') }} />
      <RecurringListScreen ui={useRecurringUi()} focusRuleId={ruleId ? String(ruleId) : undefined} />
    </>
  );
}

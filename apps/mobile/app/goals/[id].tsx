import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useGoalUi } from '@/config/ServicesContext';
import { t } from '@/core/i18n/vi';
import { GoalDetailScreen } from '@/modules/goals/ui';

/** SCR-72 (kèm SCR-73 nạp/rút là bảng trượt). */
export default function GoalDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: t('goal.route.detailTitle') }} />
      <GoalDetailScreen ui={useGoalUi()} id={String(id)} />
    </>
  );
}

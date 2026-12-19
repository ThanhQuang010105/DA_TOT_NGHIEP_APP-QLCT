import { Stack } from 'expo-router';
import React from 'react';
import { useGoalUi } from '@/config/ServicesContext';
import { t } from '@/core/i18n/vi';
import { GoalListScreen } from '@/modules/goals/ui';

/** SCR-70. */
export default function GoalsRoute() {
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: t('goal.route.listTitle') }} />
      <GoalListScreen ui={useGoalUi()} />
    </>
  );
}

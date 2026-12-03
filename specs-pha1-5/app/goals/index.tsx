import { Stack } from 'expo-router';
import React from 'react';
import { useGoalUi } from '@/config/ServicesContext';
import { GoalListScreen } from '@/modules/goals/ui';

/** SCR-70. */
export default function GoalsRoute() {
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Mục tiêu tiết kiệm' }} />
      <GoalListScreen ui={useGoalUi()} />
    </>
  );
}

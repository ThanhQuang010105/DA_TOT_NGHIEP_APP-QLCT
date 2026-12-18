import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useGoalUi } from '@/config/ServicesContext';
import { GoalFormScreen } from '@/modules/goals/ui';

/** SCR-71 (modal): thêm hoặc sửa mục tiêu (`?id=`). */
export default function GoalEditRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, presentation: 'modal', title: id ? 'Sửa mục tiêu' : 'Thêm mục tiêu' }} />
      <GoalFormScreen ui={useGoalUi()} id={id ? String(id) : undefined} />
    </>
  );
}

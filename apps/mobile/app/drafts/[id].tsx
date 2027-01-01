import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { useDraftsUi } from '@/config/ServicesContext';
import { t } from '@/core/i18n/vi';
import { DraftDetailScreen } from '@/modules/drafts/ui';

export default function DraftDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const ui = useDraftsUi();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: t('draft.detail.title') }} />
      <DraftDetailScreen ui={ui} id={String(id)} onBack={() => router.back()} />
    </>
  );
}

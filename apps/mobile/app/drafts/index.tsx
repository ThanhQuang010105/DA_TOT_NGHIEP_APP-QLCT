import { Stack, useRouter } from 'expo-router';
import React from 'react';
import { useDraftsUi } from '@/config/ServicesContext';
import { t } from '@/core/i18n/vi';
import { DraftListScreen } from '@/modules/drafts/ui';

export default function DraftsRoute() {
  const router = useRouter();
  const ui = useDraftsUi();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: t('draft.list.title') }} />
      <DraftListScreen ui={ui} onOpen={(id) => router.push({ pathname: '/drafts/[id]', params: { id } } as never)} />
    </>
  );
}

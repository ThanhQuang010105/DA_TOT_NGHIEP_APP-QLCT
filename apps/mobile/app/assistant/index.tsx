import { Stack } from 'expo-router';
import React from 'react';
import { useTextAssistantUi } from '@/config/ServicesContext';
import { t } from '@/core/i18n/vi';
import { AiAssistantScreen } from '@/modules/capture/ui';

export default function AiAssistantRoute() {
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: t('capture.text.title') }} />
      <AiAssistantScreen ui={useTextAssistantUi()} />
    </>
  );
}

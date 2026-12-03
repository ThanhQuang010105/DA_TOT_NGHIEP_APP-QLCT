import { Stack, useRouter } from 'expo-router';
import React from 'react';
import { useServices } from '@/config/ServicesContext';
import { OnboardingScreen } from '@/modules/wallets/ui';
import { notifyDataChanged } from '@/shared/dataEvents';

/** SCR-01. */
export default function OnboardingRoute() {
  const s = useServices();
  const router = useRouter();
  return (
    <>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />
      <OnboardingScreen
        onSubmit={async (v) => {
          const r = await s.onboarding.complete({ id: s.ids.next(), ...v });
          if (r.ok) {
            const session = await s.auth.getSession();
            if (session) {
              await s.auth.claimLocalDataForUser(session.userId);
              void s.sync.syncNow();
            }
            notifyDataChanged();
            router.replace('/(tabs)');
          }
          return r;
        }}
      />
    </>
  );
}

import * as Linking from 'expo-linking';
import { Stack, useRouter, useSegments } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { t } from '@/core/i18n/vi';
import { bootstrapApp } from '@/config/bootstrap';
import { createCatchUp } from '@/config/catchUp';
import type { AppServices } from '@/config/composition';
import { ServicesProvider } from '@/config/ServicesContext';
import {
  listenForForegroundBudgetAlerts,
  listenForNotificationTaps,
  setupNotifications,
  type ForegroundBudgetNotice,
} from '@/config/platform';
import { notifyDataChanged, subscribeDataChanged } from '@/shared/dataEvents';
import { ConfirmDialog, SnackbarProvider, StartupErrorScreen, useSnackbar } from '@/shared/ui';
import { colors } from '@/shared/theme';

type Boot = { status: 'loading' } | { status: 'error'; code: string } | { status: 'ready'; services: AppServices };

/** Đặt EXPO_PUBLIC_SIMULATE_STARTUP_ERROR=1 khi chạy để giả lập lỗi migration và xem SCR-05 (AC-NAV-06). */
const SIMULATE_ERROR = process.env.EXPO_PUBLIC_SIMULATE_STARTUP_ERROR === '1';

function errorCode(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  return msg.slice(0, 160);
}

export default function RootLayout() {
  const [boot, setBoot] = useState<Boot>({ status: 'loading' });
  const started = useRef(false); // REQ-NAV-11: render lại không mở DB hai lần
  const running = useRef(false);

  const start = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    setBoot({ status: 'loading' });
    try {
      if (SIMULATE_ERROR) throw new Error('MIGRATION_FAILED_SIMULATED: giả lập lỗi migration');
      const services = await bootstrapApp();
      setBoot({ status: 'ready', services });
    } catch (e) {
      setBoot({ status: 'error', code: errorCode(e) });
    } finally {
      running.current = false;
    }
  }, []);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void start();
  }, [start]);

  if (boot.status === 'loading') {
    return (
      <View style={styles.splash} testID="splash-root">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.splashText}>{t('startup.loading')}</Text>
      </View>
    );
  }
  if (boot.status === 'error') {
    return <StartupErrorScreen errorCode={boot.code} onRetry={() => void start()} />;
  }
  return (
    <SafeAreaProvider>
      <ServicesProvider services={boot.services}>
        <SnackbarProvider>
          <StartupGate services={boot.services} />
          <Stack
            screenOptions={{
              headerShown: false,
              headerStyle: { backgroundColor: colors.background },
              headerShadowVisible: false,
              headerTintColor: colors.onSurface,
              headerTitleStyle: { fontSize: 18, fontWeight: '600', color: colors.onSurface },
              contentStyle: { backgroundColor: colors.background },
            }}
          />
          <ForegroundBudgetAlertHost />
        </SnackbarProvider>
      </ServicesProvider>
    </SafeAreaProvider>
  );
}

const SAFETY_SYNC_INTERVAL_MS = 60_000;

/**
 * Các bước còn lại của khởi động (10 §3 bước 4–6): chuyển SCR-01 nếu chưa onboarding, chạy bù định kỳ
 * KHÔNG chặn giao diện (và khi về foreground), đăng ký chạm thông báo, lắng nghe OAuth deep link,
 * Realtime `postgres_changes`, khôi phục mạng và đồng bộ nền tức thời. Không vẽ gì.
 */
function StartupGate({ services }: { services: AppServices }) {
  const router = useRouter();
  const segments = useSegments();
  const segmentsRef = useRef(segments);
  segmentsRef.current = segments;
  const snackbar = useSnackbar();
  const onboarded = useRef(false);
  const activeUserIdRef = useRef<string | null>(null);
  const appActiveRef = useRef(AppState.currentState === 'active');
  const pullingNotifyRef = useRef(false);
  const handledUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let alive = true;
    let safetyTimer: ReturnType<typeof setInterval> | null = null;
    void setupNotifications(); // kênh Android (REQ-NTF-35)

    const resetNavigationToAuth = () => {
      if (router.canDismiss()) router.dismissAll();
      router.replace('/auth');
    };

    const notifyFromPull = () => {
      pullingNotifyRef.current = true;
      try {
        notifyDataChanged();
      } finally {
        pullingNotifyRef.current = false;
      }
    };

    const runSync = async () => {
      try {
        const res = await services.sync.syncNow();
        if (!alive) return;
        void services.receiptStorage.uploadPending();
        if (res.ok && res.pulled > 0) {
          notifyFromPull();
        }
      } catch (e) {
        console.warn('Đồng bộ nền lỗi, bỏ qua:', e);
      }
    };

    const stopSafetyTimer = () => {
      if (safetyTimer !== null) {
        clearInterval(safetyTimer);
        safetyTimer = null;
      }
    };

    const reconcileLiveSync = (userId: string | null, isOnboarded: boolean) => {
      if (!alive) return;
      if (userId && isOnboarded) {
        services.realtime.start(userId, () => {
          if (alive) void runSync();
        });
        services.network.setEnabled(true);
        if (appActiveRef.current && safetyTimer === null) {
          safetyTimer = setInterval(() => {
            if (!alive || !appActiveRef.current || !activeUserIdRef.current || !onboarded.current) return;
            void runSync();
          }, SAFETY_SYNC_INTERVAL_MS);
        } else if (!appActiveRef.current) {
          stopSafetyTimer();
        }
      } else {
        services.realtime.stop();
        services.network.setEnabled(false);
        stopSafetyTimer();
      }
    };

    services.network.start(() => {
      if (alive && activeUserIdRef.current && onboarded.current) {
        void runSync();
      }
    });
    services.network.setAppActive(appActiveRef.current);

    const unsubSync = services.sync.subscribe((st) => {
      services.network.notifySyncState(st.state);
      services.connectivity.reportSyncState(st.state);
    });

    const ensureOnboardedSettings = async () => {
      await services.settings.set('onboarded', '1');
      const currentDefault = await services.settings.get('default_wallet_id');
      if (!currentDefault) {
        const fallbackId = await services.wallets.getDefaultWalletId();
        if (fallbackId) await services.settings.set('default_wallet_id', fallbackId);
      }
    };

    const ensureOnboarded = async (): Promise<boolean> => {
      if (onboarded.current) return true;
      const ok = await services.onboarding.isOnboarded();
      if (alive) onboarded.current = ok;
      return ok;
    };

    const handleDeepLink = async (url: string | null) => {
      if (!url || !alive) return;
      if (!url.includes('auth/callback')) return;
      if (handledUrlsRef.current.has(url)) return;
      handledUrlsRef.current.add(url);

      const res = await services.auth.handleOAuthCallback(url);
      if (!alive) return;
      if (!res.ok) {
        snackbar.show({ message: res.error.message });
        return;
      }
      activeUserIdRef.current = res.value.userId;
      const purged = await services.auth.ensureLocalAccountIsolation(res.value.userId);
      if (!alive) return;
      if (purged) {
        onboarded.current = false;
        notifyFromPull();
      }
      snackbar.show({ message: 'Đăng nhập Google thành công.' });
      await runSync();
      notifyFromPull();

      const wallets = await services.wallets.listActiveWallets();
      if (!alive) return;
      if (wallets.length > 0) {
        await ensureOnboardedSettings();
        onboarded.current = true;
        reconcileLiveSync(res.value.userId, true);
        if (router.canDismiss()) router.dismissAll();
        router.replace('/(tabs)');
      } else {
        onboarded.current = false;
        reconcileLiveSync(res.value.userId, false);
        if (router.canDismiss()) router.dismissAll();
        router.replace('/onboarding');
      }
    };

    const catchUp = createCatchUp({
      run: async () => {
        await services.runStartupTasks();
        notifyDataChanged(); // làm mới màn hình khi chạy bù ghi thêm giao dịch
      },
      today: () => services.clock.today(),
      getLastRunOn: () => services.settings.get('last_recurring_run_on'),
      nowMs: () => Date.now(),
    });

    const unsubAuth = services.auth.onAuthStateChange((nextSession) => {
      if (!nextSession) {
        activeUserIdRef.current = null;
        onboarded.current = false;
        reconcileLiveSync(null, false);
        if (segmentsRef.current[0] !== 'auth') {
          resetNavigationToAuth();
        }
        return;
      }
      const nextUserId = nextSession.userId;
      activeUserIdRef.current = nextUserId;
      void (async () => {
        const purged = await services.auth.ensureLocalAccountIsolation(nextUserId);
        if (!alive || activeUserIdRef.current !== nextUserId) return;
        if (purged) {
          onboarded.current = false;
          notifyFromPull();
        }
        const ok = await ensureOnboarded();
        if (!alive || activeUserIdRef.current !== nextUserId) return;
        reconcileLiveSync(nextUserId, ok);
      })().catch((e) => console.warn('Auth state isolation lỗi:', e));
    });

    (async () => {
      const session = await services.auth.getSession();
      if (!alive) return;
      activeUserIdRef.current = session?.userId ?? null;
      if (!session) {
        onboarded.current = false;
        reconcileLiveSync(null, false);
        resetNavigationToAuth();
        return;
      }

      const purged = await services.auth.ensureLocalAccountIsolation(session.userId);
      if (!alive) return;
      if (purged) {
        onboarded.current = false;
        notifyFromPull();
      }

      const ok = await services.onboarding.isOnboarded();
      if (!alive) return;
      if (ok) {
        onboarded.current = true;
        reconcileLiveSync(session.userId, true);
        void catchUp.runNow(); // bước 5: không chặn việc hiện giao diện
        void runSync(); // đồng bộ nền không chặn giao diện
        return;
      }

      const wallets = await services.wallets.listActiveWallets();
      if (!alive) return;
      if (wallets.length > 0) {
        await ensureOnboardedSettings();
        onboarded.current = true;
        reconcileLiveSync(session.userId, true);
        void catchUp.runNow();
        void runSync();
        return;
      }

      onboarded.current = false;
      reconcileLiveSync(session.userId, false);
      router.replace('/onboarding');
    })().catch((e) => console.warn('StartupGate lỗi:', e));

    void Linking.getInitialURL()
      .then((url) => handleDeepLink(url))
      .catch((e) => console.warn('getInitialURL lỗi:', e));

    const linkSub = Linking.addEventListener('url', (event) => {
      void handleDeepLink(event.url);
    });

    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') {
        appActiveRef.current = true;
        services.network.setAppActive(true);
        void (async () => {
          const session = await services.auth.getSession();
          if (!alive) return;
          activeUserIdRef.current = session?.userId ?? null;
          if (!session) {
            onboarded.current = false;
            reconcileLiveSync(null, false);
            if (segmentsRef.current[0] !== 'auth') {
              resetNavigationToAuth();
            }
            return;
          }
          const purged = await services.auth.ensureLocalAccountIsolation(session.userId);
          if (!alive) return;
          if (purged) {
            onboarded.current = false;
            notifyFromPull();
          }
          const ok = await ensureOnboarded();
          if (!alive) return;
          reconcileLiveSync(session.userId, ok);
          if (!ok) return;
          void catchUp.onForeground();
          void runSync();
        })();
      } else if (st === 'background' || st === 'inactive') {
        appActiveRef.current = false;
        services.network.setAppActive(false);
        stopSafetyTimer();
        if (activeUserIdRef.current && onboarded.current) {
          void runSync();
        }
      }
    });

    // Đẩy ngay lập tức (0ms) mọi thay đổi cục bộ khi đã đăng nhập; bỏ qua thông báo do sync-pull phát ra.
    const unsubData = subscribeDataChanged(() => {
      if (pullingNotifyRef.current) return;
      if (activeUserIdRef.current) {
        if (!onboarded.current) {
          void ensureOnboarded().then((ok) => {
            if (!alive || !activeUserIdRef.current) return;
            reconcileLiveSync(activeUserIdRef.current, ok);
            void runSync();
          });
        } else {
          void runSync();
        }
        return;
      }
      void (async () => {
        const session = await services.auth.getSession();
        if (!session || !alive) return;
        activeUserIdRef.current = session.userId;
        const ok = await ensureOnboarded();
        if (!alive) return;
        reconcileLiveSync(session.userId, ok);
        void runSync();
      })();
    });

    // Chạm thông báo: bỏ qua nếu chưa đăng nhập hoặc chưa onboarding; đích không còn thì mở danh sách tương ứng (10 §4)
    const unlisten = listenForNotificationTaps((target) => {
      void (async () => {
        const session = await services.auth.getSession();
        if (!session) return;
        const ok = await services.onboarding.isOnboarded();
        if (!ok) return;
        if (target.type === 'budget') {
          router.push({
            pathname: '/(tabs)/budgets',
            params: { budgetId: target.budgetId, highlightKey: String(Date.now()) },
          });
        } else {
          router.push({ pathname: '/recurring', params: { ruleId: target.ruleId } } as never);
        }
      })();
    });

    return () => {
      alive = false;
      stopSafetyTimer();
      services.realtime.stop();
      services.network.stop();
      unsubSync();
      unsubAuth();
      unsubData();
      linkSub.remove();
      sub.remove();
      unlisten();
    };
  }, [services, router, snackbar]);

  return null;
}

/**
 * Hiển thị modal cảnh báo ngân sách khi app đang mở (foreground).
 * Đặt sau `<Stack />` và trễ nhẹ 350ms để không xung đột khi modal thêm giao dịch đang đóng (`router.back()`).
 */
function ForegroundBudgetAlertHost() {
  const router = useRouter();
  const [queue, setQueue] = useState<ForegroundBudgetNotice[]>([]);

  useEffect(() => {
    let alive = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const unlisten = listenForForegroundBudgetAlerts((notice) => {
      const timer = setTimeout(() => {
        if (!alive) return;
        setQueue((prev) => [...prev, notice]);
      }, 350);
      timers.push(timer);
    });
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      unlisten();
    };
  }, []);

  const activeAlert = queue[0] ?? null;
  const dismissAlert = () => setQueue((prev) => prev.slice(1));
  const openAlertBudget = () => {
    const current = activeAlert;
    dismissAlert();
    if (!current) return;
    router.push({
      pathname: '/(tabs)/budgets',
      params: { budgetId: current.budgetId, highlightKey: String(Date.now()) },
    });
  };

  return (
    <ConfirmDialog
      visible={activeAlert !== null}
      title={activeAlert?.title ?? ''}
      body={activeAlert?.body ?? ''}
      confirmLabel={t('budget.alertModal.viewAction')}
      cancelLabel={t('common.close')}
      destructive={activeAlert?.level === 'over'}
      onCancel={dismissAlert}
      onConfirm={openAlertBudget}
    />
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background, gap: 12 },
  splashText: { color: colors.muted, fontSize: 14 },
});

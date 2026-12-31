/**
 * Khởi động app thật: mở SQLite (chạy migration), lấy đồng hồ và bộ sinh UUID thật, ghép dịch vụ và thông báo.
 * Lỗi mở DB/migration được ném lên để `app/_layout.tsx` hiển thị SCR-05 (REQ-NAV-40).
 * Không test được bằng Node (dùng expo-sqlite, expo-crypto, expo-notifications); phần ghép đã test ở `composition.test.ts`.
 */
import { createAuthService } from '@/infra/auth';
import { createClock } from '@/infra/clock';
import { createConnectivityProbe } from '@/infra/connectivity';
import { openDatabase } from '@/infra/db';
import { adaptExpoDb } from '@/infra/expoSql';
import { createMlKitTextRecognizer } from '@/infra/mlkitOcr';
import { createNetworkMonitor } from '@/infra/networkMonitor';
import { createBudgetNotifier, createReminderScheduler } from '@/infra/notifications';
import { createRealtimeSync } from '@/infra/realtimeSync';
import {
  createGeminiReceiptOcrEngine,
  DEFAULT_GEMINI_HYBRID_TIMEOUT_MS,
  DEFAULT_GEMINI_TIMEOUT_MS,
} from '@/infra/receiptOcr';
import { createReceiptStorageService } from '@/infra/receiptStorage';
import { createSettingsStore } from '@/infra/settings';
import { getSupabaseClient, getSupabaseConfig } from '@/infra/supabase';
import { createSyncService } from '@/infra/sync';
import { createSupabaseTextTransactionParser } from '@/infra/textTransactionParser';
import { uuidGenerator } from '@/infra/uuid';
import { composeApp, type AppServices } from './composition';

export async function bootstrapApp(): Promise<AppServices> {
  const raw = await openDatabase();
  const db = adaptExpoDb(raw);
  const clock = createClock(() => Date.now());
  const settings = createSettingsStore(db, clock);
  const supabase = getSupabaseClient(db, { clock });
  const auth = createAuthService({ supabase, db, clock });
  const sync = createSyncService({
    db,
    supabase,
    getSession: () => auth.getSession(),
    clock,
  });
  const realtime = createRealtimeSync({ supabase });
  const network = createNetworkMonitor();
  const supabaseCfg = getSupabaseConfig();
  const connectivity = createConnectivityProbe({
    healthUrl: `${supabaseCfg.url.replace(/\/+$/, '')}/auth/v1/health`,
    anonKey: supabaseCfg.anonKey,
  });
  const receiptStorage = createReceiptStorageService({
    db,
    supabase,
    getSession: () => auth.getSession(),
    clock,
  });
  const offlineRecognizer = createMlKitTextRecognizer();
  const receiptOcr = createGeminiReceiptOcrEngine({
    timeoutMs: offlineRecognizer.isAvailable() ? DEFAULT_GEMINI_HYBRID_TIMEOUT_MS : DEFAULT_GEMINI_TIMEOUT_MS,
    getAccessToken: async () => (await auth.getSession())?.accessToken ?? null,
  });
  const textParser = createSupabaseTextTransactionParser({
    getAccessToken: async () => (await auth.getSession())?.accessToken ?? null,
    onNetworkStatus: (online) => connectivity.reportOnline(online),
  });
  return composeApp({
    db,
    clock,
    ids: uuidGenerator,
    budgetNotifier: createBudgetNotifier(settings),
    reminderScheduler: createReminderScheduler(),
    receiptOcr,
    offlineRecognizer,
    textParser,
    receiptStorage,
    auth,
    sync,
    realtime,
    network,
    connectivity,
  });
}

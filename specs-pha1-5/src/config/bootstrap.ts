/**
 * Khởi động app thật: mở SQLite (chạy migration), lấy đồng hồ và bộ sinh UUID thật, ghép dịch vụ và thông báo.
 * Lỗi mở DB/migration được ném lên để `app/_layout.tsx` hiển thị SCR-05 (REQ-NAV-40).
 * Không test được bằng Node (dùng expo-sqlite, expo-crypto, expo-notifications); phần ghép đã test ở `composition.test.ts`.
 */
import { createAuthService } from '@/infra/auth';
import { createClock } from '@/infra/clock';
import { openDatabase } from '@/infra/db';
import { adaptExpoDb } from '@/infra/expoSql';
import { createNetworkMonitor } from '@/infra/networkMonitor';
import { createBudgetNotifier, createReminderScheduler } from '@/infra/notifications';
import { createRealtimeSync } from '@/infra/realtimeSync';
import { createSettingsStore } from '@/infra/settings';
import { getSupabaseClient } from '@/infra/supabase';
import { createSyncService } from '@/infra/sync';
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
  return composeApp({
    db,
    clock,
    ids: uuidGenerator,
    budgetNotifier: createBudgetNotifier(settings),
    reminderScheduler: createReminderScheduler(),
    auth,
    sync,
    realtime,
    network,
  });
}

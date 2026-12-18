/**
 * Script CLI dành cho nhà phát triển để nạp bộ dữ liệu mẫu (`docs/specs/seed/seed-demo.sql`)
 * lên MỘT tài khoản demo riêng trên Supabase Cloud. Tuyệt đối không import từ UI/app.
 *
 * Cách dùng (PowerShell):
 *   $env:DEMO_EMAIL="demo@example.com"; $env:DEMO_PASSWORD="..."; npx tsx scripts/seed-cloud-demo.ts
 * Thêm `$env:DEMO_SIGNUP="1"` nếu muốn tự đăng ký khi tài khoản demo chưa tồn tại.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createAuthService } from '@/infra/auth';
import { systemClock } from '@/infra/clock';
import { runMigrations } from '@/infra/migrate';
import { MIGRATIONS } from '@/infra/migrations';
import type { SqlDb } from '@/infra/sqlDb';
import { createSupabaseClient, getSupabaseConfig } from '@/infra/supabase';
import { createSyncService } from '@/infra/sync';

type Param = null | number | bigint | string;

async function openMigratedMemoryDb(): Promise<SqlDb> {
  const raw = new DatabaseSync(':memory:');
  raw.exec('PRAGMA foreign_keys = ON;');
  const db: SqlDb = {
    async execAsync(sql: string) {
      raw.exec(sql);
    },
    async getFirstAsync<T>(sql: string, params: unknown[] = []) {
      return (raw.prepare(sql).get(...(params as Param[])) as T | undefined) ?? null;
    },
    async getAllAsync<T>(sql: string, params: unknown[] = []) {
      return raw.prepare(sql).all(...(params as Param[])) as T[];
    },
    async runAsync(sql: string, params: unknown[] = []) {
      const r = raw.prepare(sql).run(...(params as Param[]));
      return { changes: Number(r.changes) };
    },
    async withTransactionAsync(task: () => Promise<void>) {
      raw.exec('BEGIN');
      try {
        await task();
        raw.exec('COMMIT');
      } catch (e) {
        raw.exec('ROLLBACK');
        throw e;
      }
    },
  };
  await runMigrations(db, MIGRATIONS);
  return db;
}

function printUsageAndExit(): never {
  console.error(
    [
      'Thiếu biến môi trường DEMO_EMAIL hoặc DEMO_PASSWORD.',
      'Hãy truyền thông tin tài khoản demo riêng (không ghi cứng mật khẩu trong mã nguồn):',
      '  PowerShell: $env:DEMO_EMAIL="demo@example.com"; $env:DEMO_PASSWORD="MatKhauDemo"; npx tsx scripts/seed-cloud-demo.ts',
      '  Bash:       DEMO_EMAIL="demo@example.com" DEMO_PASSWORD="MatKhauDemo" npx tsx scripts/seed-cloud-demo.ts',
      '  Tùy chọn:   DEMO_SIGNUP=1 để tự động đăng ký nếu tài khoản demo chưa tồn tại.',
    ].join('\n'),
  );
  process.exit(1);
}

async function main(): Promise<void> {
  const email = process.env.DEMO_EMAIL?.trim() ?? '';
  const password = process.env.DEMO_PASSWORD ?? '';
  if (!email || !password) {
    printUsageAndExit();
  }

  const allowSignUp = ['1', 'true', 'yes'].includes(
    (process.env.DEMO_SIGNUP ?? '').trim().toLowerCase(),
  );

  const seedPath = join(__dirname, '../../../docs/specs/seed/seed-demo.sql');
  const seedSql = readFileSync(seedPath, 'utf8').replace(/\r\n/g, '\n');

  const db = await openMigratedMemoryDb();
  await db.execAsync(seedSql);

  const config = getSupabaseConfig();
  console.log(`[seed-cloud-demo] Đích Supabase: ${config.url}`);

  const supabase = createSupabaseClient(db, { autoRefreshToken: false, clock: systemClock });
  const auth = createAuthService({ supabase, db, clock: systemClock });
  const sync = createSyncService({
    db,
    supabase,
    getSession: () => auth.getSession(),
    clock: systemClock,
  });

  let authRes = await auth.signInWithEmail(email, password);
  if (!authRes.ok && allowSignUp && authRes.error.code === 'AUTH_INVALID_CREDENTIALS') {
    console.log('[seed-cloud-demo] Tài khoản chưa tồn tại, đang đăng ký với DEMO_SIGNUP=1...');
    authRes = await auth.signUpWithEmail(email, password);
  }
  if (!authRes.ok) {
    console.error(`[seed-cloud-demo] Đăng nhập thất bại [${authRes.error.code}]: ${authRes.error.message}`);
    process.exit(1);
  }

  const session = authRes.value;
  const extraClaimed = await auth.claimLocalDataForUser(session.userId);
  console.log(`[seed-cloud-demo] Đã xác thực userId=${session.userId} (extraClaimed=${extraClaimed})`);

  const syncRes = await sync.syncNow();
  if (!syncRes.ok) {
    console.error(
      `[seed-cloud-demo] Đồng bộ thất bại: reason=${syncRes.reason}${syncRes.error ? ` (${syncRes.error})` : ''}`,
    );
    process.exit(1);
  }

  console.log(
    `[seed-cloud-demo] Thành công! pushed=${syncRes.pushed}, pulled=${syncRes.pulled}, syncedAt=${syncRes.syncedAt}`,
  );
  await auth.signOut();
}

main().catch((err) => {
  console.error('[seed-cloud-demo] Lỗi không mong đợi:', err);
  process.exit(1);
});

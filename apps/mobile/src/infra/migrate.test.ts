import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openMemoryDb, openMigratedMemoryDb } from '@/test-support/sqlite';
import { MigrationError, getUserVersion, runMigrations, type Migration } from './migrate';
import { MIGRATIONS } from './migrations';

const TABLES = [
  'budget_alerts', 'budgets', 'categories', 'drafts', 'goal_contributions', 'goals', 'receipt_images',
  'recurring_rules', 'settings', 'sync_state', 'sync_tombstones', 'tags', 'transaction_tags',
  'transactions', 'wallets',
];

const SYNCED_TABLES = [
  'wallets', 'categories', 'recurring_rules', 'transactions', 'tags',
  'transaction_tags', 'budgets', 'budget_alerts', 'goals', 'goal_contributions', 'drafts',
];

test('INFRA-MIG-01: danh sách MIGRATIONS đánh số liên tiếp từ 1 và mỗi bản ghi có tên, SQL hợp lệ', () => {
  assert.ok(MIGRATIONS.length >= 2);
  MIGRATIONS.forEach((m, idx) => {
    const expectedVersion = idx + 1;
    assert.equal(m.version, expectedVersion, `version tại vị trí ${idx}`);
    assert.ok(m.name.trim().length > 0, `tên migration v${expectedVersion}`);
    assert.ok(m.sql.trim().length > 0, `SQL migration v${expectedVersion}`);
    assert.match(m.sql, new RegExp(`PRAGMA\\s+user_version\\s*=\\s*${expectedVersion}\\b`, 'i'));
  });
});

test('INFRA-MIG-02: mở DB lần đầu tạo đủ bảng, 16 hạng mục mặc định, user_version = 5', async () => {
  const db = await openMigratedMemoryDb();
  const names = (
    await db.getAllAsync<{ name: string }>("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
  ).map((r) => r.name);
  for (const t of TABLES) assert.ok(names.includes(t), `thiếu bảng ${t}`);
  assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM categories'))!.n, 16);
  assert.equal(await getUserVersion(db), 5);
  const fk = await db.getFirstAsync<{ foreign_keys: number }>('PRAGMA foreign_keys');
  assert.equal(fk!.foreign_keys, 1);
});

test('TC-SQL-07: chạy migration hai lần liên tiếp, lần hai không lỗi và không đổi dữ liệu', async () => {
  const db = await openMigratedMemoryDb();
  await db.runAsync("UPDATE categories SET name = 'Ăn ngoài', name_key = 'ăn ngoài' WHERE id = 'cat_food'");
  const snap = async () =>
    JSON.stringify([
      await db.getAllAsync('SELECT * FROM categories ORDER BY id'),
      await db.getAllAsync("SELECT type, name FROM sqlite_master ORDER BY type, name"),
    ]);
  const before = await snap();
  assert.equal(await runMigrations(db, MIGRATIONS), 0);
  assert.equal(await snap(), before);
  assert.equal(await getUserVersion(db), 5);
});

test('INFRA-MIG-03: migration lỗi quay lui toàn bộ và ném MigrationError', async () => {
  const db = openMemoryDb();
  const bad: Migration[] = [
    { version: 1, name: 'bad', sql: 'CREATE TABLE a (x INTEGER); INSERT INTO khong_ton_tai VALUES (1); PRAGMA user_version = 1;' },
  ];
  await assert.rejects(runMigrations(db, bad), (e: unknown) => e instanceof MigrationError && e.version === 1);
  const t = await db.getFirstAsync("SELECT name FROM sqlite_master WHERE name = 'a'");
  assert.equal(t, null, 'bảng a phải bị quay lui');
  assert.equal(await getUserVersion(db), 0);
});

test('INFRA-MIG-04: migration không đặt user_version bị coi là lỗi và quay lui', async () => {
  const db = openMemoryDb();
  await assert.rejects(runMigrations(db, [{ version: 1, name: 'x', sql: 'CREATE TABLE b (x INTEGER);' }]), MigrationError);
  assert.equal(await db.getFirstAsync("SELECT name FROM sqlite_master WHERE name = 'b'"), null);
});

test('INFRA-MIG-05: chạy tiếp từ user_version cũ, bỏ qua migration đã chạy; số thứ tự phải liên tiếp', async () => {
  const db = openMemoryDb();
  const m1: Migration = { version: 1, name: 'm1', sql: 'CREATE TABLE a (x INTEGER); PRAGMA user_version = 1;' };
  const m2: Migration = { version: 2, name: 'm2', sql: 'CREATE TABLE c (x INTEGER); PRAGMA user_version = 2;' };
  assert.equal(await runMigrations(db, [m1]), 1);
  assert.equal(await runMigrations(db, [m1, m2]), 1);
  assert.equal(await getUserVersion(db), 2);
  await assert.rejects(runMigrations(openMemoryDb(), [m2]), /MIGRATION_ORDER/);
});

test('INFRA-MIG-06: DB mới hơn app thì từ chối', async () => {
  const db = openMemoryDb();
  await db.execAsync('PRAGMA user_version = 6');
  await assert.rejects(runMigrations(db, MIGRATIONS), /DB_NEWER_THAN_APP/);
});

test('INFRA-MIG-07: 0002_auth_sync thêm cột đồng bộ và backfill updated_at khi nâng cấp từ v1', async () => {
  const db = openMemoryDb();
  await runMigrations(db, [MIGRATIONS[0]]);
  assert.equal(await getUserVersion(db), 1);

  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at) VALUES ('w1','Ví chính','ví chính','cash',1000,'#2E7D32',0,'2026-01-01T00:00:00.000Z','2026-01-01T00:00:00.000Z')",
  );
  await db.runAsync(
    "INSERT INTO transactions (id, kind, wallet_id, category_id, amount, occurred_on, created_at, updated_at) VALUES ('t1','expense','w1','cat_food',50000,'2026-01-02','2026-01-02T01:00:00.000Z','2026-01-02T02:00:00.000Z')",
  );
  await db.runAsync("INSERT INTO tags (id, name, name_key, created_at) VALUES ('tag1','Ăn trưa','ăn trưa','2026-01-03T00:00:00.000Z')");
  await db.runAsync("INSERT INTO transaction_tags (transaction_id, tag_id) VALUES ('t1','tag1')");
  await db.runAsync(
    "INSERT INTO budgets (id, category_id, period, limit_amount, created_at, updated_at) VALUES ('b1','cat_food','month',2000000,'2026-01-01T00:00:00.000Z','2026-01-01T00:00:00.000Z')",
  );
  await db.runAsync(
    "INSERT INTO budget_alerts (budget_id, period_start, level, notified_at) VALUES ('b1','2026-01-01','warn','2026-01-05T08:00:00.000Z')",
  );
  await db.runAsync(
    "INSERT INTO goals (id, name, target_amount, start_on, deadline_on, created_at, updated_at) VALUES ('g1','Mua xe',10000000,'2026-01-01','2026-12-31','2026-01-01T00:00:00.000Z','2026-01-01T00:00:00.000Z')",
  );
  await db.runAsync(
    "INSERT INTO goal_contributions (id, goal_id, kind, amount, contributed_on, created_at) VALUES ('gc1','g1','deposit',500000,'2026-01-06','2026-01-06T09:00:00.000Z')",
  );

  assert.equal(await runMigrations(db, MIGRATIONS.slice(0, 2)), 1);
  assert.equal(await getUserVersion(db), 2);

  // `drafts` ra đời ở migration 0005 nên chưa có khi mới nâng tới bản 2.
  for (const t of SYNCED_TABLES.filter((name) => name !== 'drafts')) {
    const cols = (await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${t})`)).map((c) => c.name);
    for (const col of ['user_id', 'synced_at', 'dirty', 'updated_at']) {
      assert.ok(cols.includes(col), `${t} thiếu cột ${col}`);
    }
  }
  for (const t of ['tags', 'transaction_tags', 'budgets', 'budget_alerts', 'goal_contributions']) {
    const cols = (await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${t})`)).map((c) => c.name);
    assert.ok(cols.includes('deleted_at'), `${t} thiếu cột deleted_at`);
  }

  assert.equal((await db.getFirstAsync<{ updated_at: string }>('SELECT updated_at FROM tags WHERE id = ?', ['tag1']))!.updated_at, '2026-01-03T00:00:00.000Z');
  assert.equal(
    (await db.getFirstAsync<{ updated_at: string }>('SELECT updated_at FROM transaction_tags WHERE transaction_id = ?', ['t1']))!.updated_at,
    '2026-01-02T02:00:00.000Z',
  );
  assert.equal(
    (await db.getFirstAsync<{ updated_at: string }>('SELECT updated_at FROM budget_alerts WHERE budget_id = ?', ['b1']))!.updated_at,
    '2026-01-05T08:00:00.000Z',
  );
  assert.equal(
    (await db.getFirstAsync<{ updated_at: string }>('SELECT updated_at FROM goal_contributions WHERE id = ?', ['gc1']))!.updated_at,
    '2026-01-06T09:00:00.000Z',
  );
});

test('INFRA-MIG-08: trigger dirty đánh dấu lại dirty=1 khi app sửa, không re-dirty khi sync cập nhật synced_at', async () => {
  const db = await openMigratedMemoryDb();
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, user_id, dirty, synced_at) VALUES ('w1','Ví chính','ví chính','cash',0,'#2E7D32',0,'2026-01-01T00:00:00.000Z','2026-01-01T00:00:00.000Z','u1',0,'2026-01-01T00:00:01.000Z')",
  );
  // Sync cập nhật synced_at kèm dirty=0 -> không bị re-dirty
  await db.runAsync("UPDATE wallets SET dirty = 0, synced_at = '2026-01-01T00:00:02.000Z', name = 'Ví sync' WHERE id = 'w1'");
  assert.equal((await db.getFirstAsync<{ dirty: number }>('SELECT dirty FROM wallets WHERE id = ?', ['w1']))!.dirty, 0);

  // App cập nhật dữ liệu -> trigger tự đặt dirty = 1
  await db.runAsync("UPDATE wallets SET name = 'Ví sửa', updated_at = '2026-01-01T00:00:03.000Z' WHERE id = 'w1'");
  assert.equal((await db.getFirstAsync<{ dirty: number }>('SELECT dirty FROM wallets WHERE id = ?', ['w1']))!.dirty, 1);
});

test('INFRA-MIG-09: trigger xóa cứng ghi sync_tombstones đúng định dạng row_id', async () => {
  const db = await openMigratedMemoryDb();
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at, user_id) VALUES ('w1','Ví chính','ví chính','cash',0,'#2E7D32',0,'2026-01-01T00:00:00.000Z','2026-01-01T00:00:00.000Z','u1')",
  );
  await db.runAsync(
    "INSERT INTO transactions (id, kind, wallet_id, category_id, amount, occurred_on, created_at, updated_at, user_id) VALUES ('t1','expense','w1','cat_food',10000,'2026-01-02','2026-01-02T00:00:00.000Z','2026-01-02T00:00:00.000Z','u1')",
  );
  await db.runAsync("INSERT INTO tags (id, name, name_key, created_at, user_id) VALUES ('tag1','Cafe','cafe','2026-01-02T00:00:00.000Z','u1')");
  await db.runAsync("INSERT INTO transaction_tags (transaction_id, tag_id, user_id) VALUES ('t1','tag1','u1')");
  await db.runAsync(
    "INSERT INTO budgets (id, category_id, period, limit_amount, created_at, updated_at, user_id) VALUES ('b1','cat_food','month',1000000,'2026-01-01T00:00:00.000Z','2026-01-01T00:00:00.000Z','u1')",
  );
  await db.runAsync(
    "INSERT INTO budget_alerts (budget_id, period_start, level, notified_at, user_id) VALUES ('b1','2026-01-01','warn','2026-01-03T00:00:00.000Z','u1')",
  );
  await db.runAsync(
    "INSERT INTO goals (id, name, target_amount, start_on, deadline_on, created_at, updated_at, user_id) VALUES ('g1','Quỹ','1000000','2026-01-01','2026-12-31','2026-01-01T00:00:00.000Z','2026-01-01T00:00:00.000Z','u1')",
  );
  await db.runAsync(
    "INSERT INTO goal_contributions (id, goal_id, kind, amount, contributed_on, created_at, user_id) VALUES ('gc1','g1','deposit',100000,'2026-01-04','2026-01-04T00:00:00.000Z','u1')",
  );

  await db.runAsync("DELETE FROM transaction_tags WHERE transaction_id = 't1' AND tag_id = 'tag1'");
  await db.runAsync("DELETE FROM tags WHERE id = 'tag1'");
  await db.runAsync("DELETE FROM budget_alerts WHERE budget_id = 'b1' AND period_start = '2026-01-01' AND level = 'warn'");
  await db.runAsync("DELETE FROM budgets WHERE id = 'b1'");
  await db.runAsync("DELETE FROM goal_contributions WHERE id = 'gc1'");

  const stones = (
    await db.getAllAsync<{ table_name: string; row_id: string; user_id: string | null }>(
      'SELECT table_name, row_id, user_id FROM sync_tombstones ORDER BY table_name',
    )
  ).map((r) => ({ ...r }));
  assert.deepEqual(stones, [
    { table_name: 'budget_alerts', row_id: 'b1:2026-01-01:warn', user_id: 'u1' },
    { table_name: 'budgets', row_id: 'b1', user_id: 'u1' },
    { table_name: 'goal_contributions', row_id: 'gc1', user_id: 'u1' },
    { table_name: 'tags', row_id: 'tag1', user_id: 'u1' },
    { table_name: 'transaction_tags', row_id: 't1:tag1', user_id: 'u1' },
  ]);
});

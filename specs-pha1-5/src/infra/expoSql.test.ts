import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adaptExpoDb, type ExpoLikeDb } from './expoSql';

function fake() {
  const calls: { method: string; sql: string; params?: unknown[] }[] = [];
  const db: ExpoLikeDb = {
    async getFirstAsync(sql, params) {
      calls.push({ method: 'first', sql, params });
      return { n: 1 } as never;
    },
    async getAllAsync(sql, params) {
      calls.push({ method: 'all', sql, params });
      return [] as never;
    },
    async runAsync(sql, params) {
      calls.push({ method: 'run', sql, params });
      return { changes: 3, lastInsertRowId: 9 } as { changes: number };
    },
    async execAsync(sql) {
      calls.push({ method: 'exec', sql });
    },
    async withTransactionAsync(task) {
      calls.push({ method: 'tx', sql: '' });
      await task();
    },
  };
  return { db, calls };
}

test('INFRA-EXPO-01: tham số bỏ trống được thay bằng mảng rỗng (expo-sqlite bắt buộc tham số)', async () => {
  const { db, calls } = fake();
  const sql = adaptExpoDb(db);
  await sql.getFirstAsync('SELECT 1');
  await sql.getAllAsync('SELECT 2');
  await sql.runAsync('UPDATE x SET a = 1');
  assert.deepEqual(calls.map((c) => c.params), [[], [], []]);
});

test('INFRA-EXPO-02: tham số được chuyển nguyên vẹn; runAsync chỉ trả { changes }', async () => {
  const { db, calls } = fake();
  const sql = adaptExpoDb(db);
  const r = await sql.runAsync('UPDATE x SET a = ?', [5]);
  assert.deepEqual(r, { changes: 3 });
  assert.deepEqual(calls[0].params, [5]);
});

test('INFRA-EXPO-03: execAsync và withTransactionAsync chuyển tiếp', async () => {
  const { db, calls } = fake();
  const sql = adaptExpoDb(db);
  await sql.execAsync('PRAGMA x');
  let ran = false;
  await sql.withTransactionAsync(async () => {
    ran = true;
  });
  assert.equal(ran, true);
  assert.deepEqual(calls.map((c) => c.method), ['exec', 'tx']);
});

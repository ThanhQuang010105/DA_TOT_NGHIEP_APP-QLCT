import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createClock } from './clock';
import { SETTING_DEFAULTS, SETTING_KEYS, createSettingsStore } from './settings';
import { openMigratedMemoryDb } from '@/test-support/sqlite';
import type { SettingKey } from '@/core/types';

const clock = createClock(() => Date.parse('2026-11-26T03:00:00.000Z'));

test('INFRA-SET-01: get khóa chưa có dòng trả null', async () => {
  const s = createSettingsStore(await openMigratedMemoryDb(), clock);
  assert.equal(await s.get('onboarded'), null);
});

test('INFRA-SET-02: set rồi get; set lần hai ghi đè, không tạo dòng thứ hai', async () => {
  const db = await openMigratedMemoryDb();
  const s = createSettingsStore(db, clock);
  await s.set('reminder_hour', '8');
  assert.equal(await s.get('reminder_hour'), '8');
  await s.set('reminder_hour', '21');
  assert.equal(await s.get('reminder_hour'), '21');
  assert.equal((await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM settings'))!.n, 1);
  const row = await db.getFirstAsync<{ updated_at: string }>("SELECT updated_at FROM settings WHERE key='reminder_hour'");
  assert.equal(row!.updated_at, '2026-11-26T03:00:00.000Z');
});

test('INFRA-SET-03: khóa lạ bị từ chối ở cả get và set', async () => {
  const s = createSettingsStore(await openMigratedMemoryDb(), clock);
  await assert.rejects(s.get('khong_co' as SettingKey), /UNKNOWN_SETTING_KEY/);
  await assert.rejects(s.set('khong_co' as SettingKey, '1'), /UNKNOWN_SETTING_KEY/);
});

test('INFRA-SET-04: 6 khóa theo 01-data-model §4.3 và giá trị mặc định', () => {
  assert.equal(SETTING_KEYS.length, 6);
  assert.deepEqual(SETTING_DEFAULTS, {
    onboarded: '0',
    budget_alerts_enabled: '1',
    bill_reminders_enabled: '1',
    reminder_hour: '9',
  });
});

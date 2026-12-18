import type { Clock, SettingKey, SettingsStore } from '@/core/types';

export interface SettingsDb {
  getFirstAsync<T>(sql: string, params?: unknown[]): Promise<T | null>;
  runAsync(sql: string, params?: unknown[]): Promise<unknown>;
}

/** Khóa đã khai báo ở 01-data-model.md §4.3. */
export const SETTING_KEYS: readonly SettingKey[] = [
  'onboarded',
  'default_wallet_id',
  'budget_alerts_enabled',
  'bill_reminders_enabled',
  'reminder_hour',
  'last_recurring_run_on',
];

/** Giá trị coi như có khi chưa có dòng (§4.3). Khóa không có mặc định thì không xuất hiện ở đây. */
export const SETTING_DEFAULTS: Partial<Record<SettingKey, string>> = {
  onboarded: '0',
  budget_alerts_enabled: '1',
  bill_reminders_enabled: '1',
  reminder_hour: '9',
};

export function createSettingsStore(db: SettingsDb, clock: Clock): SettingsStore {
  const assertKey = (key: string) => {
    if (!SETTING_KEYS.includes(key as SettingKey)) throw new Error(`UNKNOWN_SETTING_KEY: ${key}`);
  };
  return {
    async get(key) {
      assertKey(key);
      const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [key]);
      return row ? row.value : null;
    },
    async set(key, value) {
      assertKey(key);
      await db.runAsync(
        'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ' +
          'ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at',
        [key, value, clock.now()],
      );
    },
  };
}

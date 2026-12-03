import Constants from 'expo-constants';
import { Stack, useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { useServices } from '@/config/ServicesContext';
import { t } from '@/core/i18n/vi';
import type { SettingKey } from '@/core/types';
import { SETTING_DEFAULTS, ensurePermission, getPermission, openSystemNotificationSettings } from '@/config/platform';
import { useLoad } from '@/shared/hooks';
import { colors, sizes } from '@/shared/theme';
import { Async, Button, ListRow, Screen, useSnackbar } from '@/shared/ui';

/** SCR-04 Cài đặt tối thiểu (REQ-SET-01..06): mọi thay đổi lưu ngay, lỗi thì hoàn lại công tắc. */
export default function SettingsRoute() {
  const s = useServices();
  const router = useRouter();
  const snackbar = useSnackbar();
  const { state, reload } = useLoad(async () => {
    const get = async (k: SettingKey) => (await s.settings.get(k)) ?? SETTING_DEFAULTS[k] ?? '';
    return {
      alerts: (await get('budget_alerts_enabled')) === '1',
      bills: (await get('bill_reminders_enabled')) === '1',
      hour: Number.parseInt(await get('reminder_hour'), 10) || 9,
      permission: await getPermission(),
    };
  });

  const save = async (key: SettingKey, value: string, needsPermission: boolean) => {
    try {
      if (value === '1' && needsPermission) await ensurePermission(); // xin quyền lần đầu bật (REQ-SET-05); từ chối vẫn lưu giá trị bật
      await s.settings.set(key, value);
      if (key === 'bill_reminders_enabled' || key === 'reminder_hour') await s.recurring.refreshReminders();
      reload();
    } catch {
      snackbar.show({ message: t('common.saveError') }); // hoàn lại công tắc bằng cách tải lại (REQ-SET-06)
      reload();
    }
  };

  const version = Constants.expoConfig?.version ?? '0.1.0';
  return (
    <Screen>
      <Stack.Screen options={{ headerShown: true, title: 'Cài đặt' }} />
      <Async state={state} onRetry={reload} errorMessage={t('common.loadError')} skeletonLines={5}>
        {(d) => (
          <View>
            <View style={styles.group}>
              <View style={styles.switchRow}>
                <Text style={styles.label}>Cảnh báo ngân sách</Text>
                <Switch testID="setting-budget-alerts" value={d.alerts} onValueChange={(v) => void save('budget_alerts_enabled', v ? '1' : '0', true)} />
              </View>
              <View style={styles.switchRow}>
                <Text style={styles.label}>Nhắc hóa đơn</Text>
                <Switch testID="setting-bill-reminders" value={d.bills} onValueChange={(v) => void save('bill_reminders_enabled', v ? '1' : '0', true)} />
              </View>
              {d.bills ? (
                <View style={styles.switchRow}>
                  <Text style={styles.label}>Giờ nhắc</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Button label="−" variant="secondary" onPress={() => void save('reminder_hour', String((d.hour + 23) % 24), false)} testID="setting-hour-dec" />
                    <Text style={styles.hour} testID="setting-hour">{String(d.hour).padStart(2, '0') + ':00'}</Text>
                    <Button label="+" variant="secondary" onPress={() => void save('reminder_hour', String((d.hour + 1) % 24), false)} testID="setting-hour-inc" />
                  </View>
                </View>
              ) : null}
            </View>
            {(d.alerts || d.bills) && d.permission !== 'granted' ? (
              <View style={styles.warn} testID="setting-permission-warning">
                <Text style={styles.warnText}>Thông báo đang bị tắt trong cài đặt máy</Text>
                <Button variant="secondary" label="Mở cài đặt" onPress={() => void openSystemNotificationSettings()} />
              </View>
            ) : null}
            <View style={styles.group}>
              <ListRow title="Tài khoản & Đồng bộ" subtitle="Đăng nhập, sao lưu & đồng bộ đám mây" chevron onPress={() => router.push('/settings/account')} testID="setting-account" />
              <ListRow title="Hạng mục" chevron onPress={() => router.push('/settings/categories')} testID="setting-categories" />
              <ListRow title="Thẻ" chevron onPress={() => router.push('/settings/tags')} testID="setting-tags" />
              <ListRow title="Giới thiệu" subtitle={`Phiên bản ${version}`} testID="setting-about" />
            </View>
          </View>
        )}
      </Async>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { borderRadius: sizes.radius, overflow: 'hidden', backgroundColor: colors.surface, marginBottom: 16 },
  switchRow: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  label: { fontSize: 16, color: colors.onSurface },
  hour: { fontSize: 16, fontWeight: '700', minWidth: 56, textAlign: 'center' },
  warn: { backgroundColor: '#FFF4D6', borderRadius: 8, padding: 12, gap: 8, marginBottom: 16 },
  warnText: { color: '#7A4B00', fontSize: 14 },
});

import Constants from 'expo-constants';
import { Stack, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { SETTING_DEFAULTS, ensurePermission, getPermission, openSystemNotificationSettings } from '@/config/platform';
import { useServices } from '@/config/ServicesContext';
import { t } from '@/core/i18n/vi';
import type { SettingKey } from '@/core/types';
import { useLoad } from '@/shared/hooks';
import { Icon } from '@/shared/Icon';
import { colors, shadow, sizes, tabular } from '@/shared/theme';
import { Async, Banner, Button, IconBadge, ListRow, Screen, useSnackbar } from '@/shared/ui';

/** SCR-04 Cài đặt (REQ-SET-01..06): mọi thay đổi lưu ngay, lỗi thì hoàn lại công tắc. */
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
      if (value === '1' && needsPermission) await ensurePermission();
      await s.settings.set(key, value);
      if (key === 'bill_reminders_enabled' || key === 'reminder_hour') await s.recurring.refreshReminders();
      reload();
    } catch {
      snackbar.show({ message: t('common.saveError') });
      reload();
    }
  };

  const version = Constants.expoConfig?.version ?? '0.1.0';
  return (
    <Screen>
      <Stack.Screen options={{ headerShown: true, title: 'Cài đặt' }} />
      <Async state={state} onRetry={reload} errorMessage={t('common.loadError')} skeletonLines={5}>
        {(d) => (
          <View style={{ gap: 18 }}>
            <View style={{ gap: 8 }}>
              <Text style={styles.sectionLabel}>THÔNG BÁO & NHẮC VIỆC</Text>
              <View style={styles.group}>
                <View style={styles.switchRow}>
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={styles.label}>Cảnh báo ngân sách</Text>
                    <Text style={styles.sub}>Báo khi chi tiêu chạm 80% hoặc vượt hạn mức</Text>
                  </View>
                  <Switch
                    testID="setting-budget-alerts"
                    value={d.alerts}
                    trackColor={{ false: colors.surfaceContainerHigh, true: colors.onPrimaryContainer }}
                    thumbColor={d.alerts ? colors.primary : colors.surface}
                    onValueChange={(v) => void save('budget_alerts_enabled', v ? '1' : '0', true)}
                  />
                </View>
                <View style={[styles.switchRow, !d.bills && { borderBottomWidth: 0 }]}>
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={styles.label}>Nhắc hóa đơn định kỳ</Text>
                    <Text style={styles.sub}>Nhắc trước ngày đến hạn thanh toán</Text>
                  </View>
                  <Switch
                    testID="setting-bill-reminders"
                    value={d.bills}
                    trackColor={{ false: colors.surfaceContainerHigh, true: colors.onPrimaryContainer }}
                    thumbColor={d.bills ? colors.primary : colors.surface}
                    onValueChange={(v) => void save('bill_reminders_enabled', v ? '1' : '0', true)}
                  />
                </View>
                {d.bills ? (
                  <View style={[styles.switchRow, { borderBottomWidth: 0 }]}>
                    <Text style={styles.label}>Giờ nhắc hàng ngày</Text>
                    <View style={styles.stepper}>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => void save('reminder_hour', String((d.hour + 23) % 24), false)}
                        style={styles.stepBtn}
                        testID="setting-hour-dec"
                      >
                        <Icon name="remove" size={18} color={colors.onSurface} />
                      </Pressable>
                      <Text style={styles.hour} testID="setting-hour">{String(d.hour).padStart(2, '0') + ':00'}</Text>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => void save('reminder_hour', String((d.hour + 1) % 24), false)}
                        style={styles.stepBtn}
                        testID="setting-hour-inc"
                      >
                        <Icon name="add" size={18} color={colors.onSurface} />
                      </Pressable>
                    </View>
                  </View>
                ) : null}
              </View>
            </View>

            {(d.alerts || d.bills) && d.permission !== 'granted' ? (
              <View style={styles.warnWrap} testID="setting-permission-warning">
                <Banner tone="warning" text="Thông báo đang bị tắt trong cài đặt hệ thống của thiết bị." />
                <Button variant="secondary" label="Mở cài đặt hệ thống" onPress={() => void openSystemNotificationSettings()} />
              </View>
            ) : null}

            <View style={{ gap: 8 }}>
              <Text style={styles.sectionLabel}>DỮ LIỆU & TÀI KHOẢN</Text>
              <View style={styles.group}>
                <ListRow
                  title="Tài khoản & Đồng bộ"
                  subtitle="Đăng nhập, sao lưu & đồng bộ đám mây"
                  left={<IconBadge icon="cloud-sync" color={colors.transfer} size={38} />}
                  chevron
                  onPress={() => router.push('/settings/account')}
                  testID="setting-account"
                />
                <ListRow
                  title="Danh mục"
                  subtitle="Quản lý danh mục thu và chi"
                  left={<IconBadge icon="category" color={colors.primary} size={38} />}
                  chevron
                  onPress={() => router.push('/settings/categories')}
                  testID="setting-categories"
                />
                <ListRow
                  title="Nhãn"
                  subtitle="Quản lý nhãn gắn kèm giao dịch"
                  left={<IconBadge icon="sell" color={colors.warning} size={38} />}
                  chevron
                  onPress={() => router.push('/settings/tags')}
                  testID="setting-tags"
                />
                <ListRow
                  title="Giới thiệu ứng dụng"
                  subtitle={`Phiên bản ${version}`}
                  left={<IconBadge icon="verified" color={colors.secondary} size={38} />}
                  testID="setting-about"
                />
              </View>
            </View>
          </View>
        )}
      </Async>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5, color: colors.muted, paddingHorizontal: 4 },
  group: {
    borderRadius: sizes.radiusCard,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  switchRow: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.surfaceContainerHighest,
  },
  label: { fontSize: 15, fontWeight: '600', color: colors.onSurface },
  sub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceContainer,
    borderRadius: 12,
    padding: 3,
  },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 9,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  hour: { fontSize: 15, fontWeight: '700', color: colors.onSurface, minWidth: 60, textAlign: 'center', ...tabular },
  warnWrap: { gap: 4 },
});

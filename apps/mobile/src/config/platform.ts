// Chỗ duy nhất để `app/` chạm tới `infra` (app/ không import infra trực tiếp, 00 §5): thông báo và cài đặt mặc định.
export {
  ensurePermission,
  getPermission,
  listenForForegroundBudgetAlerts,
  listenForNotificationTaps,
  openSystemNotificationSettings,
  setupNotifications,
} from '@/infra/notifications';
export type { ForegroundBudgetNotice, NotificationTarget, PermissionResult } from '@/infra/notifications';
export { SETTING_DEFAULTS } from '@/infra/settings';

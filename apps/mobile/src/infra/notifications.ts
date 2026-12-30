/**
 * Thông báo cục bộ (11-notifications-and-background.md). Chỉ `infra` biết expo-notifications; `logic` chỉ biết hai cổng.
 * Thông báo là phần phụ: mọi lỗi ở đây được bắt và chỉ ghi nhật ký, không làm hỏng việc ghi dữ liệu (REQ-NTF-03).
 * Không test được bằng Node; kiểm thủ công theo TC-NTF (11 §8.2).
 */
import { isRunningInExpoGo } from 'expo';
import * as Notifications from 'expo-notifications';
import { AppState, LogBox, Platform } from 'react-native';
import { formatBudgetNotice } from '@/core/budget';
import type { BudgetPeriod, SettingsStore } from '@/core/types';

// Kiểu cấu trúc trùng với cổng của `budgets` và `recurring`: luật 2 cấm `infra` import module.
interface BudgetNotice {
  budgetId: string;
  level: 'warn' | 'over';
  categoryName: string;
  period: BudgetPeriod;
  periodStart: string;
  spent: number;
  limit: number;
  percent: number;
}
interface BudgetNotifier {
  notifyBudget(n: BudgetNotice): Promise<void>;
}
interface ReminderPlan {
  key: string;
  fireOn: string;
  hour: number;
  title: string;
  body: string;
}
interface ReminderScheduler {
  replaceAll(plans: ReminderPlan[]): Promise<void>;
}

export type PermissionResult = 'granted' | 'denied' | 'blocked';

export const CHANNEL_BUDGET = 'budget-alerts';
export const CHANNEL_BILL = 'bill-reminders';
const VN_OFFSET_HOURS = 7; // UTC+7 cố định (DEC-05)

/** Thông tin deep link kèm thông báo (10 §4). */
export type NotificationTarget = { type: 'budget'; budgetId: string } | { type: 'bill'; ruleId: string; dueOn: string };

/** Thông báo cảnh báo ngân sách hiển thị dạng modal trong app khi ở foreground (REQ-NTF-11). */
export interface ForegroundBudgetNotice {
  budgetId: string;
  level: 'warn' | 'over';
  title: string;
  body: string;
  percent: number;
}

const foregroundBudgetListeners = new Set<(n: ForegroundBudgetNotice) => void>();

function runningInExpoGo(): boolean {
  try {
    return isRunningInExpoGo();
  } catch {
    return false;
  }
}

/**
 * Kiểm tra môi trường có hỗ trợ tạo kênh thông báo Android hay không.
 * Expo Go SDK 58 trên Android gặp lỗi native NullPointerException ở
 * `ExpoNotificationChannelManager.setNotificationChannelAsync` (expo/expo#53907);
 * bản Development Build / APK dựng riêng vẫn tạo kênh bình thường.
 */
function supportsAndroidChannels(): boolean {
  return Platform.OS === 'android' && !runningInExpoGo();
}

/** Đăng ký nhận cảnh báo ngân sách khi app đang mở ở foreground. Trả về hàm hủy đăng ký. */
export function listenForForegroundBudgetAlerts(onNotice: (n: ForegroundBudgetNotice) => void): () => void {
  foregroundBudgetListeners.add(onNotice);
  return () => {
    foregroundBudgetListeners.delete(onNotice);
  };
}

/** Tạo kênh Android khi khởi động (tạo lại nhiều lần không sao, REQ-NTF-35). */
export async function setupNotifications(): Promise<void> {
  try {
    if (runningInExpoGo() && typeof LogBox?.ignoreLogs === 'function') {
      // Ứng dụng chỉ dùng thông báo cục bộ, ẩn hộp cảnh báo Remote Push mặc định của Expo Go.
      LogBox.ignoreLogs([
        '[expo-notifications] Push notifications (remote notifications) are unavailable in Expo Go',
        '`expo-notifications` functionality is not fully supported in Expo Go:',
      ]);
    }
    Notifications.setNotificationHandler({
      // Đang ở foreground thì không hiện thông báo hệ thống (REQ-NTF-11): người dùng đã thấy trên màn hình
      handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false }),
    });
    if (supportsAndroidChannels()) {
      await Notifications.setNotificationChannelAsync(CHANNEL_BUDGET, {
        name: 'Cảnh báo ngân sách',
        importance: Notifications.AndroidImportance.HIGH,
      });
      await Notifications.setNotificationChannelAsync(CHANNEL_BILL, {
        name: 'Nhắc hóa đơn',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
  } catch (e) {
    console.warn('setupNotifications lỗi:', e);
  }
}

/** Chỉ đọc trạng thái quyền, không hiện hộp thoại. */
export async function getPermission(): Promise<PermissionResult> {
  try {
    const p = await Notifications.getPermissionsAsync();
    if (p.granted) return 'granted';
    return p.canAskAgain ? 'denied' : 'blocked';
  } catch {
    return 'denied';
  }
}

/**
 * Xin quyền khi cần (REQ-NTF-31): người gọi phải đã giải thích lý do cho người dùng.
 * Trả về 'granted' | 'denied' | 'blocked' (từ chối không hỏi lại) — `logic`/`ui` không biết API hệ thống (REQ-NTF-34).
 */
export async function ensurePermission(): Promise<PermissionResult> {
  try {
    const current = await getPermission();
    if (current !== 'denied') return current;
    const r = await Notifications.requestPermissionsAsync();
    if (r.granted) return 'granted';
    return r.canAskAgain ? 'denied' : 'blocked';
  } catch (e) {
    console.warn('ensurePermission lỗi:', e);
    return 'denied';
  }
}

export async function openSystemNotificationSettings(): Promise<void> {
  const { Linking } = await import('react-native');
  await Linking.openSettings();
}

/** Bản cài đặt `BudgetNotifier`: gửi NGAY, thay thế nếu cùng khóa (REQ-NTF-10..12). */
export function createBudgetNotifier(settings: SettingsStore): BudgetNotifier {
  return {
    async notifyBudget(n: BudgetNotice) {
      try {
        if ((await settings.get('budget_alerts_enabled')) === '0') return;
        const { title, body } = formatBudgetNotice(n);
        if (AppState.currentState === 'active') {
          // Foreground (REQ-NTF-11): không bắn thông báo hệ thống, phát sự kiện mở modal trong app.
          const payload: ForegroundBudgetNotice = {
            budgetId: n.budgetId,
            level: n.level,
            title,
            body,
            percent: n.percent,
          };
          for (const listener of foregroundBudgetListeners) {
            try {
              listener(payload);
            } catch (err) {
              console.warn('Listener cảnh báo ngân sách foreground lỗi:', err);
            }
          }
          return;
        }
        if ((await getPermission()) !== 'granted') return;
        await Notifications.scheduleNotificationAsync({
          identifier: `budget:${n.budgetId}:${n.periodStart}:${n.level}`,
          content: {
            title,
            body,
            data: { type: 'budget', budgetId: n.budgetId },
          },
          trigger: supportsAndroidChannels() ? { channelId: CHANNEL_BUDGET } : null,
        });
      } catch (e) {
        console.warn('Gửi thông báo ngân sách lỗi:', e);
      }
    },
  };
}

/** Thời điểm bắn (UTC) của kế hoạch: ngày `fireOn` lúc `hour:00` giờ địa phương UTC+7. */
export function fireInstant(plan: Pick<ReminderPlan, 'fireOn' | 'hour'>): Date {
  const [y, m, d] = plan.fireOn.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, plan.hour - VN_OFFSET_HOURS, 0, 0));
}

/** Bản cài đặt `ReminderScheduler`: thay TOÀN BỘ thông báo nhắc hóa đơn (REQ-NTF-20..25). */
export function createReminderScheduler(): ReminderScheduler {
  return {
    async replaceAll(plans) {
      try {
        const scheduled = await Notifications.getAllScheduledNotificationsAsync();
        for (const s of scheduled) {
          if (s.identifier.startsWith('bill:')) await Notifications.cancelScheduledNotificationAsync(s.identifier);
        }
        if (plans.length === 0 || (await getPermission()) !== 'granted') return; // REQ-NTF-24
        const now = Date.now();
        for (const p of plans) {
          const when = fireInstant(p);
          if (when.getTime() <= now) continue; // REQ-NTF-22
          const [, ruleId, dueOn] = /^bill:(.+):(\d{4}-\d{2}-\d{2})$/.exec(p.key) ?? [];
          try {
            await Notifications.scheduleNotificationAsync({
              identifier: p.key,
              content: { title: p.title, body: p.body, data: { type: 'bill', ruleId, dueOn } },
              trigger: supportsAndroidChannels()
                ? { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL_BILL }
                : { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when },
            });
          } catch (e) {
            console.warn(`Không lên lịch được ${p.key}:`, e); // REQ-NTF-23: ghi nhật ký, đi tiếp
          }
        }
      } catch (e) {
        console.warn('replaceAll lỗi:', e);
      }
    },
  };
}

/**
 * Đăng ký lắng nghe thông báo bị chạm (deep link, REQ-NAV-20), kể cả lần chạm làm mở app từ trạng thái tắt.
 * Trả về hàm hủy đăng ký.
 */
export function listenForNotificationTaps(onTap: (t: NotificationTarget) => void): () => void {
  const handle = (r: Notifications.NotificationResponse | null) => {
    const data = r?.notification.request.content.data as { type?: string; budgetId?: string; ruleId?: string; dueOn?: string } | undefined;
    if (data?.type === 'budget' && data.budgetId) onTap({ type: 'budget', budgetId: data.budgetId });
    else if (data?.type === 'bill' && data.ruleId && data.dueOn) onTap({ type: 'bill', ruleId: data.ruleId, dueOn: data.dueOn });
  };
  Notifications.getLastNotificationResponseAsync().then(handle).catch(() => { });
  const sub = Notifications.addNotificationResponseReceivedListener(handle);
  return () => sub.remove();
}

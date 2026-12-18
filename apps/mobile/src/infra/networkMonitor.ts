import type { SyncState } from '@/infra/sync';

export const OFFLINE_RETRY_INTERVAL_MS = 5000;

export interface NetworkMonitor {
  start(onReconnect: () => void): void;
  stop(): void;
  setAppActive(active: boolean): void;
  setEnabled(enabled: boolean): void;
  notifySyncState(state: SyncState): void;
  isRecoveryTimerActive(): boolean;
}

export interface NetworkMonitorDeps {
  retryIntervalMs?: number;
  /** Cho phép tiêm trong test; mặc định gắn listener `'online'` nếu môi trường có `addEventListener`. */
  subscribeOnline?: (cb: () => void) => () => void;
  setIntervalFn?: (cb: () => void, ms: number) => ReturnType<typeof setInterval>;
  clearIntervalFn?: (id: ReturnType<typeof setInterval>) => void;
}

function defaultSubscribeOnline(cb: () => void): () => void {
  const g = globalThis as unknown as {
    addEventListener?: (type: string, listener: () => void) => void;
    removeEventListener?: (type: string, listener: () => void) => void;
  };
  if (typeof g?.addEventListener !== 'function' || typeof g?.removeEventListener !== 'function') {
    return () => {};
  }
  g.addEventListener('online', cb);
  return () => {
    g.removeEventListener?.('online', cb);
  };
}

/**
 * Giám sát khôi phục kết nối mạng đa nền tảng:
 * - Lắng nghe sự kiện `'online'` (trên Web / môi trường hỗ trợ) để đồng bộ ngay khi có mạng.
 * - Khi ứng dụng đang mở (`active`), đã bật (`enabled`) và trạng thái đồng bộ là `'offline'`,
 *   tự động thử đồng bộ lại mỗi 5 giây và dừng ngay lập tức khi đồng bộ thành công hoặc app vào nền.
 */
export function createNetworkMonitor(deps: NetworkMonitorDeps = {}): NetworkMonitor {
  const retryIntervalMs = deps.retryIntervalMs ?? OFFLINE_RETRY_INTERVAL_MS;
  const subscribeOnline = deps.subscribeOnline ?? defaultSubscribeOnline;
  const setTimer: (cb: () => void, ms: number) => ReturnType<typeof setInterval> =
    deps.setIntervalFn ?? ((cb, ms) => setInterval(cb, ms));
  const clearTimer: (id: ReturnType<typeof setInterval>) => void =
    deps.clearIntervalFn ?? ((id) => clearInterval(id));

  let started = false;
  let appActive = true;
  let enabled = false;
  let syncState: SyncState = 'idle';
  let onReconnect: (() => void) | null = null;
  let unsubOnline: (() => void) | null = null;
  let recoveryTimer: ReturnType<typeof setInterval> | null = null;

  const stopTimer = () => {
    if (recoveryTimer !== null) {
      clearTimer(recoveryTimer);
      recoveryTimer = null;
    }
  };

  const reconcileTimer = () => {
    const shouldPoll = started && enabled && appActive && syncState === 'offline';
    if (shouldPoll && recoveryTimer === null) {
      recoveryTimer = setTimer(() => {
        if (!started || !enabled || !appActive || syncState !== 'offline') return;
        onReconnect?.();
      }, retryIntervalMs);
    } else if (!shouldPoll && recoveryTimer !== null) {
      stopTimer();
    }
  };

  const handleOnline = () => {
    if (!started || !enabled || !appActive) return;
    onReconnect?.();
  };

  const stop = () => {
    started = false;
    onReconnect = null;
    stopTimer();
    if (unsubOnline) {
      unsubOnline();
      unsubOnline = null;
    }
  };

  const start = (cb: () => void) => {
    stop();
    started = true;
    onReconnect = cb;
    unsubOnline = subscribeOnline(handleOnline);
    reconcileTimer();
  };

  return {
    start,
    stop,
    setAppActive(active: boolean) {
      appActive = active;
      reconcileTimer();
    },
    setEnabled(nextEnabled: boolean) {
      enabled = nextEnabled;
      reconcileTimer();
    },
    notifySyncState(nextState: SyncState) {
      syncState = nextState;
      reconcileTimer();
    },
    isRecoveryTimerActive: () => recoveryTimer !== null,
  };
}

/** Bản không làm gì cho test / chế độ ngoại tuyến thuần. */
export function createNoopNetworkMonitor(): NetworkMonitor {
  return {
    start() {},
    stop() {},
    setAppActive() {},
    setEnabled() {},
    notifySyncState() {},
    isRecoveryTimerActive: () => false,
  };
}

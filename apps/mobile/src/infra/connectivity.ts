/**
 * Kiểm tra trạng thái kết nối Internet đa nền tảng không cần thêm thư viện native:
 * - Kết hợp `navigator.onLine` (nếu có), sự kiện `'online'` / `'offline'` toàn cục,
 *   trạng thái từ `SyncService`, và một lần ping nhẹ `healthUrl` (timeout 3,5s).
 */
import type { SyncState } from '@/infra/sync';

export const CONNECTIVITY_PROBE_TIMEOUT_MS = 3_500;

export interface ConnectivityProbe {
  isOnline(): boolean;
  checkNow(): Promise<boolean>;
  reportSyncState(state: SyncState): void;
  reportOnline(online: boolean): void;
  subscribe(listener: (online: boolean) => void): () => void;
}

export interface ConnectivityProbeDeps {
  healthUrl?: string;
  anonKey?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  readNavigatorOnline?: () => boolean | undefined;
  subscribeWindowEvents?: (onOnline: () => void, onOffline: () => void) => () => void;
}

function defaultReadNavigatorOnline(): boolean | undefined {
  const nav = (globalThis as unknown as { navigator?: { onLine?: boolean } })?.navigator;
  return typeof nav?.onLine === 'boolean' ? nav.onLine : undefined;
}

function defaultSubscribeWindowEvents(onOnline: () => void, onOffline: () => void): () => void {
  const g = globalThis as unknown as {
    addEventListener?: (type: string, listener: () => void) => void;
    removeEventListener?: (type: string, listener: () => void) => void;
  };
  if (typeof g?.addEventListener !== 'function' || typeof g?.removeEventListener !== 'function') {
    return () => {};
  }
  g.addEventListener('online', onOnline);
  g.addEventListener('offline', onOffline);
  return () => {
    g.removeEventListener?.('online', onOnline);
    g.removeEventListener?.('offline', onOffline);
  };
}

export function createConnectivityProbe(deps: ConnectivityProbeDeps = {}): ConnectivityProbe {
  const readNav = deps.readNavigatorOnline ?? defaultReadNavigatorOnline;
  const subscribeWin = deps.subscribeWindowEvents ?? defaultSubscribeWindowEvents;
  const fetchFn = deps.fetchImpl ?? fetch;
  const timeoutMs = deps.timeoutMs ?? CONNECTIVITY_PROBE_TIMEOUT_MS;

  const initialNav = readNav();
  let online = initialNav !== false;
  const listeners = new Set<(next: boolean) => void>();
  let unsubWin: (() => void) | null = null;

  const emit = (next: boolean) => {
    if (online === next) return;
    online = next;
    for (const cb of listeners) cb(next);
  };

  const ensureWindowSubscription = () => {
    if (unsubWin || listeners.size === 0) return;
    unsubWin = subscribeWin(
      () => emit(true),
      () => emit(false),
    );
  };

  const maybeReleaseWindowSubscription = () => {
    if (listeners.size > 0 || !unsubWin) return;
    unsubWin();
    unsubWin = null;
  };

  return {
    isOnline: () => {
      const nav = readNav();
      if (nav === false) return false;
      return online;
    },

    async checkNow(): Promise<boolean> {
      const nav = readNav();
      if (nav === false) {
        emit(false);
        return false;
      }
      if (!deps.healthUrl) {
        emit(true);
        return true;
      }
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const headers: Record<string, string> = {};
        if (deps.anonKey) headers.apikey = deps.anonKey;
        await fetchFn(deps.healthUrl, {
          method: 'GET',
          headers,
          signal: controller.signal,
        });
        emit(true);
        return true;
      } catch {
        emit(false);
        return false;
      } finally {
        clearTimeout(timer);
      }
    },

    reportSyncState(state: SyncState) {
      if (state === 'offline') emit(false);
      else if (state === 'idle') emit(true);
    },

    reportOnline(next: boolean) {
      emit(next);
    },

    subscribe(listener: (next: boolean) => void) {
      listeners.add(listener);
      ensureWindowSubscription();
      return () => {
        listeners.delete(listener);
        maybeReleaseWindowSubscription();
      };
    },
  };
}

/** Bản mặc định cho test Node không cần probe mạng thật. */
export function createNoopConnectivityProbe(initialOnline = true): ConnectivityProbe {
  let online = initialOnline;
  const listeners = new Set<(next: boolean) => void>();
  return {
    isOnline: () => online,
    async checkNow() {
      return online;
    },
    reportSyncState(state) {
      const next = state === 'offline' ? false : state === 'idle' ? true : online;
      if (next !== online) {
        online = next;
        for (const cb of listeners) cb(next);
      }
    },
    reportOnline(next) {
      if (next !== online) {
        online = next;
        for (const cb of listeners) cb(next);
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

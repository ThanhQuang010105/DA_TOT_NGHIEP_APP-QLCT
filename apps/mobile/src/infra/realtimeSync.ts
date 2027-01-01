import { SYNCED_TABLES } from '@/infra/auth';
import { OPTIONAL_SYNC_TABLES } from '@/infra/sync';

export const REALTIME_DEBOUNCE_MS = 300;
export const REALTIME_SYNC_TABLES = [...SYNCED_TABLES, 'sync_tombstones'] as const;

export interface RealtimePostgresFilter {
  event: '*';
  schema: 'public';
  table: string;
  filter?: string;
}

export interface RealtimeChannelLike {
  on(
    event: 'postgres_changes',
    filter: RealtimePostgresFilter,
    callback: (payload: unknown) => void,
  ): RealtimeChannelLike;
  subscribe(callback?: (status: string, err?: unknown) => void): RealtimeChannelLike;
  unsubscribe(): Promise<unknown> | unknown;
}

export interface RealtimeSupabaseLike {
  channel(name: string): RealtimeChannelLike;
  removeChannel?(channel: RealtimeChannelLike): Promise<unknown> | unknown;
}

export interface RealtimeSyncController {
  start(userId: string, onRemoteChange: () => void): void;
  stop(): void;
  isSubscribed(): boolean;
  currentUserId(): string | null;
}

export interface RealtimeSyncDeps {
  supabase: RealtimeSupabaseLike;
  tables?: readonly string[];
  debounceMs?: number;
  setTimeoutFn?: typeof setTimeout;
  clearTimeoutFn?: typeof clearTimeout;
  onStatusChange?: (status: string) => void;
}

/**
 * Lắng nghe thay đổi trực tiếp từ Supabase Realtime (`postgres_changes`) theo `user_id`
 * trên toàn bộ các bảng đồng bộ, gom sự kiện trong ~300ms rồi gọi `onRemoteChange`.
 */
export function createRealtimeSync(deps: RealtimeSyncDeps): RealtimeSyncController {
  const tables = deps.tables ?? REALTIME_SYNC_TABLES;
  const debounceMs = deps.debounceMs ?? REALTIME_DEBOUNCE_MS;
  const setTimer: (cb: () => void, ms: number) => ReturnType<typeof setTimeout> =
    deps.setTimeoutFn ?? ((cb, ms) => setTimeout(cb, ms));
  const clearTimer: (id: ReturnType<typeof setTimeout>) => void =
    deps.clearTimeoutFn ?? ((id) => clearTimeout(id));

  let activeUserId: string | null = null;
  let activeChannels: RealtimeChannelLike[] = [];
  let activeCallback: (() => void) | null = null;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  const clearDebounce = () => {
    if (debounceTimer !== null) {
      clearTimer(debounceTimer);
      debounceTimer = null;
    }
  };

  const stop = () => {
    clearDebounce();
    activeUserId = null;
    activeCallback = null;
    const channels = activeChannels;
    activeChannels = [];
    for (const ch of channels) {
      try {
        const res = deps.supabase.removeChannel ? deps.supabase.removeChannel(ch) : ch.unsubscribe();
        void Promise.resolve(res).catch(() => {});
      } catch {
        // Bỏ qua lỗi dọn kênh khi đang tắt app hoặc mất mạng.
      }
    }
  };

  const scheduleTrigger = (expectedUserId: string) => {
    if (activeUserId !== expectedUserId) return;
    clearDebounce();
    debounceTimer = setTimer(() => {
      debounceTimer = null;
      if (activeUserId !== expectedUserId) return;
      activeCallback?.();
    }, debounceMs);
  };

  const start = (userId: string, onRemoteChange: () => void) => {
    const trimmed = userId.trim();
    if (!trimmed) {
      stop();
      return;
    }
    if (activeUserId === trimmed && activeChannels.length > 0) {
      activeCallback = onRemoteChange;
      return;
    }

    stop();
    activeUserId = trimmed;
    activeCallback = onRemoteChange;

    const filter = `user_id=eq.${trimmed}`;
    const open = (name: string, names: readonly string[], onStatus?: (status: string) => void) => {
      if (names.length === 0) return;
      let channel = deps.supabase.channel(name);
      for (const table of names) {
        channel = channel.on('postgres_changes', { event: '*', schema: 'public', table, filter }, () => {
          scheduleTrigger(trimmed);
        });
      }
      activeChannels.push(channel);
      channel.subscribe(onStatus);
    };

    // Bảng tùy chọn nghe ở kênh riêng: nếu máy chủ chưa có bảng thì chỉ kênh đó hỏng.
    open(`sync-user-${trimmed}`, tables.filter((n) => !OPTIONAL_SYNC_TABLES.includes(n)), (status) =>
      deps.onStatusChange?.(status),
    );
    open(`sync-optional-${trimmed}`, tables.filter((n) => OPTIONAL_SYNC_TABLES.includes(n)));
  };

  return {
    start,
    stop,
    isSubscribed: () => activeChannels.length > 0,
    currentUserId: () => activeUserId,
  };
}

/** Bản không làm gì cho test / chế độ chưa cấu hình Supabase. */
export function createNoopRealtimeSync(): RealtimeSyncController {
  return {
    start() {},
    stop() {},
    isSubscribed: () => false,
    currentUserId: () => null,
  };
}

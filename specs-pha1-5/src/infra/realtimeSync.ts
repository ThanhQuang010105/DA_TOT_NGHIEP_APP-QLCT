import { SYNCED_TABLES } from '@/infra/auth';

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
  let activeChannel: RealtimeChannelLike | null = null;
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
    const ch = activeChannel;
    activeChannel = null;
    if (!ch) return;
    try {
      const res = deps.supabase.removeChannel ? deps.supabase.removeChannel(ch) : ch.unsubscribe();
      void Promise.resolve(res).catch(() => {});
    } catch {
      // Bỏ qua lỗi dọn kênh khi đang tắt app hoặc mất mạng.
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
    if (activeUserId === trimmed && activeChannel !== null) {
      activeCallback = onRemoteChange;
      return;
    }

    stop();
    activeUserId = trimmed;
    activeCallback = onRemoteChange;

    let channel = deps.supabase.channel(`sync-user-${trimmed}`);
    const filter = `user_id=eq.${trimmed}`;
    for (const table of tables) {
      channel = channel.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table,
          filter,
        },
        () => {
          scheduleTrigger(trimmed);
        },
      );
    }

    activeChannel = channel;
    channel.subscribe((status) => {
      deps.onStatusChange?.(status);
    });
  };

  return {
    start,
    stop,
    isSubscribed: () => activeChannel !== null,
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

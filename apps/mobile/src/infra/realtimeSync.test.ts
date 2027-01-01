import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SYNCED_TABLES } from '@/infra/auth';
import {
  REALTIME_SYNC_TABLES,
  createNoopRealtimeSync,
  createRealtimeSync,
  type RealtimeChannelLike,
  type RealtimePostgresFilter,
  type RealtimeSupabaseLike,
} from './realtimeSync';

interface FakeChannelRecord {
  name: string;
  handlers: { filter: RealtimePostgresFilter; cb: (payload: unknown) => void }[];
  subscribed: boolean;
  unsubscribed: boolean;
  removed: boolean;
}

function createFakeRealtimeSupabase() {
  const channels: FakeChannelRecord[] = [];
  const supabase: RealtimeSupabaseLike = {
    channel(name: string): RealtimeChannelLike {
      const rec: FakeChannelRecord = {
        name,
        handlers: [],
        subscribed: false,
        unsubscribed: false,
        removed: false,
      };
      channels.push(rec);
      const ch: RealtimeChannelLike = {
        on(_event, filter, cb) {
          rec.handlers.push({ filter, cb });
          return ch;
        },
        subscribe(cb) {
          rec.subscribed = true;
          cb?.('SUBSCRIBED');
          return ch;
        },
        unsubscribe() {
          rec.unsubscribed = true;
        },
      };
      return ch;
    },
    removeChannel(channel) {
      const idx = channels.findIndex((c) => !c.removed);
      if (idx >= 0) channels[idx].removed = true;
      return channel.unsubscribe();
    },
  };
  return { supabase, channels };
}

test('REALTIME-01: start đăng ký đủ 12 bảng (gồm sync_tombstones) lọc theo user_id và gom debounce thành 1 lần gọi', async () => {
  const { supabase, channels } = createFakeRealtimeSupabase();
  let calls = 0;
  const rt = createRealtimeSync({
    supabase,
    debounceMs: 20,
  });

  rt.start('user-1', () => {
    calls++;
  });

  assert.equal(rt.isSubscribed(), true);
  assert.equal(rt.currentUserId(), 'user-1');
  // Bảng tùy chọn (`drafts`) nghe ở kênh riêng để máy chủ thiếu bảng không làm hỏng kênh chính.
  assert.equal(channels.length, 2);
  assert.equal(REALTIME_SYNC_TABLES.length, 12);
  assert.deepEqual(REALTIME_SYNC_TABLES, [...SYNCED_TABLES, 'sync_tombstones']);
  assert.deepEqual(
    channels[0].handlers.map((h) => h.filter.table),
    [...SYNCED_TABLES.filter((n) => n !== 'drafts'), 'sync_tombstones'],
  );
  assert.deepEqual(channels[1].handlers.map((h) => h.filter.table), ['drafts']);
  assert.ok(channels.every((c) => c.handlers.every((h) => h.filter.filter === 'user_id=eq.user-1')));
  assert.ok(channels.every((c) => c.subscribed));

  // Nhiều sự kiện liên tiếp (kể cả sync_tombstones ở index 10) trong cửa sổ debounce phải gom thành 1 lần gọi
  channels[0].handlers[0].cb({});
  channels[0].handlers[4].cb({});
  channels[0].handlers[10].cb({});
  channels[1].handlers[0].cb({});
  assert.equal(calls, 0);

  await new Promise((r) => setTimeout(r, 45));
  assert.equal(calls, 1);

  rt.stop();
  assert.equal(rt.isSubscribed(), false);
  assert.equal(channels[0].removed, true);
  assert.equal(channels[0].unsubscribed, true);
});

test('REALTIME-02: đổi tài khoản tự hủy kênh cũ trước khi mở kênh mới; start trùng user_id không mở trùng', () => {
  const { supabase, channels } = createFakeRealtimeSupabase();
  const rt = createRealtimeSync({ supabase, debounceMs: 10 });

  rt.start('user-a', () => {});
  rt.start('user-a', () => {});
  assert.equal(channels.length, 2);

  rt.start('user-b', () => {});
  assert.equal(channels.length, 4);
  assert.equal(channels[0].unsubscribed, true);
  assert.equal(channels[1].unsubscribed, true);
  assert.equal(channels[2].name, 'sync-user-user-b');
  assert.equal(channels[3].name, 'sync-optional-user-b');
  assert.equal(rt.currentUserId(), 'user-b');
  rt.stop();
});

test('REALTIME-03: stop hủy timer đang chờ nên không gọi onRemoteChange sau khi đăng xuất', async () => {
  const { supabase, channels } = createFakeRealtimeSupabase();
  let calls = 0;
  const rt = createRealtimeSync({ supabase, debounceMs: 25 });

  rt.start('user-1', () => {
    calls++;
  });
  channels[0].handlers[0].cb({});
  rt.stop();

  await new Promise((r) => setTimeout(r, 50));
  assert.equal(calls, 0);
});

test('REALTIME-04: createNoopRealtimeSync an toàn khi không có Supabase', () => {
  const noop = createNoopRealtimeSync();
  noop.start('u1', () => {});
  assert.equal(noop.isSubscribed(), false);
  assert.equal(noop.currentUserId(), null);
  noop.stop();
});

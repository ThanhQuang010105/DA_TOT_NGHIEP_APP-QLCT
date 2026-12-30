import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createConnectivityProbe } from './connectivity';

test('F08-CONN-01: navigator.onLine = false ép trạng thái ngoại tuyến không cần fetch', async () => {
  let fetched = false;
  const probe = createConnectivityProbe({
    healthUrl: 'https://example.supabase.co/auth/v1/health',
    readNavigatorOnline: () => false,
    fetchImpl: async () => {
      fetched = true;
      return new Response('ok', { status: 200 });
    },
  });
  assert.equal(probe.isOnline(), false);
  assert.equal(await probe.checkNow(), false);
  assert.equal(fetched, false);
});

test('F08-CONN-02: ping mạng thất bại chuyển offline và phát sự kiện tới subscriber', async () => {
  let shouldFail = false;
  const seen: boolean[] = [];
  const probe = createConnectivityProbe({
    healthUrl: 'https://example.supabase.co/auth/v1/health',
    readNavigatorOnline: () => true,
    subscribeWindowEvents: () => () => {},
    fetchImpl: async () => {
      if (shouldFail) throw new TypeError('offline');
      return new Response('ok', { status: 200 });
    },
  });
  const unsub = probe.subscribe((next) => seen.push(next));

  shouldFail = true;
  assert.equal(await probe.checkNow(), false);
  assert.equal(probe.isOnline(), false);

  shouldFail = false;
  assert.equal(await probe.checkNow(), true);
  assert.equal(probe.isOnline(), true);

  probe.reportSyncState('offline');
  assert.equal(probe.isOnline(), false);
  probe.reportSyncState('idle');
  assert.equal(probe.isOnline(), true);

  assert.deepEqual(seen, [false, true, false, true]);
  unsub();
});

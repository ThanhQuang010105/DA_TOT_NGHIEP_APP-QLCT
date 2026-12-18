import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNetworkMonitor, createNoopNetworkMonitor } from './networkMonitor';

test('NETMON-01: sự kiện online kích hoạt đồng bộ ngay khi đang bật và app active', () => {
  let onlineCb: (() => void) | null = null;
  let unsubscribed = false;
  let calls = 0;

  const mon = createNetworkMonitor({
    subscribeOnline: (cb) => {
      onlineCb = cb;
      return () => {
        unsubscribed = true;
      };
    },
  });

  mon.start(() => {
    calls++;
  });
  // Chưa bật (chưa đăng nhập / chưa onboarding) thì bỏ qua
  onlineCb!();
  assert.equal(calls, 0);

  mon.setEnabled(true);
  onlineCb!();
  assert.equal(calls, 1);

  // Vào nền thì không kích hoạt
  mon.setAppActive(false);
  onlineCb!();
  assert.equal(calls, 1);

  mon.stop();
  assert.equal(unsubscribed, true);
});

test('NETMON-02: bộ đếm thử lại khi offline chỉ chạy khi active+enabled+offline và tự tắt ngay khi đồng bộ xong', async () => {
  let calls = 0;
  const mon = createNetworkMonitor({
    retryIntervalMs: 15,
    subscribeOnline: () => () => {},
  });

  mon.start(() => {
    calls++;
  });
  mon.setEnabled(true);
  mon.setAppActive(true);
  assert.equal(mon.isRecoveryTimerActive(), false);

  mon.notifySyncState('offline');
  assert.equal(mon.isRecoveryTimerActive(), true);

  await new Promise((r) => setTimeout(r, 40));
  assert.ok(calls >= 1);

  // Đồng bộ thành công -> dừng timer ngay
  mon.notifySyncState('idle');
  assert.equal(mon.isRecoveryTimerActive(), false);
  const countAfterIdle = calls;

  await new Promise((r) => setTimeout(r, 35));
  assert.equal(calls, countAfterIdle);

  // Vào nền khi offline cũng dừng timer
  mon.notifySyncState('offline');
  assert.equal(mon.isRecoveryTimerActive(), true);
  mon.setAppActive(false);
  assert.equal(mon.isRecoveryTimerActive(), false);

  mon.stop();
});

test('NETMON-03: createNoopNetworkMonitor an toàn trong Node', () => {
  const noop = createNoopNetworkMonitor();
  noop.start(() => {});
  noop.setEnabled(true);
  noop.setAppActive(true);
  noop.notifySyncState('offline');
  assert.equal(noop.isRecoveryTimerActive(), false);
  noop.stop();
});

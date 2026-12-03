import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCatchUp, FOREGROUND_INTERVAL_MS } from './catchUp';

function setup(opts: { last?: string | null; today?: string } = {}) {
  let now = 1_000_000;
  let calls = 0;
  let release: (() => void) | null = null;
  let last: string | null = opts.last ?? null;
  const c = createCatchUp({
    run: () => {
      calls++;
      return new Promise<void>((res) => {
        release = () => res();
        // chạy ngay nếu không ai giữ
        queueMicrotask(() => release?.());
      });
    },
    today: () => opts.today ?? '2026-11-26',
    getLastRunOn: async () => last,
    nowMs: () => now,
  });
  return { c, calls: () => calls, advance: (ms: number) => (now += ms), setLast: (v: string) => (last = v) };
}

test('INTEG-CATCHUP-01: hai lần gọi chồng nhau được gộp thành một lần chạy', async () => {
  const { c, calls } = setup();
  await Promise.all([c.runNow(), c.runNow(), c.runNow()]);
  assert.equal(calls(), 1);
  await c.runNow();
  assert.equal(calls(), 2); // sau khi xong thì chạy lại được
});

test('INTEG-CATCHUP-02: foreground — cùng ngày và dưới 15 phút thì không chạy; quá 15 phút thì chạy', async () => {
  const { c, calls, advance, setLast } = setup({ last: '2026-11-26' });
  await c.runNow();
  assert.equal(calls(), 1);
  await c.onForeground();
  assert.equal(calls(), 1);
  advance(FOREGROUND_INTERVAL_MS - 1);
  await c.onForeground();
  assert.equal(calls(), 1);
  advance(2);
  setLast('2026-11-26');
  await c.onForeground();
  assert.equal(calls(), 2);
});

test('INTEG-CATCHUP-03: foreground khi sang ngày mới (last_recurring_run_on khác hôm nay) thì chạy ngay', async () => {
  const { c, calls } = setup({ last: '2026-11-25', today: '2026-11-26' });
  await c.runNow();
  await c.onForeground();
  assert.equal(calls(), 2);
});

test('INTEG-CATCHUP-04: lỗi khi chạy không ném ra ngoài', async () => {
  const c = createCatchUp({ run: async () => { throw new Error('boom'); }, today: () => 'x', getLastRunOn: async () => null, nowMs: () => 0 });
  const orig = console.warn;
  console.warn = () => {};
  try {
    await assert.doesNotReject(c.runNow());
  } finally {
    console.warn = orig;
  }
});

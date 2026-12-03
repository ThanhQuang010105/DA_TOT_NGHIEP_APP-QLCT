import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createClock, createDevClock } from './clock';

const at = (iso: string) => createClock(() => Date.parse(iso));

test('INFRA-CLK-01: đồng hồ cố định 2026-11-26T03:00Z là 10:00 UTC+7, hôm nay 2026-11-26', () => {
  const c = at('2026-11-26T03:00:00.000Z');
  assert.equal(c.now(), '2026-11-26T03:00:00.000Z');
  assert.equal(c.today(), '2026-11-26');
});

test('INFRA-CLK-02: 16:59Z vẫn cùng ngày, 17:00Z sang ngày hôm sau theo giờ Việt Nam', () => {
  assert.equal(at('2026-11-26T16:59:59.999Z').today(), '2026-11-26');
  assert.equal(at('2026-11-26T17:00:00.000Z').today(), '2026-11-27');
});

test('INFRA-CLK-03: qua ranh giới tháng và năm, năm nhuận', () => {
  assert.equal(at('2026-12-31T17:00:00.000Z').today(), '2027-01-01');
  assert.equal(at('2028-02-28T17:30:00.000Z').today(), '2028-02-29');
});

test('INFRA-CLK-04: now() có mili giây, dạng YYYY-MM-DDTHH:MM:SS.sssZ', () => {
  assert.match(at('2026-01-02T03:04:05.006Z').now(), /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
});

test('INFRA-CLOCK-05: đồng hồ dev ghim ngày giả và trả về giờ thật khi bỏ ghim', () => {
  let real = Date.parse('2026-12-01T03:00:00.000Z');
  const c = createDevClock(() => real);
  assert.equal(c.today(), '2026-12-01');
  c.setFixedNow('2026-11-26T03:00:00.000Z');
  assert.equal(c.today(), '2026-11-26');
  assert.equal(c.now(), '2026-11-26T03:00:00.000Z');
  assert.equal(c.fixedNow(), '2026-11-26T03:00:00.000Z');
  real += 86_400_000;
  assert.equal(c.today(), '2026-11-26'); // vẫn ghim
  c.setFixedNow(null);
  assert.equal(c.today(), '2026-12-02');
  assert.equal(c.fixedNow(), null);
});

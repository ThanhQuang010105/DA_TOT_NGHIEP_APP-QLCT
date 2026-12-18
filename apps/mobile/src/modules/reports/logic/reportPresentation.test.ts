import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vnd, type IsoDate } from '@/core/types';
import { fixedClock } from '@/test-support/fakes';
import { fakeTransactionsApi } from '@/test-support/reportData';
import type { Bar, CategorySlice } from '../types';
import { createReportService } from './reportService';
import {
  buildDonutParts,
  buildDrilldownFilter,
  clampReportAnchor,
  formatBarAxisLabel,
  formatBarTooltipRange,
  formatPeriodRangeLabel,
  stepReportAnchor,
} from './reportPresentation';

const D = (s: string) => s as IsoDate;
const slice = (i: number, total: number): CategorySlice => ({
  categoryId: `c${i}`,
  name: `Danh mục ${i}`,
  icon: 'utensils',
  color: '#F57C00',
  archived: false,
  total: vnd(total),
  count: 1,
  percentTenths: 100,
});

test('TC-F05-P01: clampReportAnchor và stepReportAnchor kẹp an toàn tránh INVALID_ANCHOR khi bước tiến vượt today', () => {
  const svc = createReportService({ transactions: fakeTransactionsApi(), clock: fixedClock });
  // Hôm nay Thứ Ba 24/11; đang xem tuần trước neo tại Thứ Sáu 20/11 -> +7 ngày là 27/11 (> 24/11) phải kẹp về 24/11
  assert.equal(stepReportAnchor(svc.shiftAnchor, 'week', D('2026-11-20'), 1, D('2026-11-24')), '2026-11-24');
  // Lùi quá 2000-01-01 được kẹp về 2000-01-01
  assert.equal(clampReportAnchor(D('1999-12-25'), D('2026-11-26')), '2000-01-01');
  // Bước lùi bình thường không bị kẹp
  assert.equal(stepReportAnchor(svc.shiftAnchor, 'month', D('2026-11-26'), -1, D('2026-11-26')), '2026-10-01');
});

test('TC-F05-P02: buildDonutParts giữ nguyên <=8 danh mục và gộp >8 danh mục thành 7 mảng + 1 Còn lại đúng tổng', () => {
  const eight = Array.from({ length: 8 }, (_, i) => slice(i + 1, 100_000));
  const parts8 = buildDonutParts(eight);
  assert.equal(parts8.length, 8);
  assert.ok(parts8.every((p) => !p.isRest && p.id !== null));

  const ten = Array.from({ length: 10 }, (_, i) => slice(i + 1, (10 - i) * 100_000));
  const parts10 = buildDonutParts(ten);
  assert.equal(parts10.length, 8);
  assert.deepEqual(
    parts10.slice(0, 7).map((p) => p.id),
    ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
  );
  assert.deepEqual(parts10[7], { id: null, color: null, value: 300_000 + 200_000 + 100_000, isRest: true });
  const sumParts = parts10.reduce((s, p) => s + p.value, 0);
  const sumSlices = ten.reduce((s, x) => s + x.total, 0);
  assert.equal(sumParts, sumSlices);
});

test('TC-F05-P03: formatPeriodRangeLabel, formatBarAxisLabel và formatBarTooltipRange đúng định dạng BR-F05-13', () => {
  assert.equal(formatPeriodRangeLabel('week', { from: D('2026-11-23'), to: D('2026-11-29') }), '23/11 – 29/11/2026');
  assert.equal(formatPeriodRangeLabel('month', { from: D('2026-11-01'), to: D('2026-11-30') }), 'Tháng 11/2026');
  assert.equal(formatPeriodRangeLabel('year', { from: D('2026-01-01'), to: D('2026-12-31') }), 'Năm 2026');

  const dayBar: Bar = { from: D('2026-11-26'), to: D('2026-11-26'), income: vnd(0), expense: vnd(1_400_000) };
  const weekSegBar: Bar = { from: D('2026-11-02'), to: D('2026-11-08'), income: vnd(15_000_000), expense: vnd(1_000_000) };
  const monthBar: Bar = { from: D('2026-11-01'), to: D('2026-11-30'), income: vnd(17_000_000), expense: vnd(3_900_000) };

  assert.equal(formatBarAxisLabel('week', dayBar, 3), 'T5');
  assert.equal(formatBarAxisLabel('week', dayBar, 6), 'CN');
  assert.equal(formatBarAxisLabel('month', weekSegBar, 1), '02–08');
  assert.equal(formatBarAxisLabel('month', dayBar, 0), '26');
  assert.equal(formatBarAxisLabel('year', monthBar, 10), 'T11');

  assert.equal(formatBarTooltipRange('week', dayBar), '26/11/2026');
  assert.equal(formatBarTooltipRange('month', weekSegBar), '02/11 – 08/11/2026');
  assert.equal(formatBarTooltipRange('year', monthBar), 'Tháng 11/2026');
});

test('TC-F05-P04: buildDrilldownFilter sinh bộ lọc chính xác cho thẻ tổng, danh mục và đoạn cột', () => {
  const range = { from: D('2026-11-01'), to: D('2026-11-30') };
  assert.deepEqual(buildDrilldownFilter(range, { kind: 'expense', categoryId: 'cat_food' }), {
    from: '2026-11-01',
    to: '2026-11-30',
    kinds: ['expense'],
    categoryId: 'cat_food',
  });
  assert.deepEqual(buildDrilldownFilter(range, { kind: 'income' }), {
    from: '2026-11-01',
    to: '2026-11-30',
    kinds: ['income'],
  });
  assert.deepEqual(buildDrilldownFilter(range), {
    from: '2026-11-01',
    to: '2026-11-30',
    kinds: ['expense', 'income'],
  });
});

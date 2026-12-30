import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateReceiptPredictions,
  formatBenchmarkMarkdown,
  isMerchantNormalizedMatch,
  type ReceiptGroundTruthItem,
  type ReceiptPredictionItem,
} from './benchmarkMetrics';

const TRUTH: ReceiptGroundTruthItem[] = [
  {
    id: 'R01',
    imageFile: 'r01.jpg',
    source: 'receipt_image',
    kind: 'expense',
    amountVnd: 77_000,
    occurredOn: '2026-12-29',
    merchantName: 'Highlands Coffee',
    categoryCode: 'food',
  },
  {
    id: 'R02',
    imageFile: 'r02.jpg',
    source: 'screenshot_image',
    kind: 'expense',
    amountVnd: 150_000,
    occurredOn: '2026-12-30',
    merchantName: 'Petrolimex',
    categoryCode: 'transport',
  },
];

test('BENCH-01: isMerchantNormalizedMatch so khớp không phân biệt dấu và tên chi nhánh', () => {
  assert.equal(isMerchantNormalizedMatch('Phở Thìn', 'PHO THIN 13 LO DUC'), true);
  assert.equal(isMerchantNormalizedMatch('Highlands Coffee', 'highlands coffee'), true);
  assert.equal(isMerchantNormalizedMatch('Highlands Coffee', 'Phuc Long'), false);
});

test('BENCH-02: evaluateReceiptPredictions tính đúng tỷ lệ khớp từng trường và p50/p95', () => {
  const preds: ReceiptPredictionItem[] = [
    {
      id: 'R01',
      ok: true,
      amountVnd: 77_000,
      occurredOn: '2026-12-29',
      merchantName: 'HIGHLANDS COFFEE NGUYEN HUE',
      categoryCode: 'food',
      latencyMs: 900,
    },
    {
      id: 'R02',
      ok: true,
      amountVnd: 150_000,
      occurredOn: '2026-12-28', // sai ngày
      merchantName: 'Petrolimex',
      categoryCode: 'other_expense', // sai danh mục
      latencyMs: 1400,
    },
  ];
  const s = evaluateReceiptPredictions(TRUTH, preds);
  assert.equal(s.total, 2);
  assert.equal(s.succeeded, 2);
  assert.equal(s.amountRate, 1);
  assert.equal(s.dateRate, 0.5);
  assert.equal(s.merchantRate, 1);
  assert.equal(s.categoryRate, 0.5);
  assert.equal(s.latencyP50Ms, 900);
  assert.equal(s.latencyP95Ms, 1400);
});

test('BENCH-03: formatBenchmarkMarkdown sinh bảng Markdown hợp lệ kèm trạng thái Đạt/Chưa đạt', () => {
  const preds: ReceiptPredictionItem[] = [
    { id: 'R01', ok: true, amountVnd: 77_000, occurredOn: '2026-12-29', merchantName: 'Highlands Coffee', categoryCode: 'food', latencyMs: 850 },
    { id: 'R02', ok: true, amountVnd: 150_000, occurredOn: '2026-12-30', merchantName: 'Petrolimex', categoryCode: 'transport', latencyMs: 1120 },
  ];
  const md = formatBenchmarkMarkdown('Gemini 3.5 Flash-Lite', evaluateReceiptPredictions(TRUTH, preds));
  assert.equal(md.includes('100.0%'), true);
  assert.equal(md.includes('Đạt'), true);
  assert.equal(md.includes('p50: **850 ms**'), true);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { budgetLevel, budgetPace, budgetPercent, formatBudgetNotice, summarizeBudgets } from './budget';
import type { IsoDate } from './types';

const L = 3_000_000;

const pct: [string, number, number][] = [
  ['TC-F04-10', 0, 0],
  ['TC-F04-11', 2_999_999, 99],
  ['TC-F04-12', 3_000_000, 100],
  ['TC-F04-13', 3_750_000, 125],
  ['TC-F04-14', 2_550_000, 85],
];
for (const [tc, spent, want] of pct) {
  test(`${tc}: budgetPercent(${spent}, ${L})`, () => assert.equal(budgetPercent(spent, L), want));
}

const lvl: [string, number, number, 'warn' | 'over' | null][] = [
  ['TC-F04-15', 2_399_999, L, null],
  ['TC-F04-16', 2_400_000, L, 'warn'],
  ['TC-F04-17', 3_000_000, L, 'warn'],
  ['TC-F04-18', 3_000_001, L, 'over'],
  ['TC-F04-19', 0, L, null],
  ['TC-F04-20', 1, 1, 'warn'],
  ['TC-F04-21', 2, 1, 'over'],
  ['TC-F04-22', 79_999_999_999, 99_999_999_999, null],
];
for (const [tc, spent, limit, want] of lvl) {
  test(`${tc}: budgetLevel(${spent}, ${limit})`, () => assert.equal(budgetLevel(spent, limit), want));
}

test('TC-F04-23: formatBudgetNotice warn tháng đúng BR-F04-15', () => {
  assert.deepEqual(
    formatBudgetNotice({
      level: 'warn',
      categoryName: 'Ăn uống',
      period: 'month',
      spent: 2_550_000,
      limit: 3_000_000,
      percent: 85,
    }),
    {
      title: 'Ngân sách Ăn uống',
      body: 'Đã dùng 85% (2.550.000đ/3.000.000đ) trong tháng này.',
    },
  );
});

test('TC-F04-24: formatBudgetNotice over tháng đúng BR-F04-15', () => {
  assert.deepEqual(
    formatBudgetNotice({
      level: 'over',
      categoryName: 'Ăn uống',
      period: 'month',
      spent: 3_300_000,
      limit: 3_000_000,
      percent: 110,
    }),
    {
      title: 'Ngân sách Ăn uống',
      body: 'Đã vượt hạn mức: 3.300.000đ/3.000.000đ (110%) trong tháng này.',
    },
  );
});

test('TC-F04-25: formatBudgetNotice warn tuần dùng "tuần này"', () => {
  assert.deepEqual(
    formatBudgetNotice({
      level: 'warn',
      categoryName: 'Di chuyển',
      period: 'week',
      spent: 400_000,
      limit: 500_000,
      percent: 80,
    }),
    {
      title: 'Ngân sách Di chuyển',
      body: 'Đã dùng 80% (400.000đ/500.000đ) trong tuần này.',
    },
  );
});

test('TC-F04-26: budgetPace phát hiện chi nhanh hơn tiến độ thời gian', () => {
  const start = '2026-11-01' as IsoDate;
  const end = '2026-11-30' as IsoDate;
  // Ngày 10/30 = 33% thời gian; đã chi 55% → fast = true
  assert.deepEqual(budgetPace(55, start, end, '2026-11-10' as IsoDate), { elapsedPercent: 33, fast: true });
  // Ngày 10/30 = 33% thời gian; đã chi 40% → chưa vượt ngưỡng +15% → fast = false
  assert.deepEqual(budgetPace(40, start, end, '2026-11-10' as IsoDate), { elapsedPercent: 33, fast: false });
  // Ngày 1/30 = 3% thời gian; đã chi 20% (< 25%) → tránh nhiễu đầu kỳ → fast = false
  assert.deepEqual(budgetPace(20, start, end, '2026-11-01' as IsoDate), { elapsedPercent: 3, fast: false });
});

test('TC-F04-27: summarizeBudgets tính đúng tổng và đếm trạng thái', () => {
  assert.deepEqual(
    summarizeBudgets([
      { spent: 1_000_000, limitAmount: 2_000_000, level: null },
      { spent: 850_000, limitAmount: 1_000_000, level: 'warn' },
      { spent: 1_200_000, limitAmount: 1_000_000, level: 'over' },
    ]),
    {
      totalSpent: 3_050_000,
      totalLimit: 4_000_000,
      overallPercent: 76,
      safeCount: 1,
      warnCount: 1,
      overCount: 1,
    },
  );
});

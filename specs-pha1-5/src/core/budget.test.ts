import { test } from 'node:test';
import assert from 'node:assert/strict';
import { budgetLevel, budgetPercent } from './budget';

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

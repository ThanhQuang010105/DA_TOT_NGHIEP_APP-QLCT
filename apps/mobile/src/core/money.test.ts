import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBalance,
  computeTotal,
  formatSignedVnd,
  formatTenths,
  formatVnd,
  parseAmountText,
  percentChange,
  percentTenths,
  validateAmount,
  validateInitialBalance,
} from './money';
import { vnd } from './types';

type Row<A extends unknown[], R> = [tc: string, args: A, expected: R];

function table<A extends unknown[], R>(fn: (...a: A) => R, rows: Row<A, R>[]) {
  for (const [tc, args, expected] of rows) {
    test(`${tc}: ${fn.name}(${args.map((a) => JSON.stringify(a)).join(', ')})`, () => {
      assert.deepEqual(fn(...args), expected);
    });
  }
}

// parseAmountText: F01 12.1 và GLB-09..14
table(parseAmountText, [
  ['TC-F01-01', ['50.000'], 50000],
  ['TC-F01-02', ['50,000'], 50000],
  ['TC-F01-03', [''], null],
  ['TC-F01-04', ['abc'], null],
  ['TC-F01-05', ['007'], 7],
  ['TC-F01-06', ['0'], 0],
  ['TC-F01-07', ['100000000000'], 100000000000],
  ['TC-GLB-10', ['007'], 7],
  ['TC-GLB-11', ['0'], 0],
  ['TC-GLB-12', ['abc'], null],
  ['TC-GLB-13', [''], null],
  ['TC-GLB-14', ['100000000000'], 100000000000],
]);
test('TC-GLB-09: parseAmountText "50.000" và "50,000" cùng cho 50000', () => {
  assert.equal(parseAmountText('50.000'), 50000);
  assert.equal(parseAmountText('50,000'), 50000);
});

// validateAmount
const code = (n: number | null) => validateAmount(n)?.code ?? null;
test('TC-F01-08: validateAmount(null)', () => assert.equal(code(null), 'AMOUNT_REQUIRED'));
test('TC-F01-09: validateAmount(0)', () => assert.equal(code(0), 'AMOUNT_NOT_POSITIVE'));
test('TC-F01-10: validateAmount(1)', () => assert.equal(validateAmount(1), null));
test('TC-F01-11: validateAmount(99999999999)', () => assert.equal(validateAmount(99999999999), null));
test('TC-F01-12: validateAmount(100000000000)', () => assert.equal(code(100000000000), 'AMOUNT_TOO_LARGE'));

// formatVnd
table(formatVnd, [
  ['TC-F01-13', [1234567], '1.234.567đ'],
  ['TC-F01-14', [0], '0đ'],
  ['TC-F01-15', [999], '999đ'],
  ['TC-F01-16', [1000], '1.000đ'],
  ['TC-F01-17', [-150000], '-150.000đ'],
  ['TC-F01-18', [99999999999], '99.999.999.999đ'],
  ['TC-GLB-01', [1234567], '1.234.567đ'],
  ['TC-GLB-02', [0], '0đ'],
  ['TC-GLB-03', [-100000], '-100.000đ'],
  ['TC-GLB-04', [999], '999đ'],
  ['TC-GLB-05', [99999999999], '99.999.999.999đ'],
]);

table(formatSignedVnd, [
  ['TC-F01-19', ['expense', 50000], '-50.000đ'],
  ['TC-F01-20', ['income', 8000000], '+8.000.000đ'],
  ['TC-GLB-06', ['expense', 50000], '-50.000đ'],
  ['TC-GLB-07', ['income', 8000000], '+8.000.000đ'],
  ['TC-GLB-08', ['transfer_out', 1000000], '-1.000.000đ'],
]);

table(formatTenths, [
  ['TC-GLB-22', [615], '61,5%'],
  ['TC-GLB-23', [1000], '100,0%'],
  ['TC-GLB-24', [77], '7,7%'],
]);

// F03 12.1
const flow = (income: number, expense: number, transferIn: number, transferOut: number) => ({
  income, expense, transferIn, transferOut,
});
table(computeBalance, [
  ['TC-F03-01', [1_000_000, flow(0, 50_000, 1_000_000, 0)], 1_950_000],
  ['TC-F03-02', [5_000_000, flow(8_000_000, 0, 0, 1_000_000)], 12_000_000],
  ['TC-F03-03', [0, flow(0, 100_000, 0, 0)], -100_000],
  ['TC-F03-04', [0, flow(0, 0, 0, 0)], 0],
  ['TC-F03-05', [99_999_999_999, flow(99_999_999_999, 0, 0, 0)], 199_999_999_998],
]);
table(computeTotal, [
  ['TC-F03-06', [[{ balance: 1_950_000 }, { balance: 12_000_000 }]], 13_950_000],
  ['TC-F03-07', [[]], 0],
  ['TC-F03-08', [[{ balance: 1_000_000 }, { balance: -100_000 }]], 900_000],
]);
table(validateInitialBalance, [
  ['TC-F03-09', [null], null],
  ['TC-F03-10', [0], null],
  ['TC-F03-11', [99999999999], null],
  ['TC-F03-12', [100000000000], 'WALLET_BALANCE_TOO_LARGE'],
  ['TC-F03-13', [-1], 'WALLET_BALANCE_INVALID'],
  ['TC-F03-14', [1.5], 'WALLET_BALANCE_INVALID'],
]);

// F05 12.2
table(percentChange, [
  ['TC-F05-07', [1_500_000, 1_000_000], 50],
  ['TC-F05-08', [1_005_000, 1_000_000], 1],
  ['TC-F05-09', [1_004_999, 1_000_000], 0],
  ['TC-F05-10', [500_000, 1_000_000], -50],
  ['TC-F05-11', [0, 1_000_000], -100],
  ['TC-F05-12', [5, 0], null],
  ['TC-F05-13', [0, 0], null],
  ['TC-F05-14', [995_000, 1_000_000], -1],
  ['TC-F05-15', [3_900_000, 3_000_000], 30],
  ['TC-F05-16', [17_000_000, 15_000_000], 13],
  ['TC-F05-17', [1_400_000, 700_000], 100],
]);
table(percentTenths, [
  ['TC-F05-18', [2_400_000, 3_900_000], 615],
  ['TC-F05-19', [700_000, 3_900_000], 179],
  ['TC-F05-20', [500_000, 3_900_000], 128],
  ['TC-F05-21', [300_000, 3_900_000], 77],
  ['TC-F05-22', [1, 3], 333],
  ['TC-F05-23', [2, 3], 667],
  ['TC-F05-24', [5, 5], 1000],
]);

// Hỗ trợ: vnd()
test('vnd(): chấp nhận số nguyên, ném RangeError với số thực', () => {
  assert.equal(vnd(5), 5);
  assert.throws(() => vnd(1.5), RangeError);
});

import { formatAmountDigits } from './money';
test('CORE-MONEY-01: formatAmountDigits có dấu chấm ngăn nghìn, không hậu tố', () => {
  assert.equal(formatAmountDigits(1234567), '1.234.567');
  assert.equal(formatAmountDigits(0), '0');
  assert.equal(formatAmountDigits(999), '999');
});

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays } from '@/core/date';
import type { IdGenerator, IsoDate, Result } from '@/core/types';
import { composeApp, type AppServices } from '@/config/composition';
import { clockAt } from '@/test-support/fakes';
import { openMigratedMemoryDb, type TestDb } from '@/test-support/sqlite';

const D = (s: string) => s as IsoDate;
const SEED_DEMO_PATH = resolve(__dirname, '../../../docs/specs/seed/seed-demo.sql');

const valOf = <T,>(r: Result<T>): T => {
  assert.equal(r.ok, true, JSON.stringify(r));
  return (r as { ok: true; value: T }).value;
};

async function setupSeededApp(): Promise<{ db: TestDb; app: AppServices }> {
  const db = await openMigratedMemoryDb();
  const seedSql = readFileSync(SEED_DEMO_PATH, 'utf8');
  await db.execAsync(seedSql);

  let seq = 0;
  const ids: IdGenerator = { next: () => `seed_gen_${++seq}` };
  const app = composeApp({
    db,
    clock: clockAt('2026-11-26T03:00:00.000Z'),
    ids,
  });
  return { db, app };
}

test('SEED-01: nạp seed-demo.sql khớp toàn bộ số liệu 21-seed-and-demo.md §3.1, §3.2 và §3.3', async () => {
  const { db, app } = await setupSeededApp();

  // Kiểm tra nhanh số dòng sau khi nạp (§4)
  const txCount = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM transactions');
  const deletedTxCount = await db.getFirstAsync<{ c: number }>(
    'SELECT COUNT(*) AS c FROM transactions WHERE deleted_at IS NOT NULL',
  );
  const walletCount = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM wallets');
  const ruleCount = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM recurring_rules');
  assert.equal(txCount?.c, 14);
  assert.equal(deletedTxCount?.c, 1);
  assert.equal(walletCount?.c, 3);
  assert.equal(ruleCount?.c, 3);

  // §3.1 Trước lần chạy bù định kỳ đầu tiên
  const balBefore = await app.balances.getWalletBalances();
  assert.equal(balBefore.total, 33_600_000);
  assert.deepEqual(
    Object.fromEntries(balBefore.items.map((w) => [w.walletId, w.balance])),
    {
      w_cash: 500_000,
      w_vcb: 32_800_000,
      w_momo: 300_000,
    },
  );

  const reportBefore = valOf(await app.reports.getReport({ period: 'month', anchor: D('2026-11-26') }));
  assert.deepEqual(reportBefore.totals, {
    income: 17_000_000,
    expense: 3_900_000,
    net: 13_100_000,
  });
  assert.deepEqual(reportBefore.previousTotals, {
    income: 15_000_000,
    expense: 3_000_000,
    net: 12_000_000,
  });
  assert.equal(reportBefore.change.expense.percent, 30);
  assert.equal(reportBefore.change.income.percent, 13);

  assert.deepEqual(
    reportBefore.expenseSlices.map((s) => ({
      categoryId: s.categoryId,
      total: s.total,
      percentTenths: s.percentTenths,
    })),
    [
      { categoryId: 'cat_food', total: 2_400_000, percentTenths: 615 },
      { categoryId: 'cat_entertainment', total: 700_000, percentTenths: 179 },
      { categoryId: 'cat_utilities', total: 500_000, percentTenths: 128 },
      { categoryId: 'cat_transport', total: 300_000, percentTenths: 77 },
    ],
  );

  const budgetsBefore = await app.budgets.list();
  const byBudgetId = Object.fromEntries(budgetsBefore.map((b) => [b.budget.id, b]));
  assert.equal(byBudgetId.b_food.spent, 2_400_000);
  assert.equal(byBudgetId.b_food.percent, 80);
  assert.equal(byBudgetId.b_food.level, 'warn');

  assert.equal(byBudgetId.b_ent.spent, 700_000);
  assert.equal(byBudgetId.b_ent.percent, 140);
  assert.equal(byBudgetId.b_ent.level, 'over');

  assert.equal(byBudgetId.b_trans.spent, 300_000);
  assert.equal(byBudgetId.b_trans.percent, 50);
  assert.equal(byBudgetId.b_trans.level, null);

  const goalsBefore = await app.goals.list();
  const byGoalId = Object.fromEntries(goalsBefore.map((g) => [g.goal.id, g]));
  assert.equal(byGoalId.g_laptop.saved, 6_000_000);
  assert.equal(byGoalId.g_laptop.percent, 20);
  assert.equal(byGoalId.g_laptop.periodsLeft, 6);
  assert.equal(byGoalId.g_laptop.requiredPerPeriod, 4_000_000);
  assert.equal(byGoalId.g_laptop.status, 'active');

  assert.equal(byGoalId.g_dalat.saved, 1_500_000);
  assert.equal(byGoalId.g_dalat.percent, 30);
  assert.equal(byGoalId.g_dalat.periodsLeft, 3);
  assert.equal(byGoalId.g_dalat.requiredPerPeriod, 1_166_667);
  assert.equal(byGoalId.g_dalat.status, 'active');

  assert.equal(byGoalId.g_bike.saved, 2_000_000);
  assert.equal(byGoalId.g_bike.percent, 100);
  assert.equal(byGoalId.g_bike.status, 'achieved');

  // §3.2 Sau lần mở app đầu tiên (chạy bù định kỳ r_nflx)
  await app.runStartupTasks();

  const reportAfterCatchUp = valOf(await app.reports.getReport({ period: 'month', anchor: D('2026-11-26') }));
  assert.equal(reportAfterCatchUp.totals.expense, 4_080_000);
  assert.equal(reportAfterCatchUp.totals.income, 17_000_000);
  assert.equal(reportAfterCatchUp.totals.net, 12_920_000);

  const entBudgetAfter = valOf(await app.budgets.get('b_ent'));
  assert.equal(entBudgetAfter.spent, 880_000);
  assert.equal(entBudgetAfter.percent, 176);
  assert.equal(entBudgetAfter.level, 'over');

  const balAfterCatchUp = await app.balances.getWalletBalances();
  assert.equal(balAfterCatchUp.total, 33_420_000);
  assert.equal(balAfterCatchUp.items.find((w) => w.walletId === 'w_vcb')?.balance, 32_620_000);

  const nflxRule = valOf(await app.recurring.get('r_nflx'));
  assert.equal(nflxRule.rule.nextDueOn, '2026-12-25');

  const txCountAfterFirst = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM transactions');
  assert.equal(txCountAfterFirst?.c, 15);

  // Mở app lần hai ngay sau đó -> không sinh thêm giao dịch
  await app.runStartupTasks();
  const txCountAfterSecond = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM transactions');
  assert.equal(txCountAfterSecond?.c, 15);
  assert.equal((await app.balances.getWalletBalances()).total, 33_420_000);

  // §3.3 Sau khi bấm "Đã trả" cho r_rent
  const paidRes = valOf(await app.recurring.confirmPaid('r_rent'));
  assert.ok(paidRes.transactionId);
  const paidTx = valOf(await app.transactions.get(paidRes.transactionId!));
  assert.equal(paidTx.transaction.kind, 'expense');
  assert.equal(paidTx.transaction.amount, 3_000_000);
  assert.equal(paidTx.transaction.occurredOn, '2026-11-26');
  assert.equal(paidTx.transaction.source, 'recurring');
  assert.equal(paidTx.transaction.recurringDueOn, '2026-11-28');

  const reportAfterPaid = valOf(await app.reports.getReport({ period: 'month', anchor: D('2026-11-26') }));
  assert.equal(reportAfterPaid.totals.expense, 7_080_000);

  const rentAfterPaid = valOf(await app.recurring.get('r_rent'));
  assert.equal(rentAfterPaid.rule.nextDueOn, '2026-12-28');
});

test('PERF-01: REQ-NFR-05 sinh 10.000 giao dịch xác định (gen-perf.py LCG) và kiểm đối soát SQL + độ trễ', async () => {
  const { db, app } = await setupSeededApp();

  // Bám sát bộ sinh LCG trong docs/specs/seed/gen-perf.py (dùng BigInt tránh tràn số 53-bit của JS)
  let seed = 12345n;
  const rnd = (): number => {
    seed = (seed * 1103515245n + 12345n) & 0x7fffffffn;
    return Number(seed);
  };

  const wallets = ['w_cash', 'w_vcb', 'w_momo'] as const;
  const exp = [
    'cat_food',
    'cat_transport',
    'cat_housing',
    'cat_utilities',
    'cat_shopping',
    'cat_entertainment',
    'cat_health',
    'cat_education',
    'cat_gifts',
    'cat_other_expense',
  ] as const;
  const inc = [
    'cat_salary',
    'cat_bonus',
    'cat_side_income',
    'cat_allowance',
    'cat_investment',
    'cat_other_income',
  ] as const;
  const start = D('2025-01-01');
  const span = 694; // 2025-01-01 .. 2026-11-25 gồm cả hai đầu (365 + 329 = 694 ngày)
  const nowTs = '2026-11-26T03:00:00.000Z';

  const insertStart = performance.now();
  await db.withTransactionAsync(async () => {
    const stmt = db.raw.prepare(
      'INSERT INTO transactions(id,kind,wallet_id,category_id,amount,occurred_on,note,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)',
    );
    for (let i = 0; i < 10_000; i++) {
      const occurredOn = addDays(start, rnd() % span);
      const isIncome = rnd() % 10 === 0;
      const cat = isIncome ? inc[rnd() % 6] : exp[rnd() % 10];
      const amount = (1 + (rnd() % 400)) * 1000 * (isIncome ? 10 : 1);
      const walletId = wallets[rnd() % 3];
      const kind = isIncome ? 'income' : 'expense';
      const id = `perf_${String(i).padStart(5, '0')}`;
      stmt.run(id, kind, walletId, cat, amount, occurredOn, `Giao dịch thử ${i}`, nowTs, nowTs);
    }
  });
  const insertMs = performance.now() - insertStart;

  const totalRows = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM transactions');
  assert.equal(totalRows?.c, 10_014);

  const tListStart = performance.now();
  const page = valOf(await app.transactions.list({}, null));
  const listMs = performance.now() - tListStart;
  assert.ok(page.items.length > 0 && page.items.length <= 50);
  assert.ok(page.nextCursor !== null);

  const tReportStart = performance.now();
  const report = valOf(await app.reports.getReport({ period: 'month', anchor: D('2026-11-26') }));
  const reportMs = performance.now() - tReportStart;

  const tBalancesStart = performance.now();
  const balances = await app.balances.getWalletBalances();
  const balancesMs = performance.now() - tBalancesStart;

  const tBudgetsStart = performance.now();
  const budgets = await app.budgets.list();
  const budgetsMs = performance.now() - tBudgetsStart;

  // Đối chiếu từng đồng với SQL SUM trực tiếp
  const rawNov = await db.getFirstAsync<{ inc: number; exp: number }>(
    `SELECT
       COALESCE(SUM(CASE WHEN kind = 'income' THEN amount ELSE 0 END), 0) AS inc,
       COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount ELSE 0 END), 0) AS exp
     FROM transactions
     WHERE deleted_at IS NULL AND occurred_on BETWEEN '2026-11-01' AND '2026-11-30'`,
  );
  assert.equal(report.totals.income, rawNov?.inc ?? 0);
  assert.equal(report.totals.expense, rawNov?.exp ?? 0);

  const rawWallets = await db.getAllAsync<{ id: string; bal: number }>(
    `SELECT w.id AS id,
       w.initial_balance + COALESCE(SUM(
         CASE
           WHEN t.deleted_at IS NOT NULL THEN 0
           WHEN t.kind IN ('income', 'transfer_in') THEN t.amount
           WHEN t.kind IN ('expense', 'transfer_out') THEN -t.amount
           ELSE 0
         END
       ), 0) AS bal
     FROM wallets w
     LEFT JOIN transactions t ON t.wallet_id = w.id
     WHERE w.archived_at IS NULL
     GROUP BY w.id`,
  );
  const rawWalletMap = Object.fromEntries(rawWallets.map((r) => [r.id, r.bal]));
  assert.deepEqual(
    Object.fromEntries(balances.items.map((i) => [i.walletId, i.balance])),
    rawWalletMap,
  );
  assert.equal(
    balances.total,
    Object.values(rawWalletMap).reduce((s, v) => s + v, 0),
  );

  for (const b of budgets) {
    const rawSpent = await db.getFirstAsync<{ s: number }>(
      `SELECT COALESCE(SUM(amount), 0) AS s
       FROM transactions
       WHERE deleted_at IS NULL AND kind = 'expense'
         AND category_id = ? AND occurred_on BETWEEN '2026-11-01' AND '2026-11-30'`,
      [b.budget.categoryId],
    );
    assert.equal(b.spent, rawSpent?.s ?? 0);
  }

  // Ngưỡng hiệu năng (< 2000ms kể cả trên CI chậm)
  assert.ok(insertMs < 2000, `Insert 10k rows took ${insertMs.toFixed(1)}ms`);
  assert.ok(listMs < 2000, `transactions.list took ${listMs.toFixed(1)}ms`);
  assert.ok(reportMs < 2000, `reports.getReport took ${reportMs.toFixed(1)}ms`);
  assert.ok(balancesMs < 2000, `balances.getWalletBalances took ${balancesMs.toFixed(1)}ms`);
  assert.ok(budgetsMs < 2000, `budgets.list took ${budgetsMs.toFixed(1)}ms`);
});

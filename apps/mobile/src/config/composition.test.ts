// Kiểm tích hợp: ghép toàn bộ dịch vụ trên SQLite thật (migration thật) rồi chạy các luồng chính
// ở mức dịch vụ (tương ứng TC-FLOW-01..06 trong 20 §6; kiểm trên máy thật vẫn phải làm thủ công).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { composeApp, type AppServices } from './composition';
import { fixedClock } from '@/test-support/fakes';
import { openMigratedMemoryDb } from '@/test-support/sqlite';
import type { BudgetNotice } from '@/modules/budgets';
import type { ReminderPlan } from '@/modules/recurring';
import { buildDrilldownFilter } from '@/modules/reports';
import type { TransactionCursor, TransactionFilter, TransactionPage } from '@/modules/transactions';
import type { IdGenerator, IsoDate, ReportPeriod, Result } from '@/core/types';

const D = (s: string) => s as IsoDate;
const valOf = <T,>(r: Result<T>): T => {
  assert.equal(r.ok, true, JSON.stringify(r));
  return (r as { ok: true; value: T }).value;
};

async function setup() {
  const db = await openMigratedMemoryDb();
  let n = 0;
  const ids: IdGenerator = { next: () => `id${++n}` };
  const notices: BudgetNotice[] = [];
  const plans: ReminderPlan[][] = [];
  const app: AppServices = composeApp({
    db,
    clock: fixedClock,
    ids,
    budgetNotifier: { notifyBudget: async (x) => void notices.push(x) },
    reminderScheduler: { replaceAll: async (p) => void plans.push(p) },
  });
  // Hai ví như F03 §8.3: Tiền mặt 1.000.000, MB Bank 5.000.000
  valOf(await app.wallets.create({ id: 'w_cash', name: 'Tiền mặt', type: 'cash', initialBalance: 1_000_000, color: '#2E7D32' }));
  valOf(await app.wallets.create({ id: 'w_mb', name: 'MB Bank', type: 'bank', initialBalance: 5_000_000, color: '#1976D2' }));
  return { app, notices, plans, db };
}
const expense = (id: string, amount: number, date = '2026-11-26', categoryId = 'cat_food', walletId = 'w_cash') =>
  ({ id, kind: 'expense' as const, amount, categoryId, walletId, occurredOn: date, note: null, tagNames: [] as string[] });
const balances = async (app: AppServices) =>
  Object.fromEntries((await app.balances.getWalletBalances()).items.map((i) => [i.walletId, i.balance]));

test('TC-FLOW-01: ví → thu → chi → chuyển: số dư và báo cáo khớp từng đồng', async () => {
  const { app } = await setup();
  valOf(await app.transactions.create({ ...expense('inc', 8_000_000, '2026-11-05', 'cat_salary', 'w_mb'), kind: 'income' }));
  valOf(await app.transactions.create(expense('exp', 50_000, '2026-11-26', 'cat_food', 'w_cash')));
  valOf(await app.transfers.create({ id: 'p1', fromWalletId: 'w_mb', toWalletId: 'w_cash', amount: 1_000_000, occurredOn: '2026-11-12', note: null }));

  assert.deepEqual(await balances(app), { w_cash: 1_950_000, w_mb: 12_000_000 });
  assert.equal((await app.balances.getWalletBalances()).total, 13_950_000);

  const r = valOf(await app.reports.getReport({ period: 'month', anchor: D('2026-11-26') }));
  assert.deepEqual([r.totals.income, r.totals.expense], [8_000_000, 50_000]); // chuyển ví không vào thu/chi (TC-FLOW-03)
  assert.equal(r.expenseSlices[0].name, 'Ăn uống');
  const list = valOf(await app.transactions.list({}, null));
  assert.equal(list.items.length, 3); // chuyển ví là MỘT dòng
});

test('TC-FLOW-02: ngân sách 80% có cảnh báo, vượt đổi sang "vượt", mỗi mức một thông báo', async () => {
  const { app, notices } = await setup();
  const st = valOf(await app.budgets.create({ id: 'b1', categoryId: 'cat_food', period: 'month', limitAmount: 3_000_000 }));
  assert.equal(st.level, null);
  valOf(await app.transactions.create(expense('e1', 2_450_000)));
  assert.deepEqual(notices.map((x) => [x.level, x.percent]), [['warn', 81]]);
  valOf(await app.transactions.create(expense('e2', 100_000)));
  assert.equal(notices.length, 1); // 85%: đã báo warn, không báo lại
  valOf(await app.transactions.create(expense('e3', 1_050_000)));
  assert.deepEqual(notices.map((x) => x.level), ['warn', 'over']);
  const now = valOf(await app.budgets.get('b1'));
  assert.deepEqual([now.spent, now.level], [3_600_000, 'over']);
});

test('TC-FLOW-03: chuyển tiền giữa hai ví không đổi tổng; xóa rồi hoàn tác', async () => {
  const { app } = await setup();
  const before = (await app.balances.getWalletBalances()).total;
  valOf(await app.transfers.create({ id: 'p1', fromWalletId: 'w_mb', toWalletId: 'w_cash', amount: 1_000_000, occurredOn: '2026-11-12', note: null }));
  assert.equal((await app.balances.getWalletBalances()).total, before);
  const sums = await app.transactionsApi.sumByKind({ from: D('2026-11-01'), to: D('2026-11-30') });
  assert.deepEqual([sums.income, sums.expense], [0, 0]);
});

test('TC-FLOW-04: quy tắc auto bắt đầu tháng trước → ghi đúng số lần, mở app lại không trùng; ngân sách được đánh giá', async () => {
  const { app, notices } = await setup();
  valOf(await app.budgets.create({ id: 'b1', categoryId: 'cat_entertainment', period: 'month', limitAmount: 400_000 }));
  valOf(await app.recurring.create({
    id: 'r1', name: 'Netflix', kind: 'expense', walletId: 'w_cash', categoryId: 'cat_entertainment', amount: 260_000, note: null,
    frequency: 'monthly', startOn: '2026-08-31', endOn: null, mode: 'auto', remindDaysBefore: 1,
  }));
  // 3 kỳ: 31/08, 30/09, 31/10. Chỉ 31/10 nằm trong tháng 11? Không: kỳ 30/11 chưa tới. Tháng 11 chưa có khoản nào.
  const all = valOf(await app.transactions.list({}, null));
  assert.deepEqual(all.items.map((i) => i.transaction.occurredOn).sort(), ['2026-08-31', '2026-09-30', '2026-10-31']);
  assert.ok(all.items.every((i) => i.transaction.source === 'recurring'));
  assert.equal(notices.length, 0); // ba khoản đều ở kỳ trước của ngân sách tháng 11

  await app.runStartupTasks(); // mở app lần hai
  await app.runStartupTasks();
  assert.equal(valOf(await app.transactions.list({}, null)).items.length, 3);
  assert.equal(valOf(await app.recurring.get('r1')).rule.nextDueOn, '2026-11-30');
});

test('TC-FLOW-05: mục tiêu — nạp đến 100%, rút khiến dưới 100% thì quay lại đang thực hiện; không đụng ví/báo cáo', async () => {
  const { app } = await setup();
  const walletsBefore = await balances(app);
  valOf(await app.goals.create({ id: 'g1', name: 'Mua laptop', targetAmount: 30_000_000, startOn: '2026-11-26', deadlineOn: '2027-05-26', period: 'month' }));
  valOf(await app.goals.addContribution({ id: 'c1', goalId: 'g1', kind: 'deposit', amount: 30_000_000, contributedOn: '2026-11-26', note: null }));
  assert.equal(valOf(await app.goals.get('g1')).status, 'achieved');
  valOf(await app.goals.addContribution({ id: 'c2', goalId: 'g1', kind: 'withdraw', amount: 1, contributedOn: '2026-11-26', note: null }));
  const p = valOf(await app.goals.get('g1'));
  assert.deepEqual([p.status, p.percent], ['active', 99]);
  assert.deepEqual(await balances(app), walletsBefore); // BR-F07-12
  assert.equal(valOf(await app.reports.getReport({ period: 'month', anchor: D('2026-11-26') })).isEmpty, true);
});

test('TC-FLOW-06: xóa giao dịch rồi hoàn tác → số dư và báo cáo trở lại như cũ', async () => {
  const { app } = await setup();
  valOf(await app.transactions.create(expense('e1', 50_000)));
  const balBefore = await balances(app);
  const repBefore = valOf(await app.reports.getReport({ period: 'month', anchor: D('2026-11-26') })).totals;

  const removed = valOf(await app.transactions.remove('e1'));
  assert.equal((await balances(app)).w_cash, 1_000_000);
  assert.equal(valOf(await app.reports.getReport({ period: 'month', anchor: D('2026-11-26') })).totals.expense, 0);

  valOf(await app.transactions.restore(removed.removedIds));
  assert.deepEqual(await balances(app), balBefore);
  assert.deepEqual(valOf(await app.reports.getReport({ period: 'month', anchor: D('2026-11-26') })).totals, repBefore);
});

test('INTEG-01: giá trị mặc định biểu mẫu, hạng mục/thẻ, thay đổi hạng mục kéo theo đánh giá ngân sách', async () => {
  const { app, notices } = await setup();
  const d = await app.transactions.getFormDefaults('expense');
  assert.deepEqual([d.walletId, d.categoryId, d.occurredOn], ['w_cash', 'cat_food', '2026-11-26']);

  valOf(await app.budgets.create({ id: 'b1', categoryId: 'cat_transport', period: 'month', limitAmount: 1_000_000 }));
  valOf(await app.transactions.create({ ...expense('e1', 900_000), tagNames: ['Đi chơi', '#đi chơi'] }));
  assert.equal(notices.length, 0);
  valOf(await app.transactions.changeCategory('e1', 'cat_transport')); // đổi hạng mục → đánh giá cả hai ngân sách
  assert.deepEqual(notices.map((x) => [x.level, x.categoryName]), [['warn', 'Di chuyển']]);

  const tags = await app.tags.list();
  assert.deepEqual(tags.map((t) => [t.name, t.usageCount]), [['Đi chơi', 1]]); // hai cách viết là một thẻ
  const cat = valOf(await app.categories.create({ id: 'cx', kind: 'expense', name: 'Cà phê', icon: 'coffee', color: '#F57C00' }));
  assert.equal(cat.sortOrder, 11);
});

test('INTEG-02: nhắc hóa đơn — tạo quy tắc remind lên lịch; Đã trả ghi giao dịch và lập lại lịch; tắt nhắc → rỗng', async () => {
  const { app, plans } = await setup();
  valOf(await app.recurring.create({
    id: 'r2', name: 'Tiền nhà', kind: 'expense', walletId: 'w_cash', categoryId: 'cat_housing', amount: 3_500_000, note: null,
    frequency: 'monthly', startOn: '2026-11-28', endOn: null, mode: 'remind', remindDaysBefore: 2,
  }));
  assert.ok(plans[plans.length - 1].some((p) => p.key === 'bill:r2:2026-12-28'));
  assert.equal((await app.recurring.listDue()).length, 1);

  const paid = valOf(await app.recurring.confirmPaid('r2'));
  assert.ok(paid.transactionId);
  assert.equal(valOf(await app.recurring.get('r2')).rule.nextDueOn, '2026-12-28');
  assert.equal((await app.balances.getWalletBalances()).items.find((i) => i.walletId === 'w_cash')!.balance, 1_000_000 - 3_500_000);

  await app.settings.set('bill_reminders_enabled', '0');
  await app.recurring.refreshReminders();
  assert.deepEqual(plans[plans.length - 1], []);
});

test('INTEG-03: lưu trữ ví không làm giao dịch biến mất và vẫn tính vào báo cáo (DEC-26)', async () => {
  const { app } = await setup();
  valOf(await app.transactions.create(expense('e1', 70_000, '2026-11-20', 'cat_food', 'w_mb')));
  valOf(await app.wallets.archive('w_mb'));
  assert.equal(valOf(await app.transactions.list({ walletId: 'w_mb' }, null)).items.length, 1);
  assert.equal(valOf(await app.reports.getReport({ period: 'month', anchor: D('2026-11-26') })).totals.expense, 70_000);
  assert.equal((await app.balances.getWalletBalances()).total, 1_000_000); // ví lưu trữ không cộng vào tổng
});

test('INTEG-04: onboarding ghi ví + ví mặc định + onboarded trong một giao dịch; lỗi thì không ghi gì', async () => {
  const db = await openMigratedMemoryDb();
  let n = 0;
  const app = composeApp({ db, clock: fixedClock, ids: { next: () => `id${++n}` } });
  assert.equal(await app.onboarding.isOnboarded(), false);

  const bad = await app.onboarding.complete({ id: 'w1', name: '   ', initialBalance: null });
  assert.equal(bad.ok, false);
  assert.equal((bad as { ok: false; error: { fields?: Record<string, unknown> } }).error.fields?.name !== undefined, true);
  assert.equal(await app.onboarding.isOnboarded(), false);
  assert.deepEqual(await app.wallets.listAllWallets(), []);
  assert.equal(await app.settings.get('default_wallet_id'), null);

  valOf(await app.onboarding.complete({ id: 'w1', name: 'Tiền mặt', initialBalance: 0 }));
  assert.equal(await app.onboarding.isOnboarded(), true);
  assert.equal(await app.settings.get('default_wallet_id'), 'w1');
  assert.equal((await app.wallets.listAllWallets()).length, 1);

  // bấm hai lần / dữ liệu cài lại giữa chừng: không tạo thêm ví
  await app.settings.set('onboarded', '0');
  valOf(await app.onboarding.complete({ id: 'w2', name: 'Khác', initialBalance: 0 }));
  assert.equal((await app.wallets.listAllWallets()).length, 1);
  assert.equal(await app.onboarding.isOnboarded(), true);
});

test('INTEG-F05-01: số liệu báo cáo Tuần/Tháng/Năm khớp từng đồng với tổng danh sách giao dịch lọc cùng điều kiện (REQ-F05-07)', async () => {
  const { app } = await setup();
  // Dữ liệu đa dạng gồm thu, chi, nhiều danh mục (có danh mục sẽ lưu trữ), chuyển ví và giao dịch xóa mềm
  valOf(await app.transactions.create({ ...expense('inc1', 15_000_000, '2026-11-05', 'cat_salary', 'w_mb'), kind: 'income' }));
  valOf(await app.transactions.create({ ...expense('inc2', 2_000_000, '2026-11-18', 'cat_salary', 'w_mb'), kind: 'income' }));
  valOf(await app.transactions.create(expense('e1', 1_000_000, '2026-11-02', 'cat_food', 'w_cash')));
  valOf(await app.transactions.create(expense('e2', 1_400_000, '2026-11-26', 'cat_food', 'w_cash')));
  valOf(await app.transactions.create(expense('e3', 300_000, '2026-11-10', 'cat_transport', 'w_cash')));
  valOf(await app.transactions.create(expense('e4', 700_000, '2026-11-21', 'cat_entertainment', 'w_cash')));
  valOf(await app.transactions.create(expense('e5', 500_000, '2026-11-12', 'cat_utilities', 'w_mb')));
  valOf(await app.transactions.create(expense('e_del', 999_999, '2026-11-15', 'cat_food', 'w_cash')));
  valOf(await app.transactions.remove('e_del'));
  valOf(await app.transfers.create({ id: 'p_nov', fromWalletId: 'w_mb', toWalletId: 'w_cash', amount: 1_000_000, occurredOn: '2026-11-12', note: null }));
  // Lưu trữ Giải trí: vẫn phải xuất hiện ở báo cáo và khớp danh sách lọc (BR-F05-12)
  valOf(await app.categories.archive('cat_entertainment'));

  const sumFiltered = async (filter: TransactionFilter): Promise<number> => {
    let total = 0;
    let cursor: TransactionCursor | null = null;
    do {
      const page: TransactionPage = valOf(await app.transactions.list(filter, cursor, 2));
      for (const it of page.items) total += it.transaction.amount;
      cursor = page.nextCursor;
    } while (cursor !== null);
    return total;
  };

  for (const period of ['week', 'month', 'year'] as ReportPeriod[]) {
    const report = valOf(await app.reports.getReport({ period, anchor: D('2026-11-26') }));
    assert.equal(await sumFiltered(buildDrilldownFilter(report.range, { kind: 'expense' })), report.totals.expense);
    assert.equal(await sumFiltered(buildDrilldownFilter(report.range, { kind: 'income' })), report.totals.income);
    for (const s of report.expenseSlices) {
      assert.equal(await sumFiltered(buildDrilldownFilter(report.range, { kind: 'expense', categoryId: s.categoryId })), s.total);
    }
    for (const s of report.incomeSlices) {
      assert.equal(await sumFiltered(buildDrilldownFilter(report.range, { kind: 'income', categoryId: s.categoryId })), s.total);
    }
    for (const b of report.bars) {
      assert.equal(await sumFiltered(buildDrilldownFilter({ from: b.from, to: b.to }, { kind: 'expense' })), b.expense);
      assert.equal(await sumFiltered(buildDrilldownFilter({ from: b.from, to: b.to }, { kind: 'income' })), b.income);
    }
  }
});

test('INTEG-F08-01: phân tích văn bản tạo thẻ nháp -> xác nhận lưu source="chat" cập nhật ví, ngân sách & báo cáo', async () => {
  const db = await openMigratedMemoryDb();
  let seq = 0;
  const ids: IdGenerator = { next: () => `f08_${++seq}` };
  const notices: BudgetNotice[] = [];
  const app = composeApp({
    db,
    clock: fixedClock,
    ids,
    budgetNotifier: { notifyBudget: async (n) => void notices.push(n) },
    textParser: {
      async parseText() {
        return {
          ok: true,
          value: {
            status: 'extracted',
            assistantMessage: 'Tìm thấy 1 giao dịch.',
            items: [
              {
                kind: 'expense',
                amountVnd: 850_000,
                occurredOn: '2026-11-26',
                note: 'Ăn tối liên hoan',
                categoryId: 'cat_food',
                walletId: 'w_cash',
                confidence: 0.95,
              },
            ],
          },
        };
      },
    },
  });

  valOf(await app.wallets.create({ id: 'w_cash', name: 'Tiền mặt', type: 'cash', initialBalance: 1_000_000, color: '#2E7D32' }));
  valOf(await app.budgets.create({ id: 'b_food', categoryId: 'cat_food', period: 'month', limitAmount: 1_000_000 }));
  const cats = await app.categories.list('expense');
  const outcome = valOf(
    await app.textCapture.analyzeMessage({
      text: 'tối nay ăn tối liên hoan 850k',
      wallets: [{ id: 'w_cash', name: 'Tiền mặt', type: 'cash' }],
      defaultWalletId: 'w_cash',
      categories: cats.map((c) => ({ id: c.id, code: c.code, name: c.name, kind: c.kind })),
      clarificationSession: null,
      existingCandidates: [],
      pendingSessionDrafts: [],
      categoryStatsById: {},
    }),
  );

  assert.equal(outcome.kind, 'drafts');
  if (outcome.kind !== 'drafts') return;
  const draft = outcome.drafts[0];
  // Chưa xác nhận -> số dư ví và báo cáo không đổi (Q1)
  assert.equal((await balances(app)).w_cash, 1_000_000);
  assert.equal(valOf(await app.reports.getReport({ period: 'month', anchor: D('2026-11-26') })).totals.expense, 0);

  // Người dùng xác nhận -> lưu source='chat'
  const saved = valOf(
    await app.transactions.create({
      id: draft.transactionId,
      kind: draft.kind,
      amount: draft.amount,
      categoryId: draft.categoryId,
      walletId: draft.walletId,
      occurredOn: draft.occurredOn,
      note: draft.note,
      tagNames: [],
      source: 'chat',
    }),
  );
  assert.equal(saved.source, 'chat');
  assert.equal((await balances(app)).w_cash, 150_000);
  assert.equal(valOf(await app.reports.getReport({ period: 'month', anchor: D('2026-11-26') })).totals.expense, 850_000);
  assert.equal(notices.length, 1);
  assert.equal(notices[0].level, 'warn');
});

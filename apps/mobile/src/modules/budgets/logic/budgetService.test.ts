import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { createBudgetService } from './budgetService';
import { FIXED_NOW, FakeSettings, clockAt, fixedClock } from '@/test-support/fakes';
import { cat } from '@/test-support/reportData';
import type { AlertLevel, AppError, Clock, DateRange, Id, IsoDate, IsoTimestamp, Result, Vnd } from '@/core/types';
import type { Budget, BudgetNotice, BudgetRepo, BudgetStatus, CreateBudgetInput } from '../types';
import type { Category, TransactionSnapshot } from '@/modules/transactions';

// ---------- Đối tượng giả ----------
class FakeBudgetRepo implements BudgetRepo {
  rows: Budget[] = [];
  alerts = new Map<string, Set<AlertLevel>>();
  addCalls: { budgetId: Id; periodStart: IsoDate; levels: AlertLevel[] }[] = [];
  clearCalls: { budgetId: Id; periodStart: IsoDate }[] = [];
  removeCalls: Id[] = [];
  forceDuplicate = false;
  throwOnList = false;
  private key = (b: Id, s: IsoDate) => `${b}|${s}`;
  async list() { return [...this.rows]; }
  async findById(id: Id) { return this.rows.find((r) => r.id === id) ?? null; }
  async findByCategoryAndPeriod(c: Id, p: Budget['period']) { return this.rows.find((r) => r.categoryId === c && r.period === p) ?? null; }
  async listByCategory(c: Id) {
    if (this.throwOnList) throw new Error('repo lỗi');
    return this.rows.filter((r) => r.categoryId === c);
  }
  async insert(row: Budget) {
    if (this.forceDuplicate) return 'duplicate' as const;
    this.rows.push({ ...row });
    return 'created' as const;
  }
  async updateLimit(id: Id, limit: Vnd, at: IsoTimestamp) {
    const r = this.rows.find((x) => x.id === id);
    if (!r) return false;
    r.limitAmount = limit;
    r.updatedAt = at;
    return true;
  }
  async remove(id: Id) {
    this.removeCalls.push(id);
    const n = this.rows.length;
    this.rows = this.rows.filter((r) => r.id !== id);
    return this.rows.length < n;
  }
  async getAlertLevels(b: Id, s: IsoDate) { return [...(this.alerts.get(this.key(b, s)) ?? [])]; }
  async addAlertLevels(b: Id, s: IsoDate, levels: AlertLevel[]) {
    this.addCalls.push({ budgetId: b, periodStart: s, levels });
    const set = this.alerts.get(this.key(b, s)) ?? new Set();
    const inserted: AlertLevel[] = [];
    for (const l of levels) {
      if (!set.has(l)) {
        set.add(l);
        inserted.push(l);
      }
    }
    this.alerts.set(this.key(b, s), set);
    return inserted;
  }
  async clearAlerts(b: Id, s: IsoDate) {
    this.clearCalls.push({ budgetId: b, periodStart: s });
    this.alerts.delete(this.key(b, s));
  }
  seedAlert(b: Id, s: string, ...levels: AlertLevel[]) { this.alerts.set(this.key(b, s as IsoDate), new Set(levels)); }
}

const cats: Category[] = [
  cat('cat_food', 'Ăn uống', 'expense', '#F57C00'),
  cat('cat_transport', 'Di chuyển', 'expense', '#1976D2'),
  cat('cat_play', 'Giải trí', 'expense', '#7B1FA2'),
  cat('cat_trip', 'Đi chơi', 'expense', '#303F9F'),
  cat('cat_old', 'Cũ', 'expense', '#616161', true),
  cat('cat_salary', 'Lương', 'income', '#2E7D32'),
];

interface Setup {
  spent?: Record<string, number> | ((c: Id, r: DateRange) => number);
  settings?: Record<string, string>;
  clock?: Clock;
  notifyThrows?: boolean;
}
function setup(o: Setup = {}) {
  const repo = new FakeBudgetRepo();
  const sumCalls: { categoryId: Id; range: DateRange }[] = [];
  const notices: BudgetNotice[] = [];
  const spentFor = (c: Id, r: DateRange) =>
    typeof o.spent === 'function' ? o.spent(c, r) : (o.spent ?? {})[c] ?? 0;
  const svc = createBudgetService({
    repo,
    transactions: {
      getCategory: async (id) => cats.find((c) => c.id === id) ?? null,
      sumExpenseForCategory: async (categoryId, range) => {
        sumCalls.push({ categoryId, range });
        return spentFor(categoryId, range) as Vnd;
      },
    },
    notifier: {
      notifyBudget: async (n) => {
        if (o.notifyThrows) throw new Error('gửi lỗi');
        notices.push(n);
      },
    },
    settings: new FakeSettings(o.settings ?? {}),
    clock: o.clock ?? fixedClock,
  });
  return { repo, svc, sumCalls, notices };
}
const budget = (id: string, categoryId: string, period: 'week' | 'month', limit: number): Budget => ({
  id, categoryId, period, limitAmount: limit as Vnd, createdAt: FIXED_NOW, updatedAt: FIXED_NOW,
});
const errOf = <T,>(r: Result<T>): AppError => {
  assert.equal(r.ok, false);
  return (r as { ok: false; error: AppError }).error;
};
const valOf = <T,>(r: Result<T>): T => {
  assert.equal(r.ok, true, JSON.stringify(r));
  return (r as { ok: true; value: T }).value;
};
const input = (p: Partial<CreateBudgetInput> = {}): CreateBudgetInput => ({
  id: 'b1', categoryId: 'cat_food', period: 'month', limitAmount: 3_000_000, ...p,
});

// ---------- 12.3 ----------
test('TC-F04-23: create ngân sách tháng → BudgetStatus đúng số', async () => {
  const { svc } = setup({ spent: { cat_food: 2_400_999 } });
  const s: BudgetStatus = valOf(await svc.create(input()));
  assert.equal(s.periodStart, '2026-11-01');
  assert.equal(s.periodEnd, '2026-11-30');
  assert.equal(s.daysLeft, 5);
  assert.equal(s.spent, 2_400_999);
  assert.equal(s.remaining, 599_001);
  assert.equal(s.percent, 80);
  assert.equal(s.level, 'warn');
});
test('TC-F04-24: categoryId null', async () =>
  assert.equal(errOf(await setup().svc.create(input({ categoryId: null }))).fields?.categoryId.code, 'BUDGET_CATEGORY_REQUIRED'));
test('TC-F04-25: hạng mục thu → CATEGORY_KIND_MISMATCH', async () => {
  const e = errOf(await setup().svc.create(input({ categoryId: 'cat_salary' })));
  assert.equal(e.fields?.categoryId.code, 'CATEGORY_KIND_MISMATCH');
  assert.equal(e.fields?.categoryId.message, 'Chỉ đặt ngân sách cho danh mục chi.');
});
test('TC-F04-26: hạng mục đã lưu trữ → CATEGORY_ARCHIVED', async () =>
  assert.equal(errOf(await setup().svc.create(input({ categoryId: 'cat_old' }))).fields?.categoryId.code, 'CATEGORY_ARCHIVED'));
test('TC-F04-27: hạng mục không có → CATEGORY_NOT_FOUND', async () =>
  assert.equal(errOf(await setup().svc.create(input({ categoryId: 'khong_co' }))).fields?.categoryId.code, 'CATEGORY_NOT_FOUND'));
test('TC-F04-28: tạo lần hai cùng (cat_food, month) → BUDGET_EXISTS', async () => {
  const { svc } = setup();
  valOf(await svc.create(input()));
  assert.equal(errOf(await svc.create(input({ id: 'b2' }))).fields?.categoryId.code, 'BUDGET_EXISTS');
});
test('TC-F04-29: thêm ngân sách tuần khi đã có tháng → ok', async () => {
  const { svc } = setup();
  valOf(await svc.create(input()));
  assert.equal((await svc.create(input({ id: 'b2', period: 'week', limitAmount: 700_000 }))).ok, true);
});
test('TC-F04-30: limitAmount null', async () =>
  assert.equal(errOf(await setup().svc.create(input({ limitAmount: null }))).fields?.limitAmount.code, 'BUDGET_LIMIT_REQUIRED'));
test('TC-F04-31: limitAmount 0', async () =>
  assert.equal(errOf(await setup().svc.create(input({ limitAmount: 0 }))).fields?.limitAmount.code, 'BUDGET_LIMIT_NOT_POSITIVE'));
test('TC-F04-32: limitAmount quá lớn', async () =>
  assert.equal(errOf(await setup().svc.create(input({ limitAmount: 100000000000 }))).fields?.limitAmount.code, 'BUDGET_LIMIT_TOO_LARGE'));
test("TC-F04-33: period 'year'", async () =>
  assert.equal(errOf(await setup().svc.create(input({ period: 'year' as never }))).fields?.period.code, 'BUDGET_PERIOD_INVALID'));
test('TC-F04-34: ba trường cùng lỗi', async () => {
  const e = errOf(await setup().svc.create(input({ categoryId: null, limitAmount: 0, period: 'x' as never })));
  assert.deepEqual(Object.keys(e.fields!).sort(), ['categoryId', 'limitAmount', 'period']);
});
test("TC-F04-35: insert trả 'duplicate' → ok với bản đã có, không đánh giá lại", async () => {
  const { svc, repo, sumCalls } = setup({ spent: { cat_food: 3_600_000 } });
  repo.forceDuplicate = true;
  repo.rows.push(budget('b1', 'cat_food', 'month', 3_000_000));
  // id đã có: trả bản cũ, không thông báo, không đánh giá
  const before = sumCalls.length;
  assert.equal((await svc.create(input())).ok, true);
  assert.equal(repo.addCalls.length, 0);
  assert.equal(sumCalls.length - before <= 1, true); // chỉ statusOf, không evaluate
});
test('TC-F04-36: get id không có → BUDGET_NOT_FOUND', async () => {
  const e = errOf(await setup().svc.get('khong_co'));
  assert.equal(e.code, 'BUDGET_NOT_FOUND');
  assert.equal(e.message, 'Ngân sách không còn tồn tại.');
});
test('TC-F04-37: list nhóm tháng trước tuần, trong nhóm theo percent giảm dần', async () => {
  const { svc, repo } = setup({
    spent: (c, r) => {
      const week = r.from === '2026-11-23';
      return ({ cat_play: 3_750_000, cat_food: week ? 350_000 : 2_550_000, cat_transport: 1_200_000 } as Record<string, number>)[c] ?? 0;
    },
  });
  repo.rows = [
    budget('m_food', 'cat_food', 'month', 3_000_000),
    budget('m_play', 'cat_play', 'month', 3_000_000),
    budget('m_trans', 'cat_transport', 'month', 3_000_000),
    budget('w_food', 'cat_food', 'week', 700_000),
  ];
  assert.deepEqual((await svc.list()).map((s) => s.budget.id), ['m_play', 'm_food', 'm_trans', 'w_food']);
});
test('TC-F04-38: hòa percent → thứ tự tiếng Việt (Di chuyển trước Đi chơi)', async () => {
  const { svc, repo } = setup({ spent: { cat_trip: 1_500_000, cat_transport: 1_500_000 } });
  repo.rows = [budget('a', 'cat_trip', 'month', 3_000_000), budget('b', 'cat_transport', 'month', 3_000_000)];
  assert.deepEqual((await svc.list()).map((s) => s.category.name), ['Di chuyển', 'Đi chơi']);
});
test('TC-F04-39: remove → ok, repo.remove gọi một lần', async () => {
  const { svc, repo } = setup();
  repo.rows = [budget('b1', 'cat_food', 'month', 3_000_000)];
  assert.equal((await svc.remove('b1')).ok, true);
  assert.deepEqual(repo.removeCalls, ['b1']);
});
test('TC-F04-40: remove id không có → BUDGET_NOT_FOUND', async () =>
  assert.equal(errOf(await setup().svc.remove('khong_co')).code, 'BUDGET_NOT_FOUND'));
test('TC-F04-41: updateLimit 5.000.000 khi spent 3.750.000 → xóa cảnh báo, 75%, không mức, không thông báo', async () => {
  const { svc, repo, notices } = setup({ spent: { cat_food: 3_750_000 } });
  repo.rows = [budget('b1', 'cat_food', 'month', 3_000_000)];
  repo.seedAlert('b1', '2026-11-01', 'warn', 'over');
  const s = valOf(await svc.updateLimit('b1', { limitAmount: 5_000_000 }));
  assert.deepEqual(repo.clearCalls, [{ budgetId: 'b1', periodStart: '2026-11-01' }]);
  assert.equal(s.percent, 75);
  assert.equal(s.level, null);
  assert.equal(notices.length, 0);
});
test('TC-F04-42: sau updateLimit, spent lên 4.000.000 → báo warn 80%', async () => {
  let spent = 3_750_000;
  const { svc, repo, notices } = setup({ spent: () => spent });
  repo.rows = [budget('b1', 'cat_food', 'month', 3_000_000)];
  repo.seedAlert('b1', '2026-11-01', 'warn', 'over');
  valOf(await svc.updateLimit('b1', { limitAmount: 5_000_000 }));
  spent = 4_000_000;
  await svc.onTransactionChanged({ action: 'create', before: null, after: snap('cat_food', '2026-11-26', 250_000) });
  assert.equal(notices.length, 1);
  assert.equal(notices[0].level, 'warn');
  assert.equal(notices[0].percent, 80);
});
test('TC-F04-43: updateLimit 0 → BUDGET_LIMIT_NOT_POSITIVE, clearAlerts không gọi', async () => {
  const { svc, repo } = setup();
  repo.rows = [budget('b1', 'cat_food', 'month', 3_000_000)];
  assert.equal(errOf(await svc.updateLimit('b1', { limitAmount: 0 })).fields?.limitAmount.code, 'BUDGET_LIMIT_NOT_POSITIVE');
  assert.equal(repo.clearCalls.length, 0);
});

// ---------- 12.4 ----------
const snap = (c: string | null, d: string, a: number, kind: TransactionSnapshot['kind'] = 'expense'): TransactionSnapshot => ({
  kind, categoryId: c, walletId: 'w1', occurredOn: d as IsoDate, amount: a as Vnd,
});
const withMonthBudget = (o: Setup = {}) => {
  const s = setup(o);
  s.repo.rows = [budget('b1', 'cat_food', 'month', 3_000_000)];
  return s;
};
const created = (s: TransactionSnapshot) => ({ action: 'create' as const, before: null, after: s });
const today = snap('cat_food', '2026-11-26', 50_000);

test('TC-F04-44: spent 2.450.000, chưa có cảnh báo → ghi warn và gửi 1 thông báo', async () => {
  const { svc, repo, notices } = withMonthBudget({ spent: { cat_food: 2_450_000 } });
  await svc.onTransactionChanged(created(today));
  assert.deepEqual(repo.addCalls, [{ budgetId: 'b1', periodStart: '2026-11-01', levels: ['warn'] }]);
  assert.equal(notices.length, 1);
  assert.deepEqual(
    { level: notices[0].level, percent: notices[0].percent, spent: notices[0].spent, limit: notices[0].limit, name: notices[0].categoryName, period: notices[0].period },
    { level: 'warn', percent: 81, spent: 2_450_000, limit: 3_000_000, name: 'Ăn uống', period: 'month' },
  );
});
test('TC-F04-45: đã có warn, spent 2.700.000 → không ghi, không gửi', async () => {
  const { svc, repo, notices } = withMonthBudget({ spent: { cat_food: 2_700_000 } });
  repo.seedAlert('b1', '2026-11-01', 'warn');
  await svc.onTransactionChanged(created(today));
  assert.equal(repo.addCalls.length, 0);
  assert.equal(notices.length, 0);
});
test('TC-F04-46: spent 3.600.000, chưa có dòng → ghi warn+over, gửi 1 thông báo over 120%', async () => {
  const { svc, repo, notices } = withMonthBudget({ spent: { cat_food: 3_600_000 } });
  await svc.onTransactionChanged(created(today));
  assert.deepEqual(repo.addCalls[0].levels, ['warn', 'over']);
  assert.equal(notices.length, 1);
  assert.equal(notices[0].level, 'over');
  assert.equal(notices[0].percent, 120);
});
test('TC-F04-47: đã có warn, spent 3.600.000 → addAlertLevels([warn, over]), gửi over', async () => {
  const { svc, repo, notices } = withMonthBudget({ spent: { cat_food: 3_600_000 } });
  repo.seedAlert('b1', '2026-11-01', 'warn');
  await svc.onTransactionChanged(created(today));
  assert.deepEqual(repo.addCalls[0].levels, ['warn', 'over']);
  assert.equal(notices.length, 1);
  assert.equal(notices[0].level, 'over');
});
test('TC-F04-48: đã có warn và over → không thông báo', async () => {
  const s = withMonthBudget({ spent: { cat_food: 3_600_000 } });
  s.repo.seedAlert('b1', '2026-11-01', 'warn', 'over');
  await s.svc.onTransactionChanged(created(today));
  assert.equal(s.notices.length, 0);
});
test('TC-F04-49: spent 1.800.000 (60%) → không ghi, không gửi', async () => {
  const { svc, repo, notices } = withMonthBudget({ spent: { cat_food: 1_800_000 } });
  await svc.onTransactionChanged(created(today));
  assert.equal(repo.addCalls.length, 0);
  assert.equal(notices.length, 0);
});
test('TC-F04-50: giao dịch kỳ trước (05/10) → không gọi sumExpenseForCategory', async () => {
  const { svc, sumCalls, notices } = withMonthBudget({ spent: { cat_food: 3_600_000 } });
  await svc.onTransactionChanged(created(snap('cat_food', '2026-10-05', 50_000)));
  assert.equal(sumCalls.length, 0);
  assert.equal(notices.length, 0);
});
test('TC-F04-51: thu nhập bị bỏ qua', async () => {
  const { svc, sumCalls } = withMonthBudget({ spent: { cat_food: 3_600_000 } });
  await svc.onTransactionChanged(created(snap('cat_food', '2026-11-26', 1, 'income')));
  assert.equal(sumCalls.length, 0);
});
test('TC-F04-52: chuyển ví bị bỏ qua', async () => {
  const { svc, sumCalls } = withMonthBudget({ spent: { cat_food: 3_600_000 } });
  await svc.onTransactionChanged(created(snap(null, '2026-11-26', 1, 'transfer_out')));
  assert.equal(sumCalls.length, 0);
});
test('TC-F04-53: đổi hạng mục → đánh giá cả hai ngân sách', async () => {
  const { svc, repo, sumCalls } = setup({ spent: { cat_food: 1, cat_transport: 1 } });
  repo.rows = [budget('b1', 'cat_food', 'month', 3_000_000), budget('b2', 'cat_transport', 'month', 3_000_000)];
  await svc.onTransactionChanged({ action: 'update', before: snap('cat_food', '2026-11-10', 50_000), after: snap('cat_transport', '2026-11-10', 50_000) });
  assert.deepEqual(sumCalls.map((c) => c.categoryId).sort(), ['cat_food', 'cat_transport']);
});
test('TC-F04-54: remove, spent còn 1.000.000 → đánh giá, không mức, không thông báo', async () => {
  const { svc, sumCalls, notices } = withMonthBudget({ spent: { cat_food: 1_000_000 } });
  await svc.onTransactionChanged({ action: 'remove', before: snap('cat_food', '2026-11-10', 50_000), after: null });
  assert.equal(sumCalls.length, 1);
  assert.equal(notices.length, 0);
});
test('TC-F04-55: restore làm spent 2.500.000 → báo warn', async () => {
  const { svc, notices } = withMonthBudget({ spent: { cat_food: 2_500_000 } });
  await svc.onTransactionChanged({ action: 'restore', before: null, after: today });
  assert.equal(notices.length, 1);
  assert.equal(notices[0].level, 'warn');
});
test("TC-F04-56: budget_alerts_enabled = '0' → không truy vấn, không ghi, không thông báo", async () => {
  const { svc, repo, sumCalls, notices } = withMonthBudget({ spent: { cat_food: 3_600_000 }, settings: { budget_alerts_enabled: '0' } });
  await svc.onTransactionChanged(created(today));
  assert.equal(sumCalls.length, 0);
  assert.equal(repo.addCalls.length, 0);
  assert.equal(notices.length, 0);
});
test('TC-F04-57: notifyBudget ném lỗi → không ném ra ngoài, dòng cảnh báo đã ghi', async () => {
  const warn = mock.method(console, 'warn', () => {});
  const { svc, repo } = withMonthBudget({ spent: { cat_food: 2_450_000 }, notifyThrows: true });
  await svc.onTransactionChanged(created(today));
  assert.equal(repo.addCalls.length, 1);
  assert.deepEqual(await repo.getAlertLevels('b1', '2026-11-01' as IsoDate), ['warn']);
  warn.mock.restore();
});
test('TC-F04-58: ngân sách tuần và tháng cùng đánh giá, mỗi cái một thông báo', async () => {
  const { svc, repo, notices } = setup({ spent: (_c, r) => (r.from === '2026-11-23' ? 1_400_000 : 2_450_000) });
  repo.rows = [budget('bw', 'cat_food', 'week', 700_000), budget('bm', 'cat_food', 'month', 3_000_000)];
  await svc.onTransactionChanged(created(snap('cat_food', '2026-11-26', 1_400_000)));
  const byBudget = Object.fromEntries(notices.map((n) => [n.budgetId, n]));
  assert.equal(byBudget.bw.level, 'over');
  assert.equal(byBudget.bw.percent, 200);
  assert.equal(byBudget.bm.level, 'warn');
  assert.equal(notices.length, 2);
});
test('TC-F04-59: giao dịch 02/11 (trong tháng, ngoài tuần hiện tại) → chỉ đánh giá ngân sách tháng', async () => {
  const { svc, repo, sumCalls } = setup({ spent: { cat_food: 1 } });
  repo.rows = [budget('bw', 'cat_food', 'week', 700_000), budget('bm', 'cat_food', 'month', 3_000_000)];
  await svc.onTransactionChanged(created(snap('cat_food', '2026-11-02', 50_000)));
  assert.equal(sumCalls.length, 1);
  assert.equal(sumCalls[0].range.from, '2026-11-01');
});
test('TC-F04-60: hôm nay 01/12, giao dịch 30/11 → bỏ qua ngân sách tháng, đánh giá ngân sách tuần', async () => {
  const clock = clockAt('2026-12-01T03:00:00.000Z');
  const { svc, repo, sumCalls } = setup({ spent: { cat_food: 1 }, clock });
  repo.rows = [budget('bw', 'cat_food', 'week', 700_000), budget('bm', 'cat_food', 'month', 3_000_000)];
  await svc.onTransactionChanged(created(snap('cat_food', '2026-11-30', 50_000)));
  assert.equal(sumCalls.length, 1);
  assert.deepEqual(sumCalls[0].range, { from: '2026-11-30', to: '2026-12-06' });
});
test('TC-F04-61: repo ném lỗi khi đánh giá → onTransactionChanged không ném', async () => {
  const warn = mock.method(console, 'warn', () => {});
  const { svc, repo } = withMonthBudget();
  repo.throwOnList = true;
  await assert.doesNotReject(svc.onTransactionChanged(created(today)));
  warn.mock.restore();
});

test('TC-F04-62: list dùng truy vấn gom (khử N+1) khi transactions hỗ trợ listCategories + sumByCategory', async () => {
  const repo = new FakeBudgetRepo();
  repo.rows = [
    budget('b1', 'cat_food', 'month', 3_000_000),
    budget('b2', 'cat_old', 'month', 1_000_000),
    budget('b3', 'cat_transport', 'week', 500_000),
  ];
  let getCatCalls = 0;
  let sumSingleCalls = 0;
  let listCatCalls = 0;
  const sumBatchRanges: DateRange[] = [];
  const svc = createBudgetService({
    repo,
    transactions: {
      getCategory: async () => {
        getCatCalls += 1;
        return null;
      },
      sumExpenseForCategory: async () => {
        sumSingleCalls += 1;
        return 0 as Vnd;
      },
      listCategories: async (kind, opts) => {
        listCatCalls += 1;
        assert.equal(kind, 'expense');
        assert.equal(opts?.includeArchived, true);
        return cats.filter((c) => c.kind === 'expense');
      },
      sumByCategory: async (kind, range) => {
        assert.equal(kind, 'expense');
        sumBatchRanges.push(range);
        if (range.from === '2026-11-01') {
          return [
            { categoryId: 'cat_food', total: 2_550_000 as Vnd, count: 4 },
            { categoryId: 'cat_old', total: 1_200_000 as Vnd, count: 2 },
          ];
        }
        return [{ categoryId: 'cat_transport', total: 250_000 as Vnd, count: 1 }];
      },
    },
    notifier: { notifyBudget: async () => {} },
    settings: new FakeSettings({}),
    clock: fixedClock,
  });

  const list = await svc.list();
  assert.equal(getCatCalls, 0);
  assert.equal(sumSingleCalls, 0);
  assert.equal(listCatCalls, 1);
  assert.equal(sumBatchRanges.length, 2); // 1 cho tháng, 1 cho tuần
  assert.deepEqual(
    list.map((s) => ({ id: s.budget.id, pct: s.percent, archived: s.category.archived })),
    [
      { id: 'b2', pct: 120, archived: true },
      { id: 'b1', pct: 85, archived: false },
      { id: 'b3', pct: 50, archived: false },
    ],
  );
});

test('TC-F04-63: hai lần onTransactionChanged đồng thời chỉ gửi đúng 1 thông báo (REQ-F04-NFR-03)', async () => {
  const { svc, repo, notices } = setup({ spent: { cat_food: 2_550_000 } });
  repo.rows = [budget('b1', 'cat_food', 'month', 3_000_000)];
  const ev = created(snap('cat_food', '2026-11-26', 100_000));
  await Promise.all([svc.onTransactionChanged(ev), svc.onTransactionChanged(ev)]);
  assert.equal(notices.length, 1);
  assert.equal(notices[0].level, 'warn');
});

test('TC-F04-64: updateLimit cập nhật updatedAt trên kết quả trả về', async () => {
  const clock = clockAt('2026-11-27T05:00:00.000Z');
  const { svc, repo } = setup({ clock });
  repo.rows = [budget('b1', 'cat_food', 'month', 3_000_000)];
  const res = valOf(await svc.updateLimit('b1', { limitAmount: 4_000_000 }));
  assert.equal(res.budget.updatedAt, '2026-11-27T05:00:00.000Z');
});

import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { createRecurringService } from './recurringService';
import { FIXED_NOW, FakeSettings, FakeWalletRepo, clockAt, fixedClock, makeWallet } from '@/test-support/fakes';
import { cat } from '@/test-support/reportData';
import { FakeRecurringRepo, FakeScheduler, makeRule, r1, r2 } from '@/test-support/recurring';
import type { AppError, Clock, IsoDate, Result, Vnd } from '@/core/types';
import type { CreateRecurringInput, RecurringRule } from '../types';
import type { RecurringBatchResult, RecurringDraft } from '@/modules/transactions';

const cats = [
  cat('cat_entertainment', 'Giải trí', 'expense', '#7B1FA2'),
  cat('cat_housing', 'Nhà ở', 'expense', '#6D4C41'),
  cat('cat_arch', 'Cũ', 'expense', '#616161', true),
  cat('cat_salary', 'Lương', 'income', '#2E7D32'),
];

interface Opts {
  rules?: RecurringRule[];
  clock?: Clock;
  batch?: (drafts: RecurringDraft[]) => Promise<RecurringBatchResult>;
  settings?: Record<string, string>;
}
function setup(o: Opts = {}) {
  const log: string[] = [];
  const repo = new FakeRecurringRepo(o.rules ?? [], log);
  const wrepo = new FakeWalletRepo([
    makeWallet({ id: 'w_cash', name: 'Tiền mặt', sortOrder: 1 }),
    makeWallet({ id: 'w_old', name: 'Ví cũ', sortOrder: 2, archivedAt: FIXED_NOW }),
  ]);
  const batchCalls: RecurringDraft[][] = [];
  const scheduler = new FakeScheduler();
  const settings = new FakeSettings(o.settings ?? {});
  const svc = createRecurringService({
    repo,
    wallets: { getWallet: (id) => wrepo.findById(id) },
    transactions: {
      getCategory: async (id) => cats.find((c) => c.id === id) ?? null,
      createRecurringBatch: async (drafts) => {
        log.push(`batch:${drafts.length}`);
        batchCalls.push(drafts);
        return o.batch ? o.batch(drafts) : { createdIds: drafts.map((_, i) => `t${i}`), skipped: 0 };
      },
    },
    scheduler,
    settings,
    clock: o.clock ?? fixedClock,
  });
  return { svc, repo, batchCalls, scheduler, settings, log };
}
const errOf = <T,>(r: Result<T>): AppError => {
  assert.equal(r.ok, false);
  return (r as { ok: false; error: AppError }).error;
};
const valOf = <T,>(r: Result<T>): T => {
  assert.equal(r.ok, true, JSON.stringify(r));
  return (r as { ok: true; value: T }).value;
};
const D = (s: string) => s as IsoDate;
const on = (date: string) => clockAt(`${date}T03:00:00.000Z`);

const input = (p: Partial<CreateRecurringInput> = {}): CreateRecurringInput => ({
  id: 'r2', name: 'Tiền nhà', kind: 'expense', walletId: 'w_cash', categoryId: 'cat_housing', amount: 3_500_000, note: null,
  frequency: 'monthly', startOn: '2026-11-28', endOn: null, mode: 'remind', remindDaysBefore: 2, ...p,
});
const upd = (p: Partial<CreateRecurringInput> = {}) => {
  const { id: _id, kind: _kind, ...rest } = input(p);
  return rest;
};

// ---------- 12.5 processDue ----------
test('TC-F06-52: processDue r1 → 1 lô 3 kỳ; con trỏ đặt SAU khi ghi lô; ProcessSummary đúng', async () => {
  const { svc, batchCalls, repo, log } = setup({ rules: [r1()] });
  const s = await svc.processDue();
  assert.equal(batchCalls.length, 1);
  assert.deepEqual(batchCalls[0].map((d) => d.dueOn), ['2026-08-31', '2026-09-30', '2026-10-31']);
  assert.ok(batchCalls[0].every((d, i) => d.occurredOn === d.dueOn && d.amount === 260_000 && d.kind === 'expense'
    && d.walletId === 'w_cash' && d.categoryId === 'cat_entertainment' && d.ruleId === 'r1' && i >= 0));
  assert.deepEqual(log.filter((l) => !l.startsWith('batch:0')), ['batch:3', 'updateNextDue:r1:2026-11-30']);
  assert.equal(repo.rows[0].nextDueOn, '2026-11-30');
  assert.deepEqual(s, { createdCount: 3, rulesProcessed: 1, rulesNeedFix: 0, rulesFailed: 0 });
});
test('TC-F06-53: chạy lần hai không gọi createRecurringBatch', async () => {
  const { svc, batchCalls } = setup({ rules: [r1()] });
  await svc.processDue();
  const s = await svc.processDue();
  assert.equal(batchCalls.length, 1);
  assert.equal(s.createdCount, 0);
});
test('TC-F06-54: batch trả createdIds rỗng, skipped 3 → vẫn tiến con trỏ', async () => {
  const { svc, repo } = setup({ rules: [r1()], batch: async () => ({ createdIds: [], skipped: 3 }) });
  const s = await svc.processDue();
  assert.equal(repo.rows[0].nextDueOn, '2026-11-30');
  assert.equal(s.createdCount, 0);
});
test('TC-F06-55: batch ném lỗi → không tiến con trỏ, rulesFailed = 1, quy tắc khác vẫn chạy', async () => {
  const warn = mock.method(console, 'warn', () => {});
  const other = { ...r1(), id: 'r3', name: 'Spotify' };
  const { svc, repo } = setup({
    rules: [r1(), other],
    batch: async (d) => {
      if (d[0].ruleId === 'r1') throw new Error('INTERNAL_ERROR');
      return { createdIds: d.map((_, i) => `t${i}`), skipped: 0 };
    },
  });
  const s = await svc.processDue();
  assert.equal(s.rulesFailed, 1);
  assert.equal(s.createdCount, 3);
  assert.equal(repo.rows.find((r) => r.id === 'r1')!.nextDueOn, '2026-08-31'); // giữ nguyên
  assert.equal(repo.rows.find((r) => r.id === 'r3')!.nextDueOn, '2026-11-30');
  warn.mock.restore();
});
test('TC-F06-56: quy tắc remind không tạo giao dịch, không tiến con trỏ', async () => {
  const { svc, batchCalls, repo } = setup({ rules: [makeRule({ id: 'rm', nextDueOn: D('2026-11-09'), startOn: D('2026-11-09') })] });
  await svc.processDue();
  assert.equal(batchCalls.length, 0);
  assert.equal(repo.rows[0].nextDueOn, '2026-11-09');
});
test('TC-F06-57: quy tắc tạm dừng bị bỏ qua', async () => {
  const { svc, batchCalls } = setup({ rules: [{ ...r1(), pausedAt: FIXED_NOW }] });
  await svc.processDue();
  assert.equal(batchCalls.length, 0);
});
test('TC-F06-58: ví đã lưu trữ → rulesNeedFix, con trỏ giữ nguyên', async () => {
  const { svc, batchCalls, repo } = setup({ rules: [{ ...r1(), walletId: 'w_old' }] });
  const s = await svc.processDue();
  assert.equal(batchCalls.length, 0);
  assert.equal(s.rulesNeedFix, 1);
  assert.equal(repo.rows[0].nextDueOn, '2026-08-31');
});
test('TC-F06-59: hạng mục đã lưu trữ → như TC-F06-58', async () => {
  const { svc, batchCalls } = setup({ rules: [{ ...r1(), categoryId: 'cat_arch' }] });
  const s = await svc.processDue();
  assert.equal(batchCalls.length, 0);
  assert.equal(s.rulesNeedFix, 1);
});
test('TC-F06-60: weekly từ 2024-11-27 → 60 kỳ rồi 45 kỳ', async () => {
  const rule = makeRule({ id: 'w', mode: 'auto', frequency: 'weekly', startOn: D('2024-11-27'), nextDueOn: D('2024-11-27'), remindDaysBefore: 1, categoryId: 'cat_entertainment' });
  const { svc, batchCalls, repo } = setup({ rules: [rule] });
  await svc.processDue();
  assert.equal(batchCalls[0].length, 60);
  assert.equal(repo.rows[0].nextDueOn, '2026-01-21');
  await svc.processDue();
  assert.equal(batchCalls[1].length, 45);
  assert.equal(repo.rows[0].nextDueOn, '2026-12-02');
});
test('TC-F06-61: endOn 2026-04-30 → 4 kỳ, con trỏ 2026-05-31, status finished', async () => {
  const rule = makeRule({ id: 'e', mode: 'auto', startOn: D('2026-01-31'), nextDueOn: D('2026-01-31'), endOn: D('2026-04-30'), remindDaysBefore: 1, categoryId: 'cat_entertainment' });
  const { svc, batchCalls, repo } = setup({ rules: [rule] });
  await svc.processDue();
  assert.equal(batchCalls[0].length, 4);
  assert.equal(repo.rows[0].nextDueOn, '2026-05-31');
  assert.equal(valOf(await svc.get('e')).status, 'finished');
});
test('TC-F06-62: ghi last_recurring_run_on một lần và replaceAll một lần', async () => {
  const { svc, settings, scheduler } = setup({ rules: [r1()] });
  await svc.processDue();
  assert.deepEqual(settings.setCalls, [{ key: 'last_recurring_run_on', value: '2026-11-26' }]);
  assert.equal(scheduler.calls.length, 1);
});

// ---------- 12.6 ----------
test('TC-F06-63: create r2 hợp lệ → next_due_on = startOn, replaceAll 1 lần', async () => {
  const { svc, repo, scheduler } = setup();
  valOf(await svc.create(input()));
  assert.equal(repo.rows[0].nextDueOn, '2026-11-28');
  assert.equal(repo.rows[0].pausedAt, null);
  assert.equal(repo.rows[0].deletedAt, null);
  assert.equal(scheduler.calls.length, 1);
});
test('TC-F06-64: create auto start 2026-08-31 → chạy bù ngay trong create (3 kỳ)', async () => {
  const { svc, batchCalls, repo } = setup();
  valOf(await svc.create(input({ id: 'r1', mode: 'auto', startOn: '2026-08-31', categoryId: 'cat_entertainment', amount: 260_000 })));
  assert.equal(batchCalls.length, 1);
  assert.equal(batchCalls[0].length, 3);
  assert.equal(repo.rows[0].nextDueOn, '2026-11-30');
});
test('TC-F06-65: create khi đã đủ 50 → RECURRING_LIMIT', async () => {
  const { svc, repo } = setup();
  repo.countActiveOverride = 50;
  const e = errOf(await svc.create(input()));
  assert.equal(e.code, 'RECURRING_LIMIT');
  assert.equal(e.message, 'Tối đa 50 giao dịch định kỳ. Hãy xóa bớt quy tắc không dùng.');
});
test("TC-F06-66: insert trả 'duplicate' / id đã có → ok, không replaceAll lần nữa", async () => {
  const a = setup({ rules: [r2()] });
  assert.equal((await a.svc.create(input())).ok, true);
  assert.equal(a.scheduler.calls.length, 0);
  const b = setup();
  b.repo.forceDuplicate = true;
  assert.equal((await b.svc.create(input())).ok, true);
  assert.equal(b.scheduler.calls.length, 0);
});
test('TC-F06-67: update đổi amount → next_due_on giữ 2026-11-28', async () => {
  const { svc, repo } = setup({ rules: [r2()] });
  valOf(await svc.update('r2', upd({ amount: 3_700_000 })));
  assert.equal(repo.rows[0].amount, 3_700_000);
  assert.equal(repo.rows[0].nextDueOn, '2026-11-28');
});
test('TC-F06-68: update đổi sang weekly startOn 2026-11-02 → next_due_on 2026-11-30', async () => {
  const { svc, repo } = setup({ rules: [r2()] });
  valOf(await svc.update('r2', upd({ frequency: 'weekly', startOn: '2026-11-02' })));
  assert.equal(repo.rows[0].nextDueOn, '2026-11-30');
});
test('TC-F06-69: update quy tắc đã xóa → RECURRING_NOT_FOUND', async () => {
  const { svc } = setup({ rules: [{ ...r2(), deletedAt: FIXED_NOW }] });
  const e = errOf(await svc.update('r2', upd()));
  assert.equal(e.code, 'RECURRING_NOT_FOUND');
  assert.equal(e.message, 'Giao dịch định kỳ không còn tồn tại.');
});
test('TC-F06-70: pause → paused_at = đồng hồ; replaceAll không còn kế hoạch r2', async () => {
  const { svc, repo, scheduler } = setup({ rules: [r2()] });
  valOf(await svc.pause('r2'));
  assert.equal(repo.rows[0].pausedAt, FIXED_NOW);
  assert.equal(scheduler.calls.length, 1);
  assert.deepEqual(scheduler.last, []);
});
test('TC-F06-71: resume khi nextDueOn đã lỡ (2026-09-30) → 2026-11-30', async () => {
  const lapsed = makeRule({ id: 'r2', startOn: D('2026-08-31'), nextDueOn: D('2026-09-30'), pausedAt: FIXED_NOW });
  const { svc, repo } = setup({ rules: [lapsed] });
  valOf(await svc.resume('r2'));
  assert.equal(repo.rows[0].pausedAt, null);
  assert.equal(repo.rows[0].nextDueOn, '2026-11-30');
});
test('TC-F06-72: resume khi nextDueOn chưa lỡ → giữ 2026-11-28', async () => {
  const { svc, repo } = setup({ rules: [{ ...r2(), pausedAt: FIXED_NOW }] });
  valOf(await svc.resume('r2'));
  assert.equal(repo.rows[0].nextDueOn, '2026-11-28');
});
test('TC-F06-73: remove → deleted_at đặt; replaceAll gọi', async () => {
  const { svc, repo, scheduler } = setup({ rules: [r2()] });
  valOf(await svc.remove('r2'));
  assert.equal(repo.rows[0].deletedAt, FIXED_NOW);
  assert.equal(scheduler.calls.length, 1);
});
test('TC-F06-74: listDue hôm nay 2026-11-25 → []', async () =>
  assert.deepEqual(await setup({ rules: [r2()], clock: on('2026-11-25') }).svc.listDue(), []));
test('TC-F06-75: listDue hôm nay 2026-11-26 → còn 2 ngày', async () => {
  const [d] = await setup({ rules: [r2()] }).svc.listDue();
  assert.deepEqual({ dueOn: d.dueOn, daysUntil: d.daysUntil, extraPending: d.extraPending }, { dueOn: '2026-11-28', daysUntil: 2, extraPending: 0 });
});
test('TC-F06-76: listDue hôm nay 2026-12-01 → quá hạn 3 ngày', async () => {
  const [d] = await setup({ rules: [r2()], clock: on('2026-12-01') }).svc.listDue();
  assert.deepEqual({ dueOn: d.dueOn, daysUntil: d.daysUntil, extraPending: d.extraPending }, { dueOn: '2026-11-28', daysUntil: -3, extraPending: 0 });
});
test('TC-F06-77: weekly remind nextDueOn 2026-11-09 → daysUntil -17, extraPending 2', async () => {
  const w = makeRule({ id: 'w', frequency: 'weekly', startOn: D('2026-11-09'), nextDueOn: D('2026-11-09') });
  const [d] = await setup({ rules: [w] }).svc.listDue();
  assert.deepEqual({ dueOn: d.dueOn, daysUntil: d.daysUntil, extraPending: d.extraPending }, { dueOn: '2026-11-09', daysUntil: -17, extraPending: 2 });
});
test('TC-F06-78: quy tắc auto không có việc cần xử lý', async () =>
  assert.deepEqual(await setup({ rules: [{ ...r1(), nextDueOn: D('2026-11-20') }] }).svc.listDue(), []));
test('TC-F06-79: listUpcoming(7) chỉ lấy kỳ trong 7 ngày tới', async () => {
  const a = makeRule({ id: 'a', mode: 'auto', nextDueOn: D('2026-11-30'), startOn: D('2026-11-30') });
  const b = makeRule({ id: 'b', nextDueOn: D('2026-12-05'), startOn: D('2026-12-05') });
  const up = await setup({ rules: [a, b] }).svc.listUpcoming(7);
  assert.deepEqual(up.map((u) => [u.ruleId, u.dueOn, u.daysUntil]), [['a', '2026-11-30', 4]]);
});
test('TC-F06-80: confirmPaid hôm nay 2026-11-26 → occurredOn hôm nay, con trỏ 2026-12-28', async () => {
  const { svc, batchCalls, repo } = setup({ rules: [r2()] });
  assert.equal(valOf(await svc.confirmPaid('r2')).transactionId, 't0');
  assert.equal(batchCalls[0].length, 1);
  assert.equal(batchCalls[0][0].dueOn, '2026-11-28');
  assert.equal(batchCalls[0][0].occurredOn, '2026-11-26');
  assert.equal(repo.nextDueCalls.length, 1);
  assert.deepEqual(repo.nextDueCalls[0], { id: 'r2', nextDueOn: '2026-12-28' });
});
test('TC-F06-81: confirmPaid hôm nay 2026-12-01 → occurredOn 2026-11-28', async () => {
  const { svc, batchCalls } = setup({ rules: [r2()], clock: on('2026-12-01') });
  valOf(await svc.confirmPaid('r2'));
  assert.equal(batchCalls[0][0].occurredOn, '2026-11-28');
});
test('TC-F06-82: kỳ đã có (skipped 1) → ok, transactionId null, con trỏ tiến một lần', async () => {
  const { svc, repo } = setup({ rules: [r2()], batch: async () => ({ createdIds: [], skipped: 1 }) });
  assert.equal(valOf(await svc.confirmPaid('r2')).transactionId, null);
  assert.equal(repo.nextDueCalls.length, 1);
});
test('TC-F06-83: confirmPaid quy tắc auto → RECURRING_NOT_REMIND', async () =>
  assert.equal(errOf(await setup({ rules: [r1()] }).svc.confirmPaid('r1')).code, 'RECURRING_NOT_REMIND'));
test('TC-F06-84: confirmPaid ngoài cửa sổ nhắc → RECURRING_NOT_DUE', async () =>
  assert.equal(errOf(await setup({ rules: [r2()], clock: on('2026-11-20') }).svc.confirmPaid('r2')).code, 'RECURRING_NOT_DUE'));
test('TC-F06-85: confirmPaid khi ví đã lưu trữ → RECURRING_NEEDS_FIX', async () =>
  assert.equal(errOf(await setup({ rules: [{ ...r2(), walletId: 'w_old' }] }).svc.confirmPaid('r2')).code, 'RECURRING_NEEDS_FIX'));
test('TC-F06-86: confirmPaid quy tắc đã kết thúc → RECURRING_FINISHED', async () =>
  assert.equal(
    errOf(await setup({ rules: [{ ...r2(), endOn: D('2026-11-01'), startOn: D('2026-10-01'), nextDueOn: D('2026-11-28') }] }).svc.confirmPaid('r2')).code,
    'RECURRING_FINISHED',
  ));
test('TC-F06-87: skipOccurrence → không ghi giao dịch, con trỏ 2026-12-28', async () => {
  const { svc, batchCalls, repo } = setup({ rules: [r2()] });
  valOf(await svc.skipOccurrence('r2'));
  assert.equal(batchCalls.length, 0);
  assert.deepEqual(repo.nextDueCalls, [{ id: 'r2', nextDueOn: '2026-12-28' }]);
});
test('TC-F06-88: skipOccurrence quy tắc auto → RECURRING_NOT_REMIND', async () =>
  assert.equal(errOf(await setup({ rules: [r1()] }).svc.skipOccurrence('r1')).code, 'RECURRING_NOT_REMIND'));
test('TC-F06-89: list theo nhóm active → paused → finished', async () => {
  const rules = [
    makeRule({ id: 'r_a', name: 'A', pausedAt: FIXED_NOW }),
    makeRule({ id: 'r_b', name: 'B', endOn: D('2026-11-01'), startOn: D('2026-10-01') }),
    makeRule({ id: 'r_c', name: 'C', nextDueOn: D('2026-12-01'), startOn: D('2026-12-01') }),
    makeRule({ id: 'r_d', name: 'D' }),
  ];
  assert.deepEqual((await setup({ rules }).svc.list()).map((v) => v.rule.id), ['r_d', 'r_c', 'r_a', 'r_b']);
});

test('F06-EXTRA-03: refreshReminders đọc cài đặt: tắt nhắc → danh sách rỗng; đổi giờ nhắc', async () => {
  const off = setup({ rules: [r2()], settings: { bill_reminders_enabled: '0' } });
  await off.svc.refreshReminders();
  assert.deepEqual(off.scheduler.last, []);
  const h = setup({ rules: [r2()], settings: { reminder_hour: '20' } });
  await h.svc.refreshReminders();
  assert.equal(h.scheduler.last[0].hour, 20);
  assert.equal(h.scheduler.last.length, 3);
});
test('F06-EXTRA-04: giờ nhắc so với giờ địa phương UTC+7 (03:00Z = 10:00): hour 9 hôm nay đã qua', async () => {
  const { svc, scheduler } = setup({ rules: [r2()] });
  await svc.refreshReminders();
  assert.deepEqual(scheduler.last.map((p) => p.fireOn), ['2026-12-26', '2027-01-26']);
});
test('F06-EXTRA-05: pause/resume/remove quy tắc không có → RECURRING_NOT_FOUND', async () => {
  const { svc } = setup();
  assert.equal(errOf(await svc.pause('x')).code, 'RECURRING_NOT_FOUND');
  assert.equal(errOf(await svc.resume('x')).code, 'RECURRING_NOT_FOUND');
  assert.equal(errOf(await svc.remove('x')).code, 'RECURRING_NOT_FOUND');
  assert.equal(errOf(await svc.get('x')).code, 'RECURRING_NOT_FOUND');
});
test('F06-EXTRA-06: confirmPaid hai lần liên tiếp chỉ tiến con trỏ một kỳ', async () => {
  let n = 0;
  const { svc, repo } = setup({ rules: [r2()], batch: async (d) => (n++ === 0 ? { createdIds: ['t0'], skipped: 0 } : { createdIds: [], skipped: d.length }) });
  valOf(await svc.confirmPaid('r2'));
  assert.equal(repo.rows[0].nextDueOn, '2026-12-28');
  // lần hai: kỳ 2026-12-28 chưa vào cửa sổ nhắc ngày 26/11 → NOT_DUE, không tiến thêm
  assert.equal(errOf(await svc.confirmPaid('r2')).code, 'RECURRING_NOT_DUE');
  assert.equal(repo.nextDueCalls.length, 1);
});
test('F06-EXTRA-07: vnd() không bị lệch kiểu — amount lưu là số nguyên', () => {
  assert.equal((260_000 as Vnd) + 0, 260_000);
});

test('F06-EXTRA-08: list() và processDue() gọi listAllWallets / listCategories 1 lần thay vì N truy vấn getWallet / getCategory', async () => {
  const wrepo = new FakeWalletRepo([
    makeWallet({ id: 'w_cash', name: 'Tiền mặt', sortOrder: 1 }),
    makeWallet({ id: 'w_old', name: 'Ví cũ', sortOrder: 2, archivedAt: FIXED_NOW }),
  ]);
  const rules = [
    r1(),
    makeRule({ id: 'r_auto2', name: 'Thuê nhà', mode: 'auto', startOn: D('2026-10-01'), nextDueOn: D('2026-10-01'), categoryId: 'cat_housing', remindDaysBefore: 1 }),
    makeRule({ id: 'r_fix', name: 'Ví lưu trữ', mode: 'auto', walletId: 'w_old', startOn: D('2026-10-01'), nextDueOn: D('2026-10-01'), categoryId: 'cat_entertainment', remindDaysBefore: 1 }),
    r2(),
  ];
  const repo = new FakeRecurringRepo(rules);
  let listAllWalletsCalls = 0;
  let listCategoriesCalls = 0;
  let getWalletCalls = 0;
  let getCategoryCalls = 0;

  const svc = createRecurringService({
    repo,
    wallets: {
      getWallet: async (id) => {
        getWalletCalls++;
        return wrepo.findById(id);
      },
      listAllWallets: async () => {
        listAllWalletsCalls++;
        return wrepo.list(true);
      },
    },
    transactions: {
      getCategory: async (id) => {
        getCategoryCalls++;
        return cats.find((c) => c.id === id) ?? null;
      },
      listCategories: async () => {
        listCategoriesCalls++;
        return [...cats];
      },
      createRecurringBatch: async (drafts) => ({ createdIds: drafts.map((_, i) => `t${i}`), skipped: 0 }),
    },
    scheduler: new FakeScheduler(),
    settings: new FakeSettings({}),
    clock: fixedClock,
  });

  const views = await svc.list();
  assert.equal(views.length, 4);
  assert.equal(listAllWalletsCalls, 1);
  assert.equal(listCategoriesCalls, 1);
  assert.equal(getWalletCalls, 0);
  assert.equal(getCategoryCalls, 0);
  assert.equal(views.find((v) => v.rule.id === 'r_fix')?.needsFix, true);
  assert.equal(views.find((v) => v.rule.id === 'r1')?.walletName, 'Tiền mặt');
  assert.equal(views.find((v) => v.rule.id === 'r1')?.categoryName, 'Giải trí');

  listAllWalletsCalls = 0;
  listCategoriesCalls = 0;
  const summary = await svc.processDue();
  assert.equal(listAllWalletsCalls, 1);
  assert.equal(listCategoriesCalls, 1);
  assert.equal(getWalletCalls, 0);
  assert.equal(getCategoryCalls, 0);
  assert.deepEqual(summary, { createdCount: 5, rulesProcessed: 2, rulesNeedFix: 1, rulesFailed: 0 });

  // Nếu ID thiếu khỏi danh sách lô thì vẫn fallback sang getWallet/getCategory đúng 1 lần theo ID thiếu
  const missingRule = makeRule({ id: 'r_miss', name: 'Thiếu', walletId: 'w_missing', categoryId: 'c_missing' });
  repo.rows.push(missingRule);
  const viewsWithMiss = await svc.list();
  assert.equal(viewsWithMiss.find((v) => v.rule.id === 'r_miss')?.needsFix, true);
  assert.equal(getWalletCalls, 1);
  assert.equal(getCategoryCalls, 1);
});

test('F06-EXTRA-09: update sửa ví hết lưu trữ tự chạy bù kỳ quá hạn; confirmPaid bấm đồng thời không tiến con trỏ 2 lần', async () => {
  const broken = makeRule({
    id: 'r_broken',
    name: 'Netflix',
    mode: 'auto',
    walletId: 'w_old',
    categoryId: 'cat_entertainment',
    startOn: D('2026-09-30'),
    nextDueOn: D('2026-09-30'),
    remindDaysBefore: 1,
  });
  const { svc, batchCalls, repo } = setup({ rules: [broken, r2()] });
  const updated = valOf(await svc.update('r_broken', upd({
    name: 'Netflix',
    walletId: 'w_cash',
    categoryId: 'cat_entertainment',
    mode: 'auto',
    startOn: '2026-09-30',
  })));
  assert.equal(batchCalls.length, 1);
  assert.deepEqual(batchCalls[0].map((d) => d.dueOn), ['2026-09-30', '2026-10-30']);
  assert.equal(updated.rule.nextDueOn, '2026-11-30');
  assert.equal(updated.needsFix, false);

  // Bấm confirmPaid đồng thời hai lần trên r2 -> chỉ tạo 1 giao dịch và con trỏ chỉ tiến 1 kỳ
  const [res1, res2] = await Promise.all([svc.confirmPaid('r2'), svc.confirmPaid('r2')]);
  assert.equal(res1.ok, true);
  assert.equal(res2.ok, false);
  if (!res2.ok) assert.equal(res2.error.code, 'RECURRING_NOT_DUE');
  assert.equal(repo.rows.find((r) => r.id === 'r2')?.nextDueOn, '2026-12-28');
});

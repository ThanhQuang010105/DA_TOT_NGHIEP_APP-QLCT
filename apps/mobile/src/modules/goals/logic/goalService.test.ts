import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGoalService } from './goalService';
import { FIXED_NOW, clockAt, fixedClock } from '@/test-support/fakes';
import { FakeGoalRepo, makeContribution, makeGoal } from '@/test-support/goals';
import type { AppError, Clock, Result, Vnd } from '@/core/types';
import type { CreateContributionInput, CreateGoalInput, Goal, GoalContribution } from '../types';

function setup(goals: Goal[] = [], contributions: GoalContribution[] = [], clock: Clock = fixedClock) {
  const repo = new FakeGoalRepo(goals, contributions);
  return { repo, svc: createGoalService({ repo, clock }) };
}
const errOf = <T,>(r: Result<T>): AppError => {
  assert.equal(r.ok, false);
  return (r as { ok: false; error: AppError }).error;
};
const valOf = <T,>(r: Result<T>): T => {
  assert.equal(r.ok, true, JSON.stringify(r));
  return (r as { ok: true; value: T }).value;
};
const g1 = () => makeGoal({ id: 'g1' });
const dep = (id: string, amount: number, over: Partial<GoalContribution> = {}) =>
  makeContribution({ id, amount: amount as Vnd, ...over });
const wd = (id: string, amount: number, over: Partial<GoalContribution> = {}) =>
  makeContribution({ id, kind: 'withdraw', amount: amount as Vnd, ...over });
const goalInput = (p: Partial<CreateGoalInput> = {}): CreateGoalInput => ({
  id: 'g1', name: 'Mua laptop', targetAmount: 30_000_000, startOn: '2026-11-26', deadlineOn: '2027-05-26', period: 'month', ...p,
});
const contrib = (p: Partial<CreateContributionInput> = {}): CreateContributionInput => ({
  id: 'c1', goalId: 'g1', kind: 'deposit', amount: 6_000_000, contributedOn: '2026-11-26', note: null, ...p,
});

test('TC-F07-59: create g1 → GoalProgress ban đầu', async () => {
  const { svc, repo } = setup();
  const p = valOf(await svc.create(goalInput()));
  assert.deepEqual(
    { status: p.status, saved: p.saved, remaining: p.remaining, percent: p.percent, daysLeft: p.daysLeft, periodsLeft: p.periodsLeft, req: p.requiredPerPeriod },
    { status: 'active', saved: 0, remaining: 30_000_000, percent: 0, daysLeft: 181, periodsLeft: 6, req: 5_000_000 },
  );
  assert.deepEqual(
    [repo.goals[0].achievedAt, repo.goals[0].archivedAt, repo.goals[0].createdAt, repo.goals[0].updatedAt],
    [null, null, FIXED_NOW, FIXED_NOW],
  );
});
test('TC-F07-60: create khi đã có 20 mục tiêu → GOAL_LIMIT', async () => {
  const { svc, repo } = setup();
  repo.countActiveOverride = 20;
  const e = errOf(await svc.create(goalInput()));
  assert.equal(e.code, 'GOAL_LIMIT');
  assert.equal(e.message, 'Tối đa 20 mục tiêu đang theo dõi. Hãy lưu trữ bớt mục tiêu.');
});
test("TC-F07-61: repo trả 'duplicate' / id đã có → ok với bản đã có", async () => {
  const a = setup([g1()]);
  assert.equal(valOf(await a.svc.create(goalInput())).goal.id, 'g1');
  const b = setup();
  b.repo.forceDuplicate = true;
  assert.equal((await b.svc.create(goalInput())).ok, true);
});
test('TC-F07-62: nạp 6.000.000 → 20%, cần 4.000.000/kỳ, chưa đạt', async () => {
  const { svc, repo } = setup([g1()]);
  const p = valOf(await svc.addContribution(contrib()));
  assert.deepEqual([p.saved, p.percent, p.requiredPerPeriod], [6_000_000, 20, 4_000_000]);
  assert.equal(repo.setAchievedCalls.length, 0);
});
test('TC-F07-63: nạp tiếp 24.000.000 → đạt, setAchieved gọi', async () => {
  const { svc, repo } = setup([g1()]);
  valOf(await svc.addContribution(contrib()));
  const p = valOf(await svc.addContribution(contrib({ id: 'c2', amount: 24_000_000 })));
  assert.deepEqual([p.saved, p.status, p.requiredPerPeriod], [30_000_000, 'achieved', 0]);
  assert.deepEqual(repo.setAchievedCalls, [{ id: 'g1', achievedAt: FIXED_NOW }]);
});
test('TC-F07-64: rút 1 sau khi đạt → 29.999.999, achieved_at về null, active 99%', async () => {
  const { svc, repo } = setup([g1()]);
  valOf(await svc.addContribution(contrib({ amount: 30_000_000 })));
  const p = valOf(await svc.addContribution(contrib({ id: 'c2', kind: 'withdraw', amount: 1 })));
  assert.deepEqual([p.saved, p.status, p.percent], [29_999_999, 'active', 99]);
  assert.deepEqual(repo.setAchievedCalls[repo.setAchievedCalls.length - 1], { id: 'g1', achievedAt: null });
});
test('TC-F07-65: rút 6.500.001 khi saved 6.500.000 → GOAL_WITHDRAW_EXCEEDS, không ghi', async () => {
  const { svc, repo } = setup([g1()], [dep('c0', 6_500_000)]);
  const e = errOf(await svc.addContribution(contrib({ kind: 'withdraw', amount: 6_500_001 })));
  assert.equal(e.fields?.amount.code, 'GOAL_WITHDRAW_EXCEEDS');
  assert.equal(repo.insertContributionCalls.length, 0);
});
test('TC-F07-66: nạp vào mục tiêu đã lưu trữ → GOAL_ARCHIVED_READONLY', async () => {
  const { svc } = setup([{ ...g1(), archivedAt: FIXED_NOW }]);
  const e = errOf(await svc.addContribution(contrib()));
  assert.equal(e.code, 'GOAL_ARCHIVED_READONLY');
  assert.equal(e.message, 'Hãy khôi phục mục tiêu trước khi sửa.');
});
test('TC-F07-67: nạp vào mục tiêu không có → GOAL_NOT_FOUND', async () =>
  assert.equal(errOf(await setup().svc.addContribution(contrib())).code, 'GOAL_NOT_FOUND'));
test("TC-F07-68: insertContribution trả 'duplicate' → ok, saved không đổi", async () => {
  const { svc, repo } = setup([g1()], [dep('c0', 1_000_000)]);
  repo.forceDuplicateContribution = true;
  assert.equal(valOf(await svc.addContribution(contrib({ id: 'c9' }))).saved, 1_000_000);
});
test('TC-F07-69: xóa lần nạp 10tr khi còn lần rút 4tr → GOAL_DELETE_BREAKS_BALANCE, repo không xóa', async () => {
  const { svc, repo } = setup([g1()], [dep('c1', 10_000_000), wd('c2', 4_000_000)]);
  const e = errOf(await svc.removeContribution('g1', 'c1'));
  assert.equal(e.code, 'GOAL_DELETE_BREAKS_BALANCE');
  assert.equal(e.message, 'Không xóa được vì số đã tích sẽ âm. Hãy xóa các lần rút sau đó trước.');
  assert.equal(repo.removeContributionCalls.length, 0);
});
test('TC-F07-70: xóa lần rút 4tr → saved 10.000.000', async () => {
  const { svc } = setup([g1()], [dep('c1', 10_000_000), wd('c2', 4_000_000)]);
  assert.equal(valOf(await svc.removeContribution('g1', 'c2')).saved, 10_000_000);
});
test('TC-F07-71: xóa lần ghi làm saved tụt dưới mục tiêu khi đang achieved → achieved_at null', async () => {
  const { svc, repo } = setup([{ ...g1(), achievedAt: FIXED_NOW }], [dep('c1', 20_000_000), dep('c2', 10_000_000)]);
  const p = valOf(await svc.removeContribution('g1', 'c2'));
  assert.equal(p.status, 'active');
  assert.equal(repo.goals[0].achievedAt, null);
});
test('TC-F07-72: xóa lần ghi không có → CONTRIBUTION_NOT_FOUND', async () => {
  const { svc } = setup([g1()]);
  const e = errOf(await svc.removeContribution('g1', 'khong_co'));
  assert.equal(e.code, 'CONTRIBUTION_NOT_FOUND');
  assert.equal(e.message, 'Lần ghi không còn tồn tại.');
});
test('TC-F07-73: đổi mục tiêu xuống 5tr khi saved 6tr → achieved', async () => {
  const { svc, repo } = setup([g1()], [dep('c1', 6_000_000)]);
  const { id: _id, ...patch } = goalInput({ targetAmount: 5_000_000 });
  const p = valOf(await svc.update('g1', patch));
  assert.equal(p.status, 'achieved');
  assert.equal(repo.goals[0].achievedAt, FIXED_NOW);
});
test('TC-F07-74: update mục tiêu đã lưu trữ → GOAL_ARCHIVED_READONLY', async () => {
  const { svc } = setup([{ ...g1(), archivedAt: FIXED_NOW }]);
  const { id: _id, ...patch } = goalInput();
  assert.equal(errOf(await svc.update('g1', patch)).code, 'GOAL_ARCHIVED_READONLY');
});
test('TC-F07-75: mục tiêu quá hạn chỉ đổi tên (thời hạn quá khứ không đổi) → ok', async () => {
  const late = makeGoal({ id: 'g1', startOn: '2026-10-06' as never, deadlineOn: '2026-11-06' as never });
  const { svc } = setup([late]);
  const { id: _id, ...patch } = goalInput({ name: 'Tên mới', startOn: '2026-10-06', deadlineOn: '2026-11-06' });
  assert.equal(valOf(await svc.update('g1', patch)).goal.name, 'Tên mới');
});
test('TC-F07-76: 2027-05-27, saved 20tr → overdue, cần 10tr ngay, daysLeft -1', async () => {
  const { svc } = setup([g1()], [dep('c1', 20_000_000)], clockAt('2027-05-27T03:00:00.000Z'));
  const p = valOf(await svc.get('g1'));
  assert.deepEqual([p.status, p.periodsLeft, p.requiredPerPeriod, p.daysLeft], ['overdue', 0, 10_000_000, -1]);
});
test('TC-F07-77: đúng ngày hạn → active, daysLeft 0, periodsLeft 0, cần phần còn thiếu', async () => {
  const { svc } = setup([g1()], [dep('c1', 20_000_000)], clockAt('2027-05-26T03:00:00.000Z'));
  const p = valOf(await svc.get('g1'));
  assert.deepEqual([p.status, p.daysLeft, p.periodsLeft, p.requiredPerPeriod], ['active', 0, 0, 30_000_000 - 20_000_000]);
});
test('TC-F07-78: archive rồi list → archived ở cuối danh sách', async () => {
  const { svc } = setup([g1(), makeGoal({ id: 'g2', name: 'Khác' })]);
  valOf(await svc.archive('g1'));
  const list = await svc.list();
  assert.equal(list[list.length - 1].goal.id, 'g1');
  assert.equal(list[list.length - 1].status, 'archived');
});
test('TC-F07-79: restore khi đã có 20 mục tiêu chưa lưu trữ → ok', async () => {
  const { svc, repo } = setup([{ ...g1(), archivedAt: FIXED_NOW }]);
  repo.countActiveOverride = 20;
  assert.equal(valOf(await svc.restore('g1')).goal.archivedAt, null);
});
test('TC-F07-80: thứ tự overdue, active theo hạn, achieved, archived', async () => {
  const goals = [
    makeGoal({ id: 'arch', name: 'E', archivedAt: FIXED_NOW }),
    makeGoal({ id: 'ach', name: 'D', achievedAt: FIXED_NOW }),
    makeGoal({ id: 'a2', name: 'C', deadlineOn: '2027-03-26' as never }),
    makeGoal({ id: 'a1', name: 'B', deadlineOn: '2027-01-26' as never }),
    makeGoal({ id: 'od', name: 'A', startOn: '2026-10-01' as never, deadlineOn: '2026-11-01' as never }),
  ];
  const contribs = [dep('c1', 30_000_000, { goalId: 'ach' })];
  const { svc } = setup(goals, contribs);
  assert.deepEqual((await svc.list()).map((p) => p.goal.id), ['od', 'a1', 'a2', 'ach', 'arch']);
});
test('TC-F07-81: hai active cùng hạn → thứ tự tiếng Việt (Di chuyển trước Đi chơi)', async () => {
  const { svc } = setup([makeGoal({ id: 'x', name: 'Đi chơi' }), makeGoal({ id: 'y', name: 'Di chuyển' })]);
  assert.deepEqual((await svc.list()).map((p) => p.goal.name), ['Di chuyển', 'Đi chơi']);
});
test('TC-F07-82: listContributions mới nhất trước', async () => {
  const cs = [
    dep('a', 1, { contributedOn: '2026-11-26' as never }),
    dep('b', 1, { contributedOn: '2026-11-27' as never }),
    dep('c', 1, { contributedOn: '2026-11-28' as never }),
  ];
  const { svc } = setup([g1()], cs);
  assert.deepEqual(valOf(await svc.listContributions('g1')).map((c) => c.contributedOn), ['2026-11-28', '2026-11-27', '2026-11-26']);
});
test('TC-F07-83: lệch (saved đủ nhưng achieved_at null) → get tự đồng bộ một lần', async () => {
  const { svc, repo } = setup([g1()], [dep('c1', 30_000_000)]);
  const p = valOf(await svc.get('g1'));
  assert.equal(p.status, 'achieved');
  assert.equal(repo.setAchievedCalls.length, 1);
});
test('TC-F07-84: previewRequired', () => {
  const { svc } = setup();
  assert.deepEqual(
    svc.previewRequired({ targetAmount: 30_000_000, startOn: '2026-11-26' as never, deadlineOn: '2027-05-26' as never, period: 'month', saved: 6_000_000 }),
    { periodsLeft: 6, requiredPerPeriod: 4_000_000 },
  );
});

test('F07-EXTRA-02: get/archive/restore/listContributions mục tiêu không có → GOAL_NOT_FOUND', async () => {
  const { svc } = setup();
  for (const r of [await svc.get('x'), await svc.archive('x'), await svc.restore('x')]) assert.equal(errOf(r).code, 'GOAL_NOT_FOUND');
  assert.equal(errOf(await svc.listContributions('x')).code, 'GOAL_NOT_FOUND');
  assert.equal(errOf(await svc.get('x')).message, 'Mục tiêu không còn tồn tại.');
});
test('F07-EXTRA-03: archive mục tiêu đã lưu trữ → ok, không đổi', async () => {
  const { svc } = setup([{ ...g1(), archivedAt: '2026-01-01T00:00:00.000Z' as never }]);
  assert.equal(valOf(await svc.archive('g1')).goal.archivedAt, '2026-01-01T00:00:00.000Z');
});
test('F07-EXTRA-04: bắt đầu ở tương lai tính số kỳ từ startOn; tích trước vẫn được', async () => {
  const { svc } = setup([makeGoal({ id: 'g1', startOn: '2026-12-01' as never })]);
  assert.equal(valOf(await svc.get('g1')).periodsLeft, 6);
});
test('F07-EXTRA-05: xóa lần ghi của mục tiêu khác → CONTRIBUTION_NOT_FOUND', async () => {
  const { svc } = setup([g1(), makeGoal({ id: 'g2' })], [dep('c1', 5, { goalId: 'g2' })]);
  assert.equal(errOf(await svc.removeContribution('g1', 'c1')).code, 'CONTRIBUTION_NOT_FOUND');
});
test('F07-EXTRA-06: xóa lần ghi của mục tiêu đã lưu trữ → GOAL_ARCHIVED_READONLY', async () => {
  const { svc } = setup([makeGoal({ id: 'g1', archivedAt: FIXED_NOW })], [dep('c1', 500_000)]);
  assert.equal(errOf(await svc.removeContribution('g1', 'c1')).code, 'GOAL_ARCHIVED_READONLY');
});

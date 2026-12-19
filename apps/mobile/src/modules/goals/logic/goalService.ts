import { daysBetween } from '@/core/date';
import { MAX_ACTIVE_GOALS, goalPercent, goalStatus, periodsLeft, requiredPerPeriod } from '@/core/goal';
import { t, type ViKey } from '@/core/i18n/vi';
import { compareNamesVi, normalizeDisplayName } from '@/core/text';
import { vnd, type AppError, type FieldError, type Id, type IsoDate, type Result } from '@/core/types';
import type {
  CreateContributionInput,
  CreateGoalInput,
  Goal,
  GoalContribution,
  GoalFieldErrors,
  GoalProgress,
  GoalRow,
  GoalService,
  GoalServiceDeps,
  UpdateGoalInput,
} from '../types';
import { validateContributionDraft, validateGoalDraft } from './validateGoal';

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (code: string): Result<never> => ({
  ok: false,
  error: { code, message: t(`error.${code}` as ViKey) },
});
const validationFailed = (errors: Record<string, FieldError | undefined>): Result<never> => {
  const fields: Record<string, FieldError> = {};
  for (const [k, v] of Object.entries(errors)) if (v) fields[k] = v;
  const error: AppError = { code: 'VALIDATION_FAILED', message: t('error.VALIDATION_FAILED'), fields };
  return { ok: false, error };
};

export function createGoalService({ repo, clock }: GoalServiceDeps): GoalService {
  function progressOf(row: GoalRow): GoalProgress {
    const today = clock.today();
    const g = row.goal;
    const saved = row.saved;
    const from = today > g.startOn ? today : g.startOn; // max(hôm nay, startOn)
    const periods = periodsLeft(from, g.deadlineOn, g.period);
    return {
      goal: g,
      status: goalStatus(g, today),
      saved,
      remaining: vnd(Math.max(0, g.targetAmount - saved)),
      percent: goalPercent(saved, g.targetAmount),
      daysLeft: daysBetween(today, g.deadlineOn),
      periodsLeft: periods,
      requiredPerPeriod: vnd(requiredPerPeriod(g.targetAmount, saved, periods)),
    };
  }

  /**
   * Đồng bộ `achieved_at` theo số đã tích (BR-F07-06): đủ mục tiêu mà chưa có mốc → đặt; hụt mà đang có → xóa.
   * Gọi sau mọi thay đổi và cả khi đọc, nên lệch do bị ngắt giữa hai câu SQL tự lành (F07 §8).
   */
  async function reconcile(row: GoalRow): Promise<GoalRow> {
    const g = row.goal;
    const shouldBeAchieved = row.saved >= g.targetAmount;
    if (shouldBeAchieved && g.achievedAt === null) {
      const now = clock.now();
      await repo.setAchieved(g.id, now, now);
      return { ...row, goal: { ...g, achievedAt: now, updatedAt: now } };
    }
    if (!shouldBeAchieved && g.achievedAt !== null) {
      const now = clock.now();
      await repo.setAchieved(g.id, null, now);
      return { ...row, goal: { ...g, achievedAt: null, updatedAt: now } };
    }
    return row;
  }

  const load = async (id: Id): Promise<GoalRow | null> => {
    const row = await repo.findWithSaved(id);
    return row ? reconcile(row) : null;
  };

  return {
    async list() {
      const rawRows = await repo.listWithSaved();
      const rows: GoalRow[] = [];
      for (const r of rawRows) rows.push(await reconcile(r));
      const all = rows.map(progressOf);
      const byDeadline = (a: GoalProgress, b: GoalProgress) =>
        a.goal.deadlineOn < b.goal.deadlineOn ? -1 : a.goal.deadlineOn > b.goal.deadlineOn ? 1 : compareNamesVi(a.goal.name, b.goal.name);
      const saving = all.filter((p) => p.status === 'active' || p.status === 'overdue');
      return [
        ...saving.filter((p) => p.status === 'overdue').sort(byDeadline),
        ...saving.filter((p) => p.status === 'active').sort(byDeadline),
        ...all
          .filter((p) => p.status === 'achieved')
          .sort(
            (a, b) =>
              (a.goal.achievedAt! < b.goal.achievedAt! ? 1 : a.goal.achievedAt! > b.goal.achievedAt! ? -1 : 0) ||
              compareNamesVi(a.goal.name, b.goal.name),
          ),
        ...all.filter((p) => p.status === 'archived').sort(byDeadline),
      ];
    },

    async get(id) {
      const row = await load(id);
      return row ? ok(progressOf(row)) : fail('GOAL_NOT_FOUND');
    },

    async create(input: CreateGoalInput) {
      const existing = await load(input.id);
      if (existing) return ok(progressOf(existing)); // lưu hai lần (DEC-21)

      const errors: GoalFieldErrors = validateGoalDraft(input, { today: clock.today() });
      if (Object.keys(errors).length > 0) return validationFailed({ ...errors });
      if ((await repo.countActive()) >= MAX_ACTIVE_GOALS) return fail('GOAL_LIMIT');

      const now = clock.now();
      const row: Goal = {
        id: input.id,
        name: normalizeDisplayName(input.name),
        targetAmount: vnd(input.targetAmount!),
        startOn: input.startOn as IsoDate,
        deadlineOn: input.deadlineOn as IsoDate,
        period: input.period,
        achievedAt: null,
        archivedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      if ((await repo.insert(row)) === 'duplicate') {
        const dup = await load(input.id);
        return ok(progressOf(dup ?? { goal: row, saved: vnd(0) }));
      }
      return ok(progressOf({ goal: row, saved: vnd(0) }));
    },

    async update(id: Id, input: UpdateGoalInput) {
      const row = await load(id);
      if (!row) return fail('GOAL_NOT_FOUND');
      if (row.goal.archivedAt) return fail('GOAL_ARCHIVED_READONLY');

      const errors = validateGoalDraft(input, {
        today: clock.today(),
        existing: { startOn: row.goal.startOn, deadlineOn: row.goal.deadlineOn },
      });
      if (Object.keys(errors).length > 0) return validationFailed({ ...errors });

      const done = await repo.update(
        id,
        {
          name: normalizeDisplayName(input.name),
          targetAmount: vnd(input.targetAmount!),
          startOn: input.startOn as IsoDate,
          deadlineOn: input.deadlineOn as IsoDate,
          period: input.period,
        },
        clock.now(),
      );
      if (!done) return fail('GOAL_NOT_FOUND');
      const fresh = await load(id); // load đồng bộ lại achieved_at theo số tiền mục tiêu mới
      return fresh ? ok(progressOf(fresh)) : fail('GOAL_NOT_FOUND');
    },

    async archive(id) {
      const row = await load(id);
      if (!row) return fail('GOAL_NOT_FOUND');
      if (row.goal.archivedAt) return ok(progressOf(row));
      const now = clock.now();
      await repo.setArchived(id, now, now);
      return ok(progressOf((await load(id)) ?? row));
    },

    async restore(id) {
      const row = await load(id);
      if (!row) return fail('GOAL_NOT_FOUND');
      if (!row.goal.archivedAt) return ok(progressOf(row));
      await repo.setArchived(id, null, clock.now()); // giới hạn 20 chỉ chặn khi thêm mới (DEC-45)
      return ok(progressOf((await load(id)) ?? row));
    },

    async listContributions(goalId) {
      if (!(await repo.findWithSaved(goalId))) return fail('GOAL_NOT_FOUND');
      return ok(await repo.listContributions(goalId));
    },

    async addContribution(input: CreateContributionInput) {
      const row = await load(input.goalId);
      if (!row) return fail('GOAL_NOT_FOUND');
      if (row.goal.archivedAt) return fail('GOAL_ARCHIVED_READONLY');
      if (await repo.findContribution(input.id)) return ok(progressOf(row)); // lưu hai lần

      const errors = validateContributionDraft(input, { today: clock.today(), saved: row.saved });
      if (Object.keys(errors).length > 0) return validationFailed({ ...errors });

      const contribution: GoalContribution = {
        id: input.id,
        goalId: input.goalId,
        kind: input.kind,
        amount: vnd(input.amount!),
        contributedOn: input.contributedOn as IsoDate,
        note: input.note && input.note.trim() !== '' ? input.note.trim() : null,
        createdAt: clock.now(),
      };
      if ((await repo.insertContribution(contribution)) === 'duplicate') return ok(progressOf(row));
      const fresh = await load(input.goalId);
      return fresh ? ok(progressOf(fresh)) : fail('GOAL_NOT_FOUND');
    },

    async removeContribution(goalId, contributionId) {
      const row = await load(goalId);
      if (!row) return fail('GOAL_NOT_FOUND');
      if (row.goal.archivedAt) return fail('GOAL_ARCHIVED_READONLY');
      const c = await repo.findContribution(contributionId);
      if (!c || c.goalId !== goalId) return fail('CONTRIBUTION_NOT_FOUND');

      // Số đã tích nếu bỏ lần ghi này (BR-F07-10): không được âm.
      const savedAfter = row.saved + (c.kind === 'deposit' ? -c.amount : c.amount);
      if (savedAfter < 0) return fail('GOAL_DELETE_BREAKS_BALANCE');

      if (!(await repo.removeContribution(contributionId))) return fail('CONTRIBUTION_NOT_FOUND');
      const fresh = await load(goalId);
      return fresh ? ok(progressOf(fresh)) : fail('GOAL_NOT_FOUND');
    },

    previewRequired(p) {
      const today = clock.today();
      const from = today > p.startOn ? today : p.startOn;
      const periods = periodsLeft(from, p.deadlineOn, p.period);
      return { periodsLeft: periods, requiredPerPeriod: vnd(requiredPerPeriod(p.targetAmount, p.saved, periods)) };
    },
  };
}

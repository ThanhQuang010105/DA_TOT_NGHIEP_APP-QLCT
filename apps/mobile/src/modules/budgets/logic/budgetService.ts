import { budgetLevel, budgetPercent } from '@/core/budget';
import { daysLeftInPeriod, periodRange } from '@/core/date';
import { DomainError } from '@/core/errors';
import { t, type ViKey } from '@/core/i18n/vi';
import { compareNamesVi } from '@/core/text';
import { vnd, type AppError, type DateRange, type FieldError, type Id, type IsoDate, type Result, type Vnd } from '@/core/types';
import type { Category, TransactionChangeEvent, TransactionSnapshot } from '@/modules/transactions';
import type {
  Budget,
  BudgetFieldErrors,
  BudgetService,
  BudgetServiceDeps,
  BudgetStatus,
  CreateBudgetInput,
  UpdateBudgetInput,
} from '../types';
import { validateBudgetDraft, validateLimit } from './validateBudget';

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (code: string): Result<never> => ({
  ok: false,
  error: { code, message: t(`error.${code}` as ViKey) },
});
const validationFailed = (errors: BudgetFieldErrors): Result<never> => {
  const fields: Record<string, FieldError> = {};
  for (const [k, v] of Object.entries(errors)) if (v) fields[k] = v;
  const error: AppError = { code: 'VALIDATION_FAILED', message: t('error.VALIDATION_FAILED'), fields };
  return { ok: false, error };
};

export function createBudgetService(deps: BudgetServiceDeps): BudgetService {
  const { repo, transactions, notifier, settings, clock } = deps;

  function buildStatus(b: Budget, c: Category | null, spent: Vnd, today: IsoDate, range: DateRange): BudgetStatus {
    return {
      budget: b,
      category: {
        id: b.categoryId,
        name: c?.name ?? '',
        icon: c?.icon ?? 'ellipsis',
        color: c?.color ?? '#616161',
        archived: c ? c.archivedAt !== null : false,
      },
      periodStart: range.from,
      periodEnd: range.to,
      daysLeft: daysLeftInPeriod(today, range.to),
      spent,
      remaining: vnd(b.limitAmount - spent),
      percent: budgetPercent(spent, b.limitAmount),
      level: budgetLevel(spent, b.limitAmount),
    };
  }

  async function statusOf(b: Budget): Promise<BudgetStatus> {
    const today = clock.today();
    const range = periodRange(b.period, today);
    const c = await transactions.getCategory(b.categoryId);
    const spent = await transactions.sumExpenseForCategory(b.categoryId, range);
    return buildStatus(b, c, spent, today, range);
  }

  /**
   * Đánh giá một ngân sách và gửi cảnh báo nếu cần (BR-F04-11, 12). Ghi dòng cảnh báo TRƯỚC rồi mới gửi;
   * lỗi khi gửi chỉ ghi nhật ký, dòng cảnh báo vẫn giữ nên không gửi lại.
   */
  async function evaluateBudget(b: Budget): Promise<void> {
    if ((await settings.get('budget_alerts_enabled')) === '0') return;
    const today = clock.today();
    const range = periodRange(b.period, today);
    const spent = await transactions.sumExpenseForCategory(b.categoryId, range);
    const level = budgetLevel(spent, b.limitAmount);
    if (level === null) return;
    if ((await repo.getAlertLevels(b.id, range.from)).includes(level)) return;

    const inserted = await repo.addAlertLevels(
      b.id,
      range.from,
      level === 'over' ? ['warn', 'over'] : ['warn'],
      clock.now(),
    );
    // Chống race condition (REQ-F04-NFR-03): chỉ gửi khi chính lượt này vừa ghi mới mức cảnh báo.
    if (!inserted.includes(level)) return;
    const c = await transactions.getCategory(b.categoryId);
    try {
      await notifier.notifyBudget({
        budgetId: b.id,
        level,
        categoryName: c?.name ?? '',
        period: b.period,
        periodStart: range.from,
        spent,
        limit: b.limitAmount,
        percent: budgetPercent(spent, b.limitAmount),
      });
    } catch (e) {
      console.warn('Gửi cảnh báo ngân sách lỗi, bỏ qua:', e);
    }
  }

  const byPercent = (a: BudgetStatus, b: BudgetStatus) =>
    b.percent - a.percent || compareNamesVi(a.category.name, b.category.name);

  return {
    async list() {
      const rows = await repo.list();
      if (rows.length === 0) return [];

      let all: BudgetStatus[];
      if (transactions.listCategories && transactions.sumByCategory) {
        // Khử N+1 query: đọc danh mục chi 1 lần và gom tổng chi theo từng kỳ hiện có (tối đa 3 truy vấn phụ).
        const today = clock.today();
        const hasMonth = rows.some((r) => r.period === 'month');
        const hasWeek = rows.some((r) => r.period === 'week');
        const monthRange = periodRange('month', today);
        const weekRange = periodRange('week', today);

        const [categories, monthTotals, weekTotals] = await Promise.all([
          transactions.listCategories('expense', { includeArchived: true }),
          hasMonth ? transactions.sumByCategory('expense', monthRange) : Promise.resolve([]),
          hasWeek ? transactions.sumByCategory('expense', weekRange) : Promise.resolve([]),
        ]);
        const catById = new Map(categories.map((c) => [c.id, c]));
        const monthSpent = new Map(monthTotals.map((t) => [t.categoryId, t.total]));
        const weekSpent = new Map(weekTotals.map((t) => [t.categoryId, t.total]));

        all = rows.map((b) => {
          const isWeek = b.period === 'week';
          const range = isWeek ? weekRange : monthRange;
          const spent = (isWeek ? weekSpent.get(b.categoryId) : monthSpent.get(b.categoryId)) ?? vnd(0);
          return buildStatus(b, catById.get(b.categoryId) ?? null, spent, today, range);
        });
      } else {
        all = await Promise.all(rows.map(statusOf));
      }
      // Nhóm "Theo tháng" trước "Theo tuần" (BR-F04-16)
      return [
        ...all.filter((s) => s.budget.period === 'month').sort(byPercent),
        ...all.filter((s) => s.budget.period === 'week').sort(byPercent),
      ];
    },

    async get(id) {
      const b = await repo.findById(id);
      return b ? ok(await statusOf(b)) : fail('BUDGET_NOT_FOUND');
    },

    async create(input: CreateBudgetInput) {
      // Bấm lưu hai lần (DEC-21): trả bản đã có, không đánh giá lại.
      const existing = await repo.findById(input.id);
      if (existing) return ok(await statusOf(existing));

      const category = input.categoryId ? await transactions.getCategory(input.categoryId) : null;
      const exists =
        input.categoryId !== null && (input.period === 'week' || input.period === 'month')
          ? (await repo.findByCategoryAndPeriod(input.categoryId, input.period)) !== null
          : false;
      const errors = validateBudgetDraft(input, {
        category: category ? { kind: category.kind, archived: category.archivedAt !== null } : null,
        exists,
      });
      if (Object.keys(errors).length > 0) return validationFailed(errors);

      const now = clock.now();
      const row: Budget = {
        id: input.id,
        categoryId: input.categoryId!,
        period: input.period,
        limitAmount: vnd(input.limitAmount!),
        createdAt: now,
        updatedAt: now,
      };
      try {
        const res = await repo.insert(row);
        if (res === 'duplicate') return ok(await statusOf((await repo.findById(input.id)) ?? row));
      } catch (e) {
        if (e instanceof DomainError && e.code === 'BUDGET_EXISTS') {
          return validationFailed({ categoryId: { code: 'BUDGET_EXISTS', message: t('error.BUDGET_EXISTS') } });
        }
        throw e;
      }
      await evaluateBudget(row); // BR-F04-11(b)
      return ok(await statusOf(row));
    },

    async updateLimit(id: Id, input: UpdateBudgetInput) {
      const b = await repo.findById(id);
      if (!b) return fail('BUDGET_NOT_FOUND');
      const limitErr = validateLimit(input.limitAmount);
      if (limitErr) return validationFailed({ limitAmount: limitErr });

      const limit = vnd(input.limitAmount!);
      const now = clock.now();
      if (!(await repo.updateLimit(id, limit, now))) return fail('BUDGET_NOT_FOUND');
      // BR-F04-08 (DEC-49): xóa cảnh báo của kỳ hiện tại rồi đánh giá lại.
      const updated: Budget = { ...b, limitAmount: limit, updatedAt: now };
      await repo.clearAlerts(id, periodRange(b.period, clock.today()).from);
      await evaluateBudget(updated); // BR-F04-11(c)
      return ok(await statusOf(updated));
    },

    async remove(id) {
      if (!(await repo.remove(id))) return fail('BUDGET_NOT_FOUND');
      return ok(undefined);
    },

    async onTransactionChanged(e: TransactionChangeEvent) {
      try {
        if ((await settings.get('budget_alerts_enabled')) === '0') return;
        const today = clock.today();
        const snaps = [e.before, e.after].filter(
          (s): s is TransactionSnapshot => s !== null && s.kind === 'expense' && s.categoryId !== null,
        );
        const byCategory = new Map<Id, TransactionSnapshot[]>();
        for (const s of snaps) byCategory.set(s.categoryId!, [...(byCategory.get(s.categoryId!) ?? []), s]);

        for (const [categoryId, list] of byCategory) {
          for (const b of await repo.listByCategory(categoryId)) {
            // Chỉ đánh giá khi ngày giao dịch nằm trong kỳ HIỆN TẠI của ngân sách (BR-F04-11, TC-F04-60).
            const range = periodRange(b.period, today);
            if (list.some((s) => s.occurredOn >= range.from && s.occurredOn <= range.to)) await evaluateBudget(b);
          }
        }
      } catch (err) {
        console.warn('onTransactionChanged lỗi, bỏ qua:', err);
      }
    },
  };
}

/** Bản "không làm gì" cho đến khi `infra` có thông báo thật (T72). */
export const noopBudgetNotifier = { notifyBudget: async () => {} };

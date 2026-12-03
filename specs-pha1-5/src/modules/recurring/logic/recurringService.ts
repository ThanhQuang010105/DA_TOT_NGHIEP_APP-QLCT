import { addDays, daysBetween } from '@/core/date';
import { t, type ViKey } from '@/core/i18n/vi';
import {
  MAX_ACTIVE_RULES,
  MAX_CATCHUP_PER_RULE,
  MAX_EXTRA_PENDING,
  dueOccurrences,
  firstOccurrenceOnOrAfter,
  nextOccurrence,
} from '@/core/recurrence';
import { compareNamesVi, normalizeDisplayName } from '@/core/text';
import { vnd, type AppError, type FieldError, type Id, type IsoDate, type Result } from '@/core/types';
import type {
  CreateRecurringInput,
  DueItem,
  ProcessSummary,
  RecurringFieldErrors,
  RecurringRule,
  RecurringRuleView,
  RecurringService,
  RecurringServiceDeps,
  RuleStatus,
  UpdateRecurringInput,
} from '../types';
import { buildReminderPlans } from './reminderPlans';
import { validateRecurringDraft } from './validateRecurring';

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (code: string): Result<never> => ({
  ok: false,
  error: { code, message: t(`error.${code}` as ViKey) },
});
const validationFailed = (errors: RecurringFieldErrors): Result<never> => {
  const fields: Record<string, FieldError> = {};
  for (const [k, v] of Object.entries(errors)) if (v) fields[k] = v;
  const error: AppError = { code: 'VALIDATION_FAILED', message: t('error.VALIDATION_FAILED'), fields };
  return { ok: false, error };
};

const statusOf = (r: RecurringRule): RuleStatus =>
  r.pausedAt !== null ? 'paused' : r.endOn !== null && r.nextDueOn > r.endOn ? 'finished' : 'active';

export function createRecurringService(deps: RecurringServiceDeps): RecurringService {
  const { repo, wallets, transactions, scheduler, settings, clock } = deps;

  /** Quy tắc còn sống (chưa xóa mềm) hoặc null. */
  const findLive = async (id: Id) => {
    const r = await repo.findById(id);
    return r && r.deletedAt === null ? r : null;
  };

  async function viewOf(rule: RecurringRule): Promise<RecurringRuleView> {
    const w = await wallets.getWallet(rule.walletId);
    const c = await transactions.getCategory(rule.categoryId);
    return {
      rule,
      status: statusOf(rule),
      needsFix: !w || w.archivedAt !== null || !c || c.archivedAt !== null,
      walletName: w?.name ?? '',
      categoryName: c?.name ?? '',
      categoryIcon: c?.icon ?? 'ellipsis',
      categoryColor: c?.color ?? '#616161',
    };
  }

  /** Chạy bù một quy tắc auto. Ném lỗi nếu ghi lô thất bại (người gọi đếm vào rulesFailed). */
  async function processRule(rule: RecurringRule): Promise<{ created: number; needsFix: boolean; processed: boolean }> {
    if (rule.mode !== 'auto' || rule.pausedAt !== null || rule.deletedAt !== null) {
      return { created: 0, needsFix: false, processed: false };
    }
    if ((await viewOf(rule)).needsFix) return { created: 0, needsFix: true, processed: false };

    const { dues, nextPointer } = dueOccurrences({
      startOn: rule.startOn,
      frequency: rule.frequency,
      nextDueOn: rule.nextDueOn,
      endOn: rule.endOn,
      today: clock.today(),
      cap: MAX_CATCHUP_PER_RULE,
    });
    if (dues.length === 0) return { created: 0, needsFix: false, processed: true };

    // Ghi giao dịch TRƯỚC, đặt con trỏ SAU (DEC-50): nếu bị ngắt giữa chừng, lần sau hội tụ nhờ chỉ mục duy nhất.
    const result = await transactions.createRecurringBatch(
      dues.map((dueOn) => ({
        ruleId: rule.id,
        dueOn,
        occurredOn: dueOn,
        kind: rule.kind,
        walletId: rule.walletId,
        categoryId: rule.categoryId,
        amount: rule.amount,
        note: rule.note,
      })),
    );
    await repo.updateNextDue(rule.id, nextPointer, clock.now());
    return { created: result.createdIds.length, needsFix: false, processed: true };
  }

  async function refreshReminders(): Promise<void> {
    const nowHour = (Number(clock.now().slice(11, 13)) + 7) % 24; // UTC+7
    const hourSetting = Number.parseInt((await settings.get('reminder_hour')) ?? '9', 10);
    const enabled = ((await settings.get('bill_reminders_enabled')) ?? '1') !== '0';
    const plans = buildReminderPlans(await repo.listAll(), {
      nowDate: clock.today(),
      nowHour,
      hour: Number.isNaN(hourSetting) ? 9 : hourSetting,
      enabled,
    });
    try {
      await scheduler.replaceAll(plans);
    } catch (e) {
      console.warn('Lên lịch nhắc lỗi, bỏ qua:', e);
    }
  }

  async function validateFor(d: Omit<CreateRecurringInput, 'id'>, existing?: { walletId: Id; categoryId: Id }) {
    const w = d.walletId ? await wallets.getWallet(d.walletId) : null;
    const c = d.categoryId ? await transactions.getCategory(d.categoryId) : null;
    return validateRecurringDraft(d, {
      today: clock.today(),
      wallet: w ? { archived: w.archivedAt !== null } : null,
      category: c ? { kind: c.kind, archived: c.archivedAt !== null } : null,
      existing,
    });
  }

  const dueItem = async (r: RecurringRule, today: IsoDate): Promise<DueItem> => {
    let extra = 0;
    let d = nextOccurrence(r.startOn, r.frequency, r.nextDueOn);
    while (extra < MAX_EXTRA_PENDING && d <= today && (r.endOn === null || d <= r.endOn)) {
      extra++;
      d = nextOccurrence(r.startOn, r.frequency, d);
    }
    return {
      ruleId: r.id,
      name: r.name,
      kind: r.kind,
      amount: r.amount,
      dueOn: r.nextDueOn,
      daysUntil: daysBetween(today, r.nextDueOn),
      extraPending: extra,
    };
  };

  /** Điều kiện chung của "Đã trả" và "Bỏ qua kỳ này" (BR-F06-10, 11). */
  async function loadDueRule(ruleId: Id): Promise<Result<RecurringRule>> {
    const rule = await findLive(ruleId);
    if (!rule) return fail('RECURRING_NOT_FOUND');
    if (rule.mode !== 'remind') return fail('RECURRING_NOT_REMIND');
    if (statusOf(rule) === 'finished') return fail('RECURRING_FINISHED');
    if (rule.pausedAt !== null || addDays(rule.nextDueOn, -rule.remindDaysBefore) > clock.today()) {
      return fail('RECURRING_NOT_DUE');
    }
    return ok(rule);
  }

  const service: RecurringService = {
    refreshReminders,

    async list() {
      const views = await Promise.all((await repo.listAll()).map(viewOf));
      const group = (s: RuleStatus) => views.filter((v) => v.status === s);
      const byDue = (a: RecurringRuleView, b: RecurringRuleView) =>
        a.rule.nextDueOn < b.rule.nextDueOn ? -1 : a.rule.nextDueOn > b.rule.nextDueOn ? 1 : compareNamesVi(a.rule.name, b.rule.name);
      return [...group('active').sort(byDue), ...group('paused').sort(byDue), ...group('finished').sort(byDue)];
    },

    async get(id) {
      const r = await findLive(id);
      return r ? ok(await viewOf(r)) : fail('RECURRING_NOT_FOUND');
    },

    async create(input: CreateRecurringInput) {
      const existing = await repo.findById(input.id);
      if (existing && existing.deletedAt === null) return ok(await viewOf(existing)); // lưu hai lần

      const errors = await validateFor(input);
      if (Object.keys(errors).length > 0) return validationFailed(errors);
      if ((await repo.countActive()) >= MAX_ACTIVE_RULES) return fail('RECURRING_LIMIT');

      const now = clock.now();
      const startOn = input.startOn as IsoDate;
      const row: RecurringRule = {
        id: input.id,
        name: normalizeDisplayName(input.name),
        kind: input.kind,
        walletId: input.walletId!,
        categoryId: input.categoryId!,
        amount: vnd(input.amount!),
        note: input.note && input.note.trim() !== '' ? input.note.trim() : null,
        frequency: input.frequency,
        startOn,
        endOn: input.endOn as IsoDate | null,
        mode: input.mode,
        remindDaysBefore: input.mode === 'auto' ? 1 : input.remindDaysBefore,
        nextDueOn: startOn,
        pausedAt: null,
        deletedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      if ((await repo.insert(row)) === 'duplicate') {
        return ok(await viewOf((await repo.findById(input.id)) ?? row));
      }
      if (row.mode === 'auto' && row.nextDueOn <= clock.today()) await processRule(row);
      await refreshReminders();
      return ok(await viewOf((await repo.findById(input.id)) ?? row));
    },

    async update(id: Id, input: UpdateRecurringInput) {
      const old = await findLive(id);
      if (!old) return fail('RECURRING_NOT_FOUND');
      const errors = await validateFor({ ...input, id, kind: old.kind } as CreateRecurringInput, {
        walletId: old.walletId,
        categoryId: old.categoryId,
      });
      if (Object.keys(errors).length > 0) return validationFailed(errors);

      const startOn = input.startOn as IsoDate;
      // Đổi tần suất hoặc ngày bắt đầu: tính lại con trỏ, không chạy bù kỳ cũ (BR-F06-13, DEC-54).
      const scheduleChanged = input.frequency !== old.frequency || startOn !== old.startOn;
      const nextDueOn = scheduleChanged ? firstOccurrenceOnOrAfter(startOn, input.frequency, clock.today()) : null;

      await repo.update(
        id,
        {
          name: normalizeDisplayName(input.name),
          walletId: input.walletId!,
          categoryId: input.categoryId!,
          amount: vnd(input.amount!),
          note: input.note && input.note.trim() !== '' ? input.note.trim() : null,
          frequency: input.frequency,
          startOn,
          endOn: input.endOn as IsoDate | null,
          mode: input.mode,
          remindDaysBefore: input.mode === 'auto' ? 1 : input.remindDaysBefore,
        },
        nextDueOn,
        clock.now(),
      );
      const fresh = (await repo.findById(id))!;
      if (fresh.mode === 'auto' && fresh.nextDueOn <= clock.today()) await processRule(fresh);
      await refreshReminders();
      return ok(await viewOf((await repo.findById(id)) ?? fresh));
    },

    async pause(id) {
      if (!(await findLive(id))) return fail('RECURRING_NOT_FOUND');
      const now = clock.now();
      await repo.setPaused(id, now, null, now);
      await refreshReminders();
      return ok(undefined);
    },

    async resume(id) {
      const r = await findLive(id);
      if (!r) return fail('RECURRING_NOT_FOUND');
      // Kỳ trong thời gian tạm dừng không được ghi bù (BR-F06-14, DEC-55).
      const today = clock.today();
      const next = r.nextDueOn < today ? firstOccurrenceOnOrAfter(r.startOn, r.frequency, today) : null;
      await repo.setPaused(id, null, next, clock.now());
      await refreshReminders();
      return ok(undefined);
    },

    async remove(id) {
      if (!(await findLive(id))) return fail('RECURRING_NOT_FOUND');
      const now = clock.now();
      await repo.setDeleted(id, now, now);
      await refreshReminders();
      return ok(undefined);
    },

    async processDue(): Promise<ProcessSummary> {
      const summary: ProcessSummary = { createdCount: 0, rulesProcessed: 0, rulesNeedFix: 0, rulesFailed: 0 };
      for (const rule of await repo.listAll()) {
        try {
          const r = await processRule(rule);
          summary.createdCount += r.created;
          if (r.needsFix) summary.rulesNeedFix++;
          if (r.processed) summary.rulesProcessed++;
        } catch (e) {
          summary.rulesFailed++; // một quy tắc lỗi không làm hỏng quy tắc khác
          console.warn(`Chạy bù quy tắc ${rule.id} lỗi:`, e);
        }
      }
      await settings.set('last_recurring_run_on', clock.today());
      await refreshReminders();
      return summary;
    },

    async listDue() {
      const today = clock.today();
      const due = (await repo.listAll()).filter(
        (r) =>
          r.mode === 'remind' &&
          statusOf(r) === 'active' &&
          addDays(r.nextDueOn, -r.remindDaysBefore) <= today,
      );
      return (await Promise.all(due.map((r) => dueItem(r, today)))).sort((a, b) => (a.dueOn < b.dueOn ? -1 : a.dueOn > b.dueOn ? 1 : 0));
    },

    async listUpcoming(days) {
      const today = clock.today();
      const limit = addDays(today, days);
      const rules = (await repo.listAll()).filter((r) => statusOf(r) === 'active' && r.nextDueOn > today && r.nextDueOn <= limit);
      return (await Promise.all(rules.map((r) => dueItem(r, today)))).sort((a, b) => (a.dueOn < b.dueOn ? -1 : a.dueOn > b.dueOn ? 1 : 0));
    },

    async confirmPaid(ruleId) {
      const loaded = await loadDueRule(ruleId);
      if (!loaded.ok) return loaded;
      const rule = loaded.value;
      if ((await viewOf(rule)).needsFix) return fail('RECURRING_NEEDS_FIX');

      const today = clock.today();
      const dueOn = rule.nextDueOn;
      const result = await transactions.createRecurringBatch([
        {
          ruleId: rule.id,
          dueOn,
          occurredOn: dueOn < today ? dueOn : today, // không ghi ngày tương lai (DEC-27, DEC-57)
          kind: rule.kind,
          walletId: rule.walletId,
          categoryId: rule.categoryId,
          amount: rule.amount,
          note: rule.note,
        },
      ]);
      // Bấm hai lần: đọc lại quy tắc, chỉ tiến con trỏ nếu còn đúng kỳ vừa xử lý.
      const fresh = await findLive(ruleId);
      if (fresh && fresh.nextDueOn === dueOn) {
        await repo.updateNextDue(ruleId, nextOccurrence(rule.startOn, rule.frequency, dueOn), clock.now());
      }
      await refreshReminders();
      return ok({ transactionId: result.createdIds[0] ?? null });
    },

    async skipOccurrence(ruleId) {
      const loaded = await loadDueRule(ruleId);
      if (!loaded.ok) return loaded;
      const rule = loaded.value;
      await repo.updateNextDue(ruleId, nextOccurrence(rule.startOn, rule.frequency, rule.nextDueOn), clock.now());
      await refreshReminders();
      return ok(undefined);
    },
  };
  return service;
}

/** Bản "không làm gì" cho đến khi `infra` có thông báo thật (T72). */
export const noopReminderScheduler = { replaceAll: async () => {} };

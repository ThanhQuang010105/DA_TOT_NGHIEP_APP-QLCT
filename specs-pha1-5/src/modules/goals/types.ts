import type {
  BudgetPeriod,
  Clock,
  ContributionKind,
  FieldError,
  Id,
  IsoDate,
  IsoTimestamp,
  Result,
  Vnd,
} from '@/core/types';
import type { GoalStatus } from '@/core/goal';

export type { BudgetPeriod, GoalStatus };

export interface Goal {
  id: Id;
  name: string;
  targetAmount: Vnd;
  startOn: IsoDate;
  deadlineOn: IsoDate;
  period: BudgetPeriod;
  achievedAt: IsoTimestamp | null;
  archivedAt: IsoTimestamp | null;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
}
export interface GoalContribution {
  id: Id;
  goalId: Id;
  kind: ContributionKind;
  amount: Vnd;
  contributedOn: IsoDate;
  note: string | null;
  createdAt: IsoTimestamp;
}
export type Contribution = GoalContribution;

export interface CreateGoalInput {
  id: Id;
  name: string;
  targetAmount: number | null;
  startOn: string;
  deadlineOn: string;
  period: BudgetPeriod;
}
export type UpdateGoalInput = Omit<CreateGoalInput, 'id'>;
export interface CreateContributionInput {
  id: Id;
  goalId: Id;
  kind: ContributionKind;
  amount: number | null;
  contributedOn: string;
  note: string | null;
}

export interface GoalProgress {
  goal: Goal;
  status: GoalStatus; // BR-F07-07
  saved: Vnd; // Σ deposit − Σ withdraw
  remaining: Vnd; // max(0, target − saved)
  percent: number; // min(100, floor(saved × 100 / target))
  daysLeft: number; // daysBetween(today, deadline); âm khi quá hạn
  periodsLeft: number; // BR-F07-03
  requiredPerPeriod: Vnd; // BR-F07-04; 0 khi đã đạt
}

export interface GoalFieldErrors {
  name?: FieldError;
  targetAmount?: FieldError;
  startOn?: FieldError;
  deadlineOn?: FieldError;
  period?: FieldError;
}
export interface ContributionFieldErrors {
  amount?: FieldError;
  contributedOn?: FieldError;
  note?: FieldError;
}

export interface GoalRow {
  goal: Goal;
  saved: Vnd;
}
export interface GoalPatch {
  name: string;
  targetAmount: Vnd;
  startOn: IsoDate;
  deadlineOn: IsoDate;
  period: BudgetPeriod;
}
export interface GoalRepo {
  listWithSaved(): Promise<GoalRow[]>; // mọi mục tiêu kể cả lưu trữ
  findWithSaved(id: Id): Promise<GoalRow | null>;
  countActive(): Promise<number>; // archived_at IS NULL
  insert(row: Goal): Promise<'created' | 'duplicate'>;
  update(id: Id, patch: GoalPatch, updatedAt: IsoTimestamp): Promise<boolean>;
  setArchived(id: Id, archivedAt: IsoTimestamp | null, updatedAt: IsoTimestamp): Promise<boolean>;
  setAchieved(id: Id, achievedAt: IsoTimestamp | null, updatedAt: IsoTimestamp): Promise<boolean>;
  listContributions(goalId: Id): Promise<GoalContribution[]>; // ORDER BY contributed_on DESC, created_at DESC, id DESC
  findContribution(id: Id): Promise<GoalContribution | null>;
  insertContribution(row: GoalContribution): Promise<'created' | 'duplicate'>;
  removeContribution(id: Id): Promise<boolean>;
}

export interface GoalServiceDeps {
  repo: GoalRepo;
  clock: Clock;
}
export interface GoalService {
  list(): Promise<GoalProgress[]>; // BR-F07-13
  get(id: Id): Promise<Result<GoalProgress>>;
  create(input: CreateGoalInput): Promise<Result<GoalProgress>>;
  update(id: Id, input: UpdateGoalInput): Promise<Result<GoalProgress>>;
  archive(id: Id): Promise<Result<GoalProgress>>;
  restore(id: Id): Promise<Result<GoalProgress>>;
  listContributions(goalId: Id): Promise<Result<Contribution[]>>; // mới nhất trước
  addContribution(input: CreateContributionInput): Promise<Result<GoalProgress>>;
  removeContribution(goalId: Id, contributionId: Id): Promise<Result<GoalProgress>>;
  /** Xem trước ở SCR-71 (hàm thuần). */
  previewRequired(p: {
    targetAmount: number;
    startOn: IsoDate;
    deadlineOn: IsoDate;
    period: BudgetPeriod;
    saved: number;
  }): { periodsLeft: number; requiredPerPeriod: Vnd };
}

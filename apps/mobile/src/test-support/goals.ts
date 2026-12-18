// Đối tượng giả cho test của module `goals` (20 §2).
import type { Id, IsoDate, IsoTimestamp, Vnd } from '@/core/types';
import type { Goal, GoalContribution, GoalPatch, GoalRepo, GoalRow } from '@/modules/goals';
import { FIXED_NOW } from './fakes';

export function makeGoal(p: Partial<Goal> & { id: Id }): Goal {
  return {
    name: 'Mua laptop',
    targetAmount: 30_000_000 as Vnd,
    startOn: '2026-11-26' as IsoDate,
    deadlineOn: '2027-05-26' as IsoDate,
    period: 'month',
    achievedAt: null,
    archivedAt: null,
    createdAt: FIXED_NOW,
    updatedAt: FIXED_NOW,
    ...p,
  };
}
export function makeContribution(p: Partial<GoalContribution> & { id: Id }): GoalContribution {
  return {
    goalId: 'g1',
    kind: 'deposit',
    amount: 1_000_000 as Vnd,
    contributedOn: '2026-11-26' as IsoDate,
    note: null,
    createdAt: FIXED_NOW,
    ...p,
  };
}

export class FakeGoalRepo implements GoalRepo {
  goals: Goal[];
  contributions: GoalContribution[];
  countActiveOverride: number | null = null;
  forceDuplicate = false;
  forceDuplicateContribution = false;
  readonly setAchievedCalls: { id: Id; achievedAt: IsoTimestamp | null }[] = [];
  readonly insertContributionCalls: GoalContribution[] = [];
  readonly removeContributionCalls: Id[] = [];

  constructor(goals: Goal[] = [], contributions: GoalContribution[] = []) {
    this.goals = goals.map((g) => ({ ...g }));
    this.contributions = contributions.map((c) => ({ ...c }));
  }
  private savedOf(id: Id) {
    return this.contributions
      .filter((c) => c.goalId === id)
      .reduce((s, c) => s + (c.kind === 'deposit' ? c.amount : -c.amount), 0) as Vnd;
  }
  private row(g: Goal): GoalRow {
    return { goal: { ...g }, saved: this.savedOf(g.id) };
  }
  async listWithSaved() {
    return this.goals.map((g) => this.row(g));
  }
  async findWithSaved(id: Id) {
    const g = this.goals.find((x) => x.id === id);
    return g ? this.row(g) : null;
  }
  async countActive() {
    return this.countActiveOverride ?? this.goals.filter((g) => g.archivedAt === null).length;
  }
  async insert(row: Goal) {
    if (this.forceDuplicate) return 'duplicate' as const;
    this.goals.push({ ...row });
    return 'created' as const;
  }
  async update(id: Id, patch: GoalPatch, updatedAt: IsoTimestamp) {
    const g = this.goals.find((x) => x.id === id);
    if (!g) return false;
    Object.assign(g, patch, { updatedAt });
    return true;
  }
  async setArchived(id: Id, archivedAt: IsoTimestamp | null, updatedAt: IsoTimestamp) {
    const g = this.goals.find((x) => x.id === id);
    if (!g) return false;
    g.archivedAt = archivedAt;
    g.updatedAt = updatedAt;
    return true;
  }
  async setAchieved(id: Id, achievedAt: IsoTimestamp | null, updatedAt: IsoTimestamp) {
    this.setAchievedCalls.push({ id, achievedAt });
    const g = this.goals.find((x) => x.id === id);
    if (!g) return false;
    g.achievedAt = achievedAt;
    g.updatedAt = updatedAt;
    return true;
  }
  async listContributions(goalId: Id) {
    return this.contributions
      .filter((c) => c.goalId === goalId)
      .sort((a, b) => (a.contributedOn < b.contributedOn ? 1 : a.contributedOn > b.contributedOn ? -1 : a.id < b.id ? 1 : -1));
  }
  async findContribution(id: Id) {
    return this.contributions.find((c) => c.id === id) ?? null;
  }
  async insertContribution(row: GoalContribution) {
    this.insertContributionCalls.push(row);
    if (this.forceDuplicateContribution) return 'duplicate' as const;
    this.contributions.push({ ...row });
    return 'created' as const;
  }
  async removeContribution(id: Id) {
    this.removeContributionCalls.push(id);
    const n = this.contributions.length;
    this.contributions = this.contributions.filter((c) => c.id !== id);
    return this.contributions.length < n;
  }
}

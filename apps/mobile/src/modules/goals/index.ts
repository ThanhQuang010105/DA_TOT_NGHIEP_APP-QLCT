// Cửa chung của module `goals` (không phụ thuộc module nào). `ui` (SCR-70..73) thêm ở T61.
export type {
  Contribution,
  CreateContributionInput,
  CreateGoalInput,
  Goal,
  GoalContribution,
  GoalPatch,
  GoalProgress,
  GoalRepo,
  GoalRow,
  GoalService,
  GoalServiceDeps,
  GoalStatus,
  UpdateGoalInput,
} from './types';
export { createGoalService } from './logic/goalService';
export { validateContributionDraft, validateGoalDraft } from './logic/validateGoal';
export { createGoalRepo } from './data/goalRepo';

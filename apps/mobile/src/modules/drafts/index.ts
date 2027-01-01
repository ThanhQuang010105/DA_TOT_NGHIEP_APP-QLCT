// Cửa chung của module `drafts` (tách khỏi ui/index.ts để test Node không nạp react-native).
export type {
  Draft,
  DraftKind,
  DraftOrigin,
  DraftPatch,
  DraftRepo,
  DraftsService,
  DraftsServiceDeps,
  DraftStatus,
  DraftTransfer,
  DraftsUi,
  DraftWarnings,
  DuplicateHit,
  NewDraftInput,
} from './types';
export { createDraftRepo } from './data/draftRepo';
export { createDraftsService, DRAFT_TTL_DAYS } from './logic/draftsService';

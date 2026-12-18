# Tasks

## 1. Extract Cloud Supabase Layer and Consolidate Documentation

- [x] 1.1 Create `supabase/migrations/` and `supabase/functions/.gitkeep` at the repository root, relocate the three cloud PostgreSQL scripts from `specs-pha1-5/docs/specs/migrations/` as `0001_init_sync_schema.sql` (`supabase_sync.sql`), `0002_sync_hardening.sql` (`supabase_sync_hardening.sql`), and `0003_tombstones_and_server_cursor.sql` (`supabase_cloud_tombstones_and_server_cursor.sql`), delete the duplicate `0001_init.sql` and empty `migrations/` folder, and verify the three sequentially numbered SQL files exist under `supabase/migrations/`.
- [x] 1.2 Move `specs-pha1-5/docs/specs/` to `docs/specs/` at the repository root (removing the empty `specs-pha1-5/docs/` folder), move the three root deliverable files (`DAC-TA-NGHIEP-VU_NhieuVi-ChuyenTien_NganSach-CanhBao.docx`, `DAC-TA-NGHIEP-VU_NhieuVi-ChuyenTien_NganSach-CanhBao_3UC.docx`, `DAC-TA-NGHIEP-VU_NhieuVi-ChuyenTien_NganSach-CanhBao.md`) into `docs/reports/`, and verify spec traceability runs cleanly via `python3 docs/specs/tools/trace.py` while `openspec/` remains intact at the repository root.

## 2. Relocate Mobile Package to `apps/mobile/` and Decouple Tests

- [x] 2.1 Remove stale generated/unused files and directories inside `specs-pha1-5/` (`dist/`, `tests/`, `.agent/`, `.claude/`, `CLAUDE.md`, `scripts/sync-agent-config.mjs`), move `.agents/` out to the repository root, relocate the remaining `specs-pha1-5/` package directory to `apps/mobile/` (preserving `.env`, `.env.example`, `.npmrc`, and flat `src/infra/`), and verify `apps/mobile/package.json` and `apps/mobile/src/infra/migrations/` are in place with no leftover `specs-pha1-5/` folder.
- [x] 2.2 Update `apps/mobile/src/core/palette.test.ts` (`TC-F02-23`) to query the 16 default categories from `openMigratedMemoryDb()` (`@/test-support/sqlite`), update `apps/mobile/src/infra/migrate.test.ts` (`INFRA-MIG-01`) to assert `MIGRATIONS` structural invariants instead of reading `docs/specs/migrations/0001_init.sql`, update the source comment in `apps/mobile/src/infra/migrations/0001_init.ts`, and verify both test files pass via `node --import tsx --test src/core/palette.test.ts src/infra/migrate.test.ts` inside `apps/mobile/`.
- [x] 2.3 Clean up `apps/mobile/package.json` (remove the unused `"tests/**/*.test.ts"` glob from `"test"`, remove `"sync:agents"`, and add `"verify:sync": "tsx scripts/verify-supabase-sync.ts"`) and create a root `package.json` forwarding `check`, `typecheck`, `check:boundaries`, `check:ui-tokens`, `test`, `start`, `android`, and `verify:sync` via `npm --prefix apps/mobile`, verifying `npm run typecheck` and `npm run check:boundaries` pass when invoked from the repository root.

## 3. Update Root Guides, `.gitignore`, and AI Agent Configuration

- [x] 3.1 Merge `HUONG-DAN-CHAY-DU-AN.md` and `apps/mobile/HUONG-DAN-CAI-DAT.md` into a concise root `README.md` (documenting the Monorepo layout `apps/mobile/`, `supabase/`, `docs/`, and `openspec/`) and `docs/guides/getting-started.md` (updated for `apps/mobile` commands and Supabase `.env` configuration), delete the two old `HUONG-DAN-*.md` files, and verify all internal markdown links resolve to existing paths.
- [x] 3.2 Fold remaining safeguards (`GUI.md` context-overflow guard and `RQ1`–`RQ4` framing) into `AGENTS.md`, update path references from `specs-pha1-5/` to `apps/mobile/`, `supabase/migrations/`, and `docs/specs/` across `AGENTS.md`, `.agents/rules/*.md`, `.agents/skills/*/SKILL.md`, and root `.gitignore`, and verify zero remaining `specs-pha1-5` references exist outside `openspec/changes/`.

## 4. Workspace-Wide Integration Verification

- [x] 4.1 Run `npm run check` from the repository root (`typecheck`, `check:boundaries`, `check:ui-tokens`, and the full `node:test` suite) and verify 100% of checks and tests pass with 0 failures and 0 skipped tests.
- [x] 4.2 Run `npx expo export --platform android` inside `apps/mobile/` to verify the Expo Router / Metro Android bundle compiles cleanly from the new Monorepo path, remove the temporary `apps/mobile/dist/` output afterward, and run `openspec list` from root to confirm OpenSpec CLI resolution remains healthy.

## Workflow follow-up

- Archive the `restructure-monorepo-layout` change after reviewing and verifying the completed workspace structure.

# Proposal

## Why

The repository currently carries a historical directory layout from early project phases: the entire Expo mobile application lives inside a folder named `specs-pha1-5/`, local device SQLite migrations (`src/infra/migrations/*.ts`) and cloud Supabase PostgreSQL migrations (`docs/specs/migrations/supabase_*.sql`) are mixed across source and documentation alongside a stale duplicate `0001_init.sql`, and setup guides and deliverables are scattered across multiple directory levels. Restructuring into a clean Monorepo layout separates the Mobile client, the Cloud/Supabase backend layer, and centralized project documentation so the team can maintain specs and add upcoming backend/AI capabilities without ambiguity.

## What Changes

- **Move the Expo mobile client to a Monorepo package (`apps/mobile/`)**: Relocate `specs-pha1-5/` to `apps/mobile/` while keeping `apps/mobile/src/infra/` flat and preserving 100% of the internal Modular Monolith + N-Layer structure (`app/`, `src/{core,shared,infra,modules,config,test-support}`, `scripts/`) and `@/*` TypeScript path aliases.
- **Establish a dedicated Cloud & Backend layer at `supabase/`**: Create a top-level `supabase/` directory aligned with Supabase CLI conventions, move the three cloud PostgreSQL scripts from `specs-pha1-5/docs/specs/migrations/supabase_*.sql` into `supabase/migrations/` with explicit execution-order prefixes (`0001_init_sync_schema.sql`, `0002_sync_hardening.sql`, `0003_tombstones_and_server_cursor.sql`), and scaffold `supabase/functions/` as the home for future serverless/AI backend logic.
- **Eliminate duplicate SQLite SQL in docs and decouple unit tests**: Remove `specs-pha1-5/docs/specs/migrations/0001_init.sql` so `apps/mobile/src/infra/migrations/` is the single source of truth for on-device SQLite; update `TC-F02-23` (`palette.test.ts`) to validate the 16 default categories directly from `openMigratedMemoryDb()`, and replace the file-diff check `INFRA-MIG-01` (`migrate.test.ts`) with a structural integrity check on `MIGRATIONS`.
- **Consolidate non-OpenSpec documentation under root `docs/` (keeping `openspec/` at root)**:
  - Move system specifications from `specs-pha1-5/docs/specs/` to `docs/specs/` (retaining `features/`, `seed/`, and `tools/trace.py`, without the obsolete `migrations/` subfolder).
  - Merge the two overlapping setup guides (`HUONG-DAN-CHAY-DU-AN.md` and `specs-pha1-5/HUONG-DAN-CAI-DAT.md`) into a concise root `README.md` and `docs/guides/getting-started.md` updated for the current Offline-First + Supabase Auth workflow.
  - Group the three root capstone report deliverables (`DAC-TA-NGHIEP-VU_*.docx` and `.md`) under `docs/reports/`.
  - Keep `openspec/` untouched at the repository root as required by the OpenSpec CLI.
- **Hoist `.agents/` & drop unused legacy AI bridges**: Move `.agents/` to the repository root alongside `AGENTS.md` (which Antigravity discovers natively), fold remaining context notes from `CLAUDE.md` into `AGENTS.md`, remove unused Claude/legacy bridge artifacts (`CLAUDE.md`, `.claude/`, `.agent/`, `scripts/sync-agent-config.mjs`), update all `specs-pha1-5/` path references, add a thin root `package.json` forwarding commands (`check`, `test`, `start`, `android`, `verify:sync`) to `apps/mobile`, and remove stale build output (`dist/`) and the unused empty `tests/` directory.

## Capabilities

### New Capabilities

<!-- None (`skip_specs: true` is set in `.openspec.yaml` because this change is purely a repository layout, tooling, and documentation reorganization with zero changes to user-facing runtime behavior). -->

### Modified Capabilities

<!-- None. No behavioral requirements in `openspec/specs/` are modified. -->

## Impact

- **Mobile package (`apps/mobile/`)**: Relocates all mobile app files from `specs-pha1-5/` to `apps/mobile/`; updates `apps/mobile/src/core/palette.test.ts`, `apps/mobile/src/infra/migrate.test.ts`, the header comment in `apps/mobile/src/infra/migrations/0001_init.ts`, and scripts in `apps/mobile/package.json` (removing the empty `tests/**/*.test.ts` glob and `sync:agents`, and adding `verify:sync`).
- **Cloud/Backend layer (`supabase/`)**: Adds `supabase/migrations/0001..0003_*.sql` and `supabase/functions/.gitkeep`.
- **Documentation (`docs/` & `README.md`)**: Adds root `README.md` and `docs/guides/getting-started.md`, relocates specs to `docs/specs/`, and moves capstone deliverables to `docs/reports/`.
- **Workspace root & AI configuration (`package.json`, `AGENTS.md`, `.agents/`, `.gitignore`)**: Aligns all paths with `apps/mobile/`, `supabase/migrations/`, and `docs/specs/`, and removes unused `.agent/`, `.claude/`, `CLAUDE.md`, and `sync-agent-config.mjs`.

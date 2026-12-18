# Design

## Context

The personal finance management app uses an **Offline-First + Supabase BaaS** architecture (Expo SDK 58, Expo Router, `expo-sqlite`, and `@supabase/supabase-js`). Currently, the mobile app source code, architectural boundary checkers (`scripts/boundaries.ts`, `scripts/check-ui-tokens.ts`), AI agent configurations (`.agents/`, `CLAUDE.md`), and system specifications (`docs/specs/`) are all nested inside a legacy subfolder named `specs-pha1-5/` (see `proposal.md` for motivation).

Codebase inspection revealed four concrete constraints that govern how files can be moved safely:
1. **Package-scoped TypeScript alias (`@/* -> ./src/*`)**: All modules under `app/`, `src/`, and `scripts/verify-supabase-sync.ts` resolve `@/*` relative to the mobile package's `tsconfig.json`.
2. **Unit tests coupled to `../../docs/specs/migrations/0001_init.sql`**:
   - `src/core/palette.test.ts` (`TC-F02-23`) calls `readFileSync(join(__dirname, '../../docs/specs/migrations/0001_init.sql'))`. At the same time, `scripts/boundaries.ts` forbids any file under `src/core/` (including `*.test.ts`) from importing `@/infra/*` under rule `R1`, while explicitly permitting `*.test.ts` files to import `@/test-support/*` under `REQ-TST-05`.
   - `src/infra/migrate.test.ts` (`INFRA-MIG-01`) asserts character-for-character equality between `0001_init.ts` and `../../docs/specs/migrations/0001_init.sql` (whereas `0002_auth_sync.ts` has no `.sql` duplicate in `docs/`).
3. **OpenSpec CLI root requirement**: The OpenSpec CLI resolves `openspec/` at the repository root (`root.path`), so `openspec/` cannot be nested inside `docs/`.
4. **Expo `.npmrc` (`legacy-peer-deps=true`)**: Must stay co-located with the mobile package's `package.json` so `npm install` resolves React 19.3 and Expo SDK 58 peer dependencies cleanly.

## Goals / Non-Goals

**Goals:**
- Establish a clean Monorepo layout at the repository root with clear ownership boundaries: `apps/mobile/`, `supabase/`, `docs/`, and `openspec/`.
- Strictly separate **on-device SQLite migrations** (`apps/mobile/src/infra/migrations/*.ts`) from **Supabase PostgreSQL cloud migrations** (`supabase/migrations/000x_*.sql`), eliminating dead SQL copies from `docs/`.
- Preserve 100% of existing runtime behavior, pass `check:boundaries`, `check:ui-tokens`, `tsc --noEmit`, all unit/SQLite tests, and Android bundle export without regressions.
- Allow developers and AI coding agents opening the repository root to discover all agent skills/rules and run standard verification/dev commands directly from root.

**Non-Goals:**
- Do not split or reorganize files inside `apps/mobile/src/infra/` into subdirectories (keep it flat to avoid `@/infra/*` import churn).
- Do not merge `openspec/specs/` and `docs/specs/` in this change (both remain in place per team agreement).
- Do not introduce new backend/Edge Function runtime code or alter any SQLite or Supabase database schema.
- Do not enable `npm workspaces` dependency hoisting for React Native/Expo packages.

## Decisions

### 1. Isolated `apps/mobile/node_modules` with a thin root delegating `package.json`
- **Choice**: Place the Expo app in `apps/mobile/` with its own `.npmrc`, `package.json`, `package-lock.json`, and `node_modules/`, and add a dependency-free root `package.json` that forwards scripts via `npm --prefix apps/mobile run <script>`.
- **Rationale**: Expo Router (`"main": "expo-router/entry"`) and Metro Bundler assume local `node_modules` resolution unless custom monorepo Metro resolvers and symlink rules are maintained. Keeping dependencies isolated inside `apps/mobile/` preserves out-of-the-box Expo stability while giving developers single-command ergonomics from the repository root.
- **Alternatives considered**: Root `npm workspaces: ["apps/*"]` hoisting `node_modules` to root — rejected due to Metro entrypoint/symlink fragility and `legacy-peer-deps` leakage to future non-Expo packages.

### 2. Keep `apps/mobile/src/infra/` flat and retain `verify-supabase-sync.ts` in `apps/mobile/scripts/`
- **Choice**: Leave all files inside `apps/mobile/src/infra/` at their current relative paths, keep `verify-supabase-sync.ts` inside `apps/mobile/scripts/`, and expose `"verify:sync": "tsx scripts/verify-supabase-sync.ts"` in `apps/mobile/package.json` (and root `package.json`).
- **Rationale**: `verify-supabase-sync.ts` exercises the mobile sync client (`composeApp`, `createSyncService`, `createRealtimeSync`, `MIGRATIONS`) via `@/*` path aliases and `@supabase/supabase-js` installed in `apps/mobile`. Keeping it in `apps/mobile/scripts/` preserves `tsconfig.json` resolution with zero cross-package TypeScript hacks.
- **Alternatives considered**: Moving `verify-supabase-sync.ts` to `supabase/scripts/` — rejected because it breaks `@/*` imports and detaches the script from `apps/mobile/node_modules`.

### 3. Standardize cloud database & future backend layout under `supabase/`
- **Choice**: Create top-level `supabase/migrations/` and rename the three cloud PostgreSQL scripts with sequential 4-digit prefixes matching their dependency order:
  1. `0001_init_sync_schema.sql` (from `supabase_sync.sql`: base 10 tables, composite `(user_id, ...)` PKs/FKs, base RLS).
  2. `0002_sync_hardening.sql` (from `supabase_sync_hardening.sql`: hardened owner RLS policies, initial LWW triggers, `REPLICA IDENTITY FULL`, `supabase_realtime` publication).
  3. `0003_tombstones_and_server_cursor.sql` (from `supabase_cloud_tombstones_and_server_cursor.sql`: `sync_tombstones` table, monotonic `server_updated_at` cursor, updated `trg_sync_lww_guard`).
  Also create `supabase/functions/.gitkeep` to reserve the canonical location for future Supabase Edge Functions (OCR, Voice/Chat AI, anomaly detection).
- **Rationale**: Matches standard Supabase CLI conventions and makes cloud schema application order unambiguous.

### 4. Remove `docs/specs/migrations/0001_init.sql` and make mobile tests self-contained
- **Choice**:
  - Delete `0001_init.sql` and drop the `migrations/` subfolder when moving `specs/` to root `docs/specs/`.
  - Update `TC-F02-23` in `apps/mobile/src/core/palette.test.ts` to query `SELECT icon, color FROM categories WHERE is_default = 1` from `await openMigratedMemoryDb()` (`@/test-support/sqlite`) and assert all 16 default rows use valid `ICON_KEYS` and `COLOR_PALETTE` entries. This satisfies `boundaries.ts` (`REQ-TST-05` permits `*.test.ts` in `core/` to import `@/test-support/*` without violating `R1`).
  - Update `INFRA-MIG-01` in `apps/mobile/src/infra/migrate.test.ts` to verify `MIGRATIONS` structural invariants (contiguous versions `1..N`, non-empty `name` and `sql`) instead of diffing against an external file in `docs/`.
- **Rationale**: Eliminates the confusing dead SQL copy in `docs/` and keeps `apps/mobile/` tests hermetically contained within `apps/mobile/`.

### 5. Hoist `.agents/` to repo root, drop unused `.agent/` & Claude bridges, and consolidate `docs/`
- **Choice**:
  - Move `.agents/` (`rules/` and `skills/`) to the repository root next to `AGENTS.md` (both natively discovered by Antigravity without symlinks), fold the remaining context guard (`GUI.md` ~627 KB warning) and `RQ1`–`RQ4` summary from `CLAUDE.md` into `AGENTS.md`, remove unused `CLAUDE.md`, `.claude/`, `.agent/`, and `scripts/sync-agent-config.mjs`, and update all path references from `specs-pha1-5/` to `apps/mobile/`, `supabase/migrations/`, and `docs/specs/`.
  - Organize non-OpenSpec documentation under root `docs/`:
    - `docs/specs/`: `00-overview.md`..`50-audit-report.md`, `GUI.md`, `features/F01..F07`, `seed/`, `tools/trace.py`.
    - `docs/guides/getting-started.md` + root `README.md`: unified from `HUONG-DAN-CHAY-DU-AN.md` and `specs-pha1-5/HUONG-DAN-CAI-DAT.md`, updated with `apps/mobile` commands and Supabase `.env` setup.
    - `docs/reports/`: the three `DAC-TA-NGHIEP-VU_*` report files (`.docx`, `_3UC.docx`, `.md`).

## Risks / Trade-offs

- **[Risk] Untracked local `.env` in `specs-pha1-5/.env` could be misplaced or accidentally exposed during directory moves** → Mitigation: Move the directory intact so `apps/mobile/.env` and `apps/mobile/.env.example` stay in place, and verify both root `.gitignore` and `apps/mobile/.gitignore` exclude `.env`, `.env.*` (while keeping `!.env.example`), `node_modules/`, `.expo/`, and `dist/`.
- **[Risk] Temporary coexistence of `openspec/specs/` and `docs/specs/` could confuse contributors** → Mitigation: Document the clear division of responsibility in root `README.md` and `AGENTS.md` (`docs/specs/` holds full domain/feature specifications `F01`–`F07`; `openspec/` drives change-management workflows via OpenSpec CLI).
- **[Risk] Moving `node_modules` across directory levels could affect `.bin` symlinks if copied rather than renamed** → Mitigation: Use directory-level `mv` / `git mv` rather than file-by-file copying (re-running `npm install` in `apps/mobile/` only if `.bin` symlinks need refresh) and verify with `npm run check` and `npx expo export --platform android`.

## Migration Plan

1. **Extract cloud migrations, docs, and AI config out of `specs-pha1-5/`**:
   - Move the three `supabase_*.sql` files into `supabase/migrations/0001..0003_*.sql`, delete `specs-pha1-5/docs/specs/migrations/0001_init.sql`, and create `supabase/functions/.gitkeep`.
   - Move `specs-pha1-5/docs/specs/` to `docs/specs/` (removing the empty `specs-pha1-5/docs/` folder) and move the three root `DAC-TA-NGHIEP-VU_*` deliverables into `docs/reports/`.
   - Move `.agents/` to the repository root; remove unused `CLAUDE.md`, `scripts/sync-agent-config.mjs`, and stale generated directories (`specs-pha1-5/dist/`, `specs-pha1-5/tests/`, `.agent/`, `.claude/`).
2. **Relocate mobile package**: Move `specs-pha1-5/` to `apps/mobile/`.
3. **Update mobile tests & package scripts**:
   - Update `apps/mobile/src/core/palette.test.ts`, `apps/mobile/src/infra/migrate.test.ts`, `apps/mobile/src/infra/migrations/0001_init.ts` comment, and `apps/mobile/package.json`.
   - Create root `package.json` forwarding scripts to `apps/mobile`.
4. **Consolidate guides & update agent rules**:
   - Create root `README.md` and `docs/guides/getting-started.md`, then delete the obsolete root `HUONG-DAN-CHAY-DU-AN.md` and `apps/mobile/HUONG-DAN-CAI-DAT.md`.
   - Fold remaining `CLAUDE.md` safeguards into `AGENTS.md` and update path references in `AGENTS.md`, `.agents/rules/*`, and `.agents/skills/*`.
5. **End-to-end verification**:
   - Run `npm run check` from repo root (`tsc --noEmit`, `check-boundaries.ts`, `check-ui-tokens.ts`, and full `node:test` suite).
   - Run `python3 docs/specs/tools/trace.py` to confirm spec traceability integrity.
   - Run `npx expo export --platform android` inside `apps/mobile/` (cleaning up generated `dist/` afterward) to confirm Metro bundler builds cleanly.

# system-verification Specification

## Purpose

Defines automated system-level verification invariants covering `21-seed-and-demo.md` arithmetic parity, 10,000-transaction performance benchmarks (`REQ-NFR-05`), full cross-module Offline-First Cloud Sync (`F01–F07`), and 100% traceability coverage across test cases and feature specifications.

## ADDED Requirements

### Requirement: Demo seed dataset parity across all modules (`21-seed-and-demo.md`)
Loading `docs/specs/seed/seed-demo.sql` into a migrated SQLite database with clock fixed at `2026-11-26T03:00:00.000Z` SHALL reproduce all expected wallet balances, monthly/previous-month reports, category percentages, budget statuses, and goal progress figures before catch-up (§3.1), after initial `runStartupTasks()` catch-up (§3.2), and after `confirmPaid('r_rent')` (§3.3).

#### Scenario: Verify §3.1, §3.2, and §3.3 figures deterministically
- **WHEN** `seed-demo.sql` is executed on `openMigratedMemoryDb()` and evaluated through `composeApp()`
- **THEN** pre-catch-up balances (`33_600_000`), post-catch-up balances (`33_420_000`, `r_nflx` 180k, idempotent second startup), and post-confirmPaid figures (`Nov expense 7_080_000`, `r_rent.nextDueOn = 2026-12-28`) match every value specified in `21-seed-and-demo.md`

### Requirement: 10,000-transaction deterministic performance and SQL parity (`REQ-NFR-05`)
Generating 10,000 deterministic transactions matching the `docs/specs/seed/gen-perf.py` LCG in migrated SQLite SHALL preserve exact arithmetic parity with direct SQL `SUM` queries across `transactions.list`, `reports.getReport`, `balances.getWalletBalances`, and `budgets.list`, completing each operation well under 2,000 ms in Node.

#### Scenario: Benchmark 10,000 transactions with exact SQL parity
- **WHEN** 10,000 LCG-generated transactions are inserted and queried through composed services
- **THEN** all wallet balances, monthly report totals, and budget spent amounts match raw SQL `SUM` queries to the exact đồng and execute within latency bounds

### Requirement: Cross-module Offline-First Cloud Sync E2E (`F01–F07`)
Data created offline across `F01–F07` (wallets, manual transactions with tags, wallet transfers, budgets and budget alerts, goals and contributions, auto and remind recurring rules) on Device A and pushed via `createSyncService` SHALL pull onto a clean Device B with identical computed balances, budgets, goals, reports, transactions, and recurring state without duplicating auto-generated transactions.

#### Scenario: Device A pushes F01–F07 state and Device B pulls identically
- **WHEN** Device A claims offline data, syncs to the cloud backend, and Device B pulls for the same user before running `runStartupTasks()`
- **THEN** Device B computes identical wallet balances, budgets, goals, monthly report, recurring list/due/upcoming views, and transaction pages with `pendingCount === 0`

### Requirement: Automated specification traceability audit
Automated test suites in `src/**/*.test.ts` and `tests/**/*.test.ts` SHALL cover 100% of `TC-F06-01..97`, `TC-GLB-01..53`, `TC-SQL-01..08`, and `TC-FLOW-01..06`, and all `docs/specs/features/F01..F07` documents SHALL contain all 14 mandatory sections with zero undefined spec codes.

#### Scenario: Traceability audit passes with zero missing TC or undefined spec codes
- **WHEN** `tests/traceability-audit.test.ts` scans test files and `docs/specs/`
- **THEN** zero TC codes are missing and zero undefined spec codes or missing sections are reported

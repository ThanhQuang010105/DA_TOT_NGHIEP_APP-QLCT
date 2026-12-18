# recurring-bills Specification

## Purpose

Defines the end-to-end behavior for F06 recurring transactions and bill reminders, including automatic catch-up (`auto`), due bill reminders (`remind`), archived wallet/category recovery (`needsFix`), concurrent double-tap protection, N+1 lookup optimization, and deep-linking from notifications and the Overview screen to the due action sheet.

## ADDED Requirements

### Requirement: Automatic recurring catch-up and budget alert propagation
When the app runs startup tasks or creates/updates an active `auto` recurring rule with `nextDueOn <= today`, the system SHALL generate due transactions up to `MAX_CATCHUP_PER_RULE` (60) periods per run without duplicates, advance `nextDueOn`, and emit `TransactionChangeEvent` for each created transaction so F04 budgets evaluate and fire `warn`/`over` notifications.

#### Scenario: Auto catch-up triggers F04 warn and over budget alerts
- **WHEN** an active `auto` recurring expense rule catches up across due periods for a category with an active F04 budget
- **THEN** the system inserts each due transaction via `createRecurringBatch` (`source = 'recurring'`), emits `onChanged` per created transaction, and fires `warn` (at `>= 80%`) and `over` (at `>= 100%`) notifications without duplicating alerts in the same period

#### Scenario: Idempotent catch-up after startup or soft-delete
- **WHEN** `runStartupTasks()` runs multiple times consecutively, or runs after a user soft-deletes a recurring-generated transaction
- **THEN** the system creates zero additional transactions for already processed periods and does not recreate the soft-deleted transaction

#### Scenario: Soft-deleting rule preserves historical transactions
- **WHEN** the user soft-deletes a recurring rule via `remove()`
- **THEN** the rule disappears from `recurring.list()` and reminder plans, while all previously generated transactions remain intact

### Requirement: Archived wallet or category handling (`needsFix`) and recovery
When a recurring rule references an archived or missing wallet or category, the system SHALL flag `needsFix = true`, skip cursor advancement during `processDue()`, block `confirmPaid()` with `RECURRING_NEEDS_FIX`, and display actionable warnings in SCR-60 and SCR-61 while keeping the archived wallet selectable as the existing attachment until changed.

#### Scenario: Auto rule skips catch-up when wallet archived and catches up on fix
- **WHEN** a wallet used by an active `auto` rule is archived and `processDue()` runs past `nextDueOn`
- **THEN** `processDue()` reports `rulesNeedFix = 1` without advancing `nextDueOn`, and when the user updates the rule to an active wallet via `update()`, overdue occurrences are automatically caught up

#### Scenario: Card-level error banner on remind action failure
- **WHEN** tapping `Đã trả` or `Bỏ qua` directly on a due item card in SCR-60 fails (including `RECURRING_NEEDS_FIX`)
- **THEN** SCR-60 displays a top danger banner describing the error and offers a quick edit action when `RECURRING_NEEDS_FIX` occurs

### Requirement: Batch lookup optimization, double-tap serialization, and reminder deep-linking
`RecurringService` SHALL load wallets and categories via batch helpers (`listAllWallets`, `listCategories`) in `list()` and `processDue()` with per-id fallback, serialize `confirmPaid()` and `skipOccurrence()` per `ruleId`, request reminder permission + schedule reminders when creating/switching to `remind` mode, and support deep-linking via `ruleId` directly into SCR-62 (`DueOccurrenceSheet`).

#### Scenario: Pressing a bill notification or Overview bill row opens SCR-62
- **WHEN** the user taps a local bill reminder notification or a due/upcoming bill row in `BillBlock` on Overview
- **THEN** the app navigates to `/recurring` with `ruleId` and SCR-60 auto-opens SCR-62 (`DueOccurrenceSheet`) for the matching due item

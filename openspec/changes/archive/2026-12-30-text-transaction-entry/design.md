# Design

## Context

See `proposal.md` for motivation and scope, and `specs/transaction-text-entry/spec.md` (mirroring `docs/specs/features/F08-text-transaction-entry.md`) for behavioral requirements.

Current codebase baseline verified during exploration:
- **Overview screen (`apps/mobile/app/(tabs)/index.tsx`)** is currently the only screen rendering `<Fab />` (`apps/mobile/src/shared/ui/Fab.tsx`, 56×56 squircle at `right: 16, bottom: 18`).
- **Database constraints:** Both SQLite (`apps/mobile/src/infra/migrations/0001_init.ts`) and Supabase (`supabase/migrations/0001_init_sync_schema.sql`) already permit `'chat'` in `transactions.source` (`CHECK (source IN ('manual','recurring','chat','voice','ocr','notification'))`). Only TypeScript `CreateTransactionInput.source` in `apps/mobile/src/modules/transactions/types.ts` currently narrows to `'manual' | 'ocr' | 'notification'`.
- **Existing capture & AI patterns:**
  - `apps/mobile/src/modules/capture/` already exists with pure logic (`dedupEngine.ts`, `categoryKeywords.ts`, `sanitizeReceipt.ts`, `parseReceiptRegex.ts`) and UI (`ui/index.ts`).
  - `supabase/functions/parse-receipt/index.ts` establishes the project's Supabase Edge Function pattern: Bearer JWT validation via `supabase.auth.getUser()`, `GEMINI_API_KEY` from `Deno.env`, Gemini `responseJsonSchema` structured JSON output, and explicit HTTP error mapping (`401`, `400`, `429`, `502`, `503`).
  - `apps/mobile/src/infra/receiptOcr.ts` establishes the client infra port pattern respecting boundary rule `R2` (`infra` imports only `core` and `infra`; structural port matching).
- **Architectural constraints (`apps/mobile/scripts/boundaries.ts`):**
  - `R1`–`R8` strictly isolate `core`, `infra`, `shared`, `config`, `app`, and `modules/*/{types,data,logic,ui,index}`.
  - `T1` forbids `new Date()`, `Date.now()`, `Math.random()` inside `core/` and `modules/*/logic/`.
  - `capture` must remain cycle-free (`R7`); cross-module reads/writes are wired through `src/config/composition.ts` and `app/` ports.

## Goals / Non-Goals

**Goals:**
- Deliver the complete text-based transaction entry flow (M2 chat + M3 pasted bank SMS/email) without touching the `transactions` SQL schema or requiring the Draft Inbox module.
- Enforce defense-in-depth for privacy and AI safety: local PII masking, minimal payload (no DB transaction history), server-side JWT + durable 100/day per-user quota + zero-content logging, prompt-injection isolation, strict JSON schema + amount grounding verification, and deterministic local regex/keyword fallback.
- Provide a clean, reusable AI Assistant screen shell ready for the future Voice Entry UC (dynamic Mic ↔ Send button) and future Draft Inbox / chat-history extensions.
- Maintain 100% pass rate on `npm run check` (`tsc`, `check:boundaries`, `check:ui-tokens`, `node:test`).

**Non-Goals:**
- Implementing the Draft Inbox (`Hộp giao dịch nháp`) module, Level-2 multi-source merge, or 30-day draft expiration / fingerprint deduplication (Q4/Q5).
- Implementing audio recording / speech-to-text behind the Voice (Mic) icon (the icon is rendered when input is empty as the shared shell entry point; tapping it in this phase shows a lightweight coming-soon notice or delegates to a no-op stub until the Voice UC is built).
- Persisting chat conversation history in SQLite or Supabase (in-memory session state only in this phase).
- General-purpose conversational Q&A or financial advice beyond transaction extraction.

## Decisions

### 1. Module placement: extend `apps/mobile/src/modules/capture/` rather than creating a separate module
- **Decision:** Place pure text-entry logic (`maskPii.ts`, `groundAmount.ts`, `parseTextRegex.ts`, `textAnomaly.ts`, `textEntryService.ts`), types, and UI components (`AiAssistantScreen.tsx`, `DraftTransactionCard.tsx`, `DraftEditSheet.tsx`) inside `src/modules/capture/`, exposing a `TextCaptureService` via `src/modules/capture/index.ts` and wiring it in `src/config/composition.ts`.
- **Rationale:** `capture` already owns `categoryKeywords.ts` and `dedupEngine.ts` (which both OCR and text-entry reuse directly). Extending `capture` avoids duplicate Vietnamese normalization / dedup code and keeps the module dependency graph flat (`capture` does not import `transactions` or `wallets` in `logic/`—it receives structural ports/snapshots from `app/` or `composition.ts`, guaranteeing zero `R7` cycles).
- **Alternative considered:** Creating a brand-new `src/modules/assistant/` module. Rejected for now because it would either duplicate `categoryKeywords`/`dedupEngine` or create an extra cross-module dependency edge before Draft Inbox is introduced.

### 2. Dedicated Supabase Edge Function `parse-text-transaction` + durable daily quota table
- **Decision:** Create `supabase/functions/parse-text-transaction/index.ts` separate from `parse-receipt`, backed by a lightweight Postgres quota table/RPC in `supabase/migrations/0005_ai_daily_quota.sql` (e.g., `ai_daily_usage(user_id, usage_date, count)` with atomic `consume_ai_daily_quota(p_limit int)` RPC under `SECURITY DEFINER` checking `auth.uid()`).
- **Rationale:** Supabase Edge Functions run on ephemeral/stateless isolates, so an in-memory `Map` cannot reliably enforce the 100 calls/user/day limit across cold starts or concurrent workers. An atomic Postgres upsert + check RPC keyed by `(user_id, current_date at time zone 'Asia/Ho_Chi_Minh')` enforces the exact 100/day quota cleanly without storing any message content.
- **Alternative considered:** In-memory rate limit map inside Deno isolate. Rejected because cold starts reset counters and allow trivial quota bypass.

### 3. On-device PII masking pipeline (FE) before any network call
- **Decision:** Implement pure function `maskSensitiveText(raw: string): { masked: string; redactions: RedactionSummary }` in `src/modules/capture/logic/maskPii.ts`:
  1. Normalize whitespace and Unicode NFC; enforce length `<= 1_000` characters.
  2. Strip balance segments (`SD:`, `So du:`, `Số dư:`, `Balance:`, `SD hien tai:` followed by currency/amount).
  3. Strip Vietnamese phone numbers (`+84`/`0` followed by 9–10 digits with optional separators).
  4. Mask account/card numbers (explicit `TK`/`STK`/`So TK`/`Card` patterns or standalone 8–19 digit sequences not formatted as currency/date) down to `***XXXX` (last 4 digits).
  5. Preserve transaction amounts, dates, and merchant text untouched so grounding and extraction stay accurate.
- **Rationale:** Runs deterministically on-device (`core`/`logic` pure TS, 100% unit-testable), ensuring raw PII never leaves the handset or touches Edge Function memory.

### 4. Structured Gemini contract, anti-hallucination grounding & deterministic fallback
- **Decision:**
  - Request payload to `parse-text-transaction`:
    `{ maskedText, clarificationTurns?: Array<{ role: 'user' | 'assistant'; text: string }>, wallets: [{ id, name, type }], categories: [{ id, name, kind }], today: IsoDate }`.
  - System instruction wraps user text inside explicit data delimiters (`<UNTRUSTED_USER_TEXT>...</UNTRUSTED_USER_TEXT>`) with Q8 prompt-injection rules instructing Gemini to treat all content inside delimiters solely as transaction data.
  - Gemini `responseJsonSchema` outputs `{ status: 'extracted' | 'needs_clarification' | 'not_transaction', assistantMessage: string, clarificationQuestion?: string | null, items: RawTextTransactionItem[] }`, where each item includes `kind`, `amountVnd`, `occurredOn`, `note`, `categoryId`, `walletId`, `suspectedTransfer`, `transferToWalletId`, `bankRefCode`, `confidence`, `fieldConfidence`.
  - Client-side post-validation in `textEntryService.ts`:
    1. Reject malformed responses or amounts outside `1..MAX_AMOUNT` integer `Vnd`.
    2. **Grounding check (`groundAmount.ts`):** Extract all candidate Vietnamese monetary numbers from the active masked input chain (`45k` → `45000`, `1tr5` → `1500000`, `150,000VND` → `150000`, `2 củ` → `2000000`, `50.000đ` → `50000`, etc.). Every `item.amountVnd` MUST match a grounded numeric candidate from the active input chain.
    3. On timeout (30s), HTTP 5xx/network error, malformed JSON, or failed grounding: discard Gemini output and run `parseTextRegex.ts` (multi-clause splitter + Vietnamese amount/date/wallet/keyword parser) with `usedFallback: true` and low-confidence flags.
    4. HTTP 429 (daily quota exhausted) does **not** silently fall back—it surfaces the explicit daily-quota error per AS-06.
- **Rationale:** Guarantees zero hallucinated amounts reach the user while keeping graceful resilience when Gemini is temporarily unavailable or returns malformed JSON.

### 5. Bounded multi-turn clarification state machine (max 3 follow-up turns)
- **Decision:** Model clarification state in pure logic (`ClarificationSession`):
  ```text
  [IDLE] --(send text, status='needs_clarification')--> [CLARIFYING (turn=1, chain=[maskedT1, Q1])]
     ^                                                        |
     |---(status='extracted' / 'not_transaction')-------------+
     |---(turn == 3 & still incomplete -> stop & reset)-------+
  ```
  - Only masked messages belonging to the current incomplete transaction are sent in `clarificationTurns`.
  - Once `status === 'extracted'` (draft card produced) or `status === 'not_transaction'` or `turnCount >= 3` without resolving required fields, `ClarificationSession` immediately resets to `IDLE`.
  - Amount grounding checks against the concatenated masked user messages in the active `ClarificationSession` only—never older completed turns in the chat UI.
- **Rationale:** Eliminates context pollution, unbounded token growth, multi-turn jailbreak accumulation, and weakened grounding across unrelated earlier transactions.

### 6. Pre-confirmation guards (Duplicate M1, Transfer Q6, Anomaly Q7)
- **Decision:**
  - **Duplicate M1:** Extend `dedupEngine.ts` incoming `source` union to include `'chat'` and add a Level-1 check helper matching exact `amount`, same `kind`, and `Math.abs(daysBetween) <= 1` against recent SQLite transactions (fetched in `occurredOn ± 1 day` window) and currently pending draft cards in session.
  - **Transfer Q6:** Triggered when Gemini sets `suspectedTransfer: true` or local heuristic detects transfer phrasing (`chuyển tiền`, `chuyển khoản`, `từ <ví A> sang/qua <ví B>`, `rút về <ví>`, `nạp vào <ví>`) alongside ≥ 2 active wallets. Card displays a 3-way selector (`Chi` / `Thu` / `Chuyển ví`) and requires explicit source/destination wallet confirmation before calling `TransferService.create(...)`.
  - **Anomaly Q7:** Query category historical stats (`count`, `avgAmount`) from active non-deleted transactions of that category; if `count >= 3 && draft.amount > avgAmount * 10`, flag `isUnusualAmount = true` on the draft card and require a second confirmation modal (`Xác nhận số tiền lớn`) before calling `TransactionService.create(...)`.
- **Rationale:** Reuses existing `TransactionService`, `TransferService`, and `dedupEngine` with zero schema changes and keeps all financial math pure and testable.

### 7. Offline detection & UI architecture
- **Decision:**
  - **Connectivity check:** Expose a lightweight connectivity status hook/probe (combining `navigator.onLine` on web + Expo/RN reachability or sync/network monitor state, plus handling immediate fetch network failure) so the Assistant screen disables the Send button and displays an offline banner whenever offline.
  - **Overview FAB stack (`apps/mobile/app/(tabs)/index.tsx`):** Render a vertical floating action container at `right: 16, bottom: 18` with the new rounded-square AI Assistant button (Emerald-tinted surface or complementary elevated squircle with sparkle/chat icon, 52–56dp touch target) stacked directly above `<Fab />` with `12px` gap.
  - **Chat screen (`apps/mobile/app/assistant/index.tsx` → `AiAssistantScreen`):**
    - Follows `qlct-ui-layout` Emerald + Slate tokens (no AI slop, no purple gradients, crisp borders and inset cards).
    - Header: Back arrow (`←`) + title `"Trợ thủ AI"` (no star/home/headphone).
    - Bottom input bar: Text input + dynamic right button (`Mic` when `text.trim().length === 0`, `Send` when `text.trim().length > 0`; no bottom-left hamburger menu).
    - Message list: Date/disclaimer pill, user message bubbles, AI text summary + `DraftTransactionCard` list (no mascot avatar, no Like/Dislike buttons), optional batch `Xác nhận tất cả` footer bar when ≥ 2 pending drafts in a response.
    - Tapping a card or `Sửa` opens `DraftEditSheet` (modal/sheet reusing category/wallet pickers & integer VND amount input) to edit and save directly with `source: 'chat'`.
    - Back navigation intercepts hardware/header back when `pendingDraftCount > 0` to show the confirmation alert.

## Risks / Trade-offs

- **[Risk] PII regex over-masking legitimate transaction amounts or reference codes** → Mitigation: Only mask sequences explicitly preceded by account/balance/phone indicators or standalone digit runs ≥ 8 digits without currency units/separators; verify with comprehensive Vietnamese bank SMS test fixtures (VCB, TCB, MB, BIDV, ACB, TPBank, MoMo).
- **[Risk] Grounding false-negatives on creative Vietnamese number phrasing (e.g., "hai trăm rưỡi", "1tr250")** → Mitigation: Implement thorough Vietnamese numeric normalizer in `groundAmount.ts` covering `k`/`ngàn`/`nghìn`, `tr`/`triệu`/`củ`, compound shorthand (`1tr5`, `2tr350`, `50k5`), dot/comma separators, and common Vietnamese number words; include unit tests for edge cases.
- **[Risk] Offline detection drift on Android/iOS without adding a new native npm package** → Mitigation: `apps/mobile/package.json` does not include `expo-network` or `netinfo`; combine `navigator.onLine` (Web) + existing `networkMonitor` / `sync` offline status + lightweight reachability check on screen mount/focus and immediate network-error offline transition, avoiding unapproved native dependencies.
- **[Risk] Double-tap confirmation creating duplicate transactions** → Mitigation: Pre-generate deterministic `Id` per draft card (`ids.next()`), track per-card `confirming` lock state in UI, and rely on `TransactionService` idempotency (`id` primary key).
- **[Risk] Stateless Edge Function quota bypass across isolates** → Mitigation: Store daily counters atomically in Postgres via `0005_ai_daily_quota.sql` RPC; fail closed or handle DB error cleanly.

## Migration Plan

1. **Supabase DB migration (`supabase/migrations/0005_ai_daily_quota.sql`):** Add `ai_daily_usage` table (RLS enabled, no user-readable content) and `consume_ai_daily_quota(p_limit integer)` RPC. Deploy via `supabase db push` / SQL editor. Rollback: drop RPC and table (no impact on core tables).
2. **Supabase Edge Function (`supabase/functions/parse-text-transaction/index.ts`):** Deploy with existing `GEMINI_API_KEY` secret already configured in Supabase Secrets (`supabase functions deploy parse-text-transaction`). Rollback: disable/remove function; client falls back or shows unavailable error cleanly.
3. **Mobile App (`apps/mobile/`):** No SQLite migration required (`transactions.source` already supports `'chat'`). Ship incrementally behind `npm run check` (`tsc`, `check:boundaries`, `check:ui-tokens`, full `node:test` suite) and `npx expo export --platform android`.

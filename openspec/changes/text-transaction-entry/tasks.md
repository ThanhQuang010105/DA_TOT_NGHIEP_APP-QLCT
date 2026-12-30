# Tasks

## 1. Supabase Quota Migration & Text-Parsing Edge Function

- [ ] 1.1 Create `supabase/migrations/0005_ai_daily_quota.sql` defining the `ai_daily_usage` table (keyed by `(user_id, usage_date)` in UTC+7 with RLS enabled and no user-readable content) and atomic `consume_ai_daily_quota(p_limit integer)` RPC; verify SQL syntax and idempotency against the Supabase migration conventions in `supabase/migrations/0001..0004`.
- [ ] 1.2 Implement `supabase/functions/parse-text-transaction/index.ts` and `supabase/functions/parse-text-transaction/README.md`: enforce Supabase Auth JWT (`401` on invalid/missing token), enforce 1,000-char input bound and max 3 clarification turns (`400`), consume daily quota `100/user/day` (`429`), wrap user text in prompt-injection data delimiters (Q8), call Gemini with `GEMINI_API_KEY` from Supabase Secrets and strict `responseJsonSchema`, and emit zero-content operational logs (error code, latency, count only); verify request/response schema and error status mapping (`400`, `401`, `429`, `502`, `503`) with unit/mock tests or Deno check.

## 2. Core i18n Keys & Transactions `source: 'chat'` Contract

- [ ] 2.1 Add all Vietnamese UI strings, warning badges, dialogs, and error messages for text transaction entry into `apps/mobile/src/core/i18n/vi.ts`; verify with `npm run typecheck`.
- [ ] 2.2 Extend `CreateTransactionInput.source` in `apps/mobile/src/modules/transactions/types.ts` (and any source allowlist in `apps/mobile/src/modules/transactions/logic/transactionService.ts`) to accept `'chat'`, plus add a read helper on `TransactionRepo`/`TransactionsApi` if needed for fetching category historical average (`count`, `avgAmount`) and recent `occurredOn ± 1 day` candidates; add SQLite and service unit tests confirming `source = 'chat'` persists with `dirty = 1` and triggers `onChanged`, verified via `node --import tsx --test` in `apps/mobile/`.

## 3. On-Device Capture Logic (PII Masking, Grounding, Fallback, Guards & Multi-Turn)

- [ ] 3.1 Define text-capture types and ports (`TextDraftItem`, `TextParseRequest`, `TextParseResult`, `TextParserEngine`, `ClarificationSession`, `CategoryAverageStats`, `TextCaptureService`, etc.) in `apps/mobile/src/modules/capture/types.ts` and export factories/types through `apps/mobile/src/modules/capture/index.ts`; verify with `npm run typecheck` and `npm run check:boundaries`.
- [ ] 3.2 Implement `apps/mobile/src/modules/capture/logic/maskPii.ts` (Unicode NFC, 1,000-char validation, account/card truncation to last 4 digits, balance-line & phone-number removal) with unit tests in `maskPii.test.ts` covering VCB, TCB, MB, BIDV, TPBank, MoMo SMS/email samples and ensuring transaction amounts stay intact; verify tests pass.
- [ ] 3.3 Implement `apps/mobile/src/modules/capture/logic/groundAmount.ts` (Vietnamese shorthand & numeric parser for `k`, `nghìn`, `ngàn`, `tr`, `triệu`, `củ`, `1tr5`, `50.000đ`, `150,000VND`, etc., and grounding validator against the active masked input chain) with unit tests in `groundAmount.test.ts` covering valid matches and hallucinated-amount rejection; verify tests pass.
- [ ] 3.4 Implement `apps/mobile/src/modules/capture/logic/parseTextRegex.ts` (on-device rule-based multi-clause Vietnamese & bank-SMS fallback parser reusing `categoryKeywords.ts`, defaulting missing dates to `clock.today()` and clamping future dates) with unit tests in `parseTextRegex.test.ts` covering single-item, multi-item, bank SMS, and non-transaction text; verify tests pass.
- [ ] 3.5 Extend `apps/mobile/src/modules/capture/logic/dedupEngine.ts` (Level-1 duplicate matching for `'chat'` against DB candidates and pending session drafts) and implement `apps/mobile/src/modules/capture/logic/textGuards.ts` (internal wallet-transfer Q6 detector and unusual-amount Q7 `> 10x` average with `>= 3` history detector) with unit tests in `dedupEngine.test.ts` and `textGuards.test.ts`; verify tests pass.
- [ ] 3.6 Implement `apps/mobile/src/modules/capture/logic/textEntryService.ts` orchestrating PII masking → LLM port call → schema + grounding verification → automatic regex fallback on error/timeout/invalid/ungrounded output (preserving explicit HTTP 429 daily-quota error without silent fallback) → bounded 3-turn `ClarificationSession` state machine → Level-1 duplicate / Q6 transfer / Q7 anomaly guards; add unit tests in `textEntryService.test.ts` covering Main Scenario and AS-01..AS-10 using fakes (no `new Date()` / `Math.random()` per `T1`), verified via `npm run test` and `npm run check:boundaries`.

## 4. Infrastructure Client, Connectivity Check & Composition Root Wiring

- [ ] 4.1 Implement `apps/mobile/src/infra/textTransactionParser.ts` calling the `parse-text-transaction` Edge Function with Bearer JWT, 30-second `AbortController` timeout, and clean `Result` error mapping (`UNAUTHORIZED`, `RATE_LIMITED`, `TIMEOUT`, `NETWORK_ERROR`, `INVALID_RESPONSE`), plus unit tests in `textTransactionParser.test.ts` using mocked `fetchImpl`; verify tests pass and `npm run check:boundaries` has 0 `R2` violations.
- [ ] 4.2 Add lightweight cross-platform connectivity probe support (combining `navigator.onLine` / `networkMonitor` / reachability check without adding new npm packages) and wire `textCapture` + connectivity into `apps/mobile/src/config/composition.ts`, `apps/mobile/src/config/bootstrap.ts`, and `apps/mobile/src/config/ServicesContext.tsx`; update `composition.test.ts` and verify tests pass.

## 5. AI Assistant UI, Draft Cards, Edit Sheet & Overview Entry Point

- [ ] 5.1 Build `apps/mobile/src/modules/capture/ui/DraftTransactionCard.tsx` and `apps/mobile/src/modules/capture/ui/DraftEditSheet.tsx` (Emerald + Slate design tokens from `theme.ts`, no hardcoded hex outside tokens): render status (`Chờ xác nhận` / `Đã thêm` / `Đã bỏ`), `Có thể trùng` badge with comparison info, Q6 `Chi` / `Thu` / `Chuyển ví` selector + source/dest wallet pickers, Q7 two-step confirmation dialog, single `Xác nhận` / `Bỏ` buttons with double-tap lock, and full prefilled edit sheet saving via `TransactionService` (`source: 'chat'`) or `TransferService` + `notifyDataChanged()`; verify with `npm run typecheck` and `npm run check:ui-tokens`.
- [ ] 5.2 Build `apps/mobile/src/modules/capture/ui/AiAssistantScreen.tsx` and export through `apps/mobile/src/modules/capture/ui/index.ts`: clean header (back arrow + title, no star/home/headphone), message timeline (no mascot icon, no like/dislike), batch `Xác nhận tất cả` bar when `>= 2` pending drafts, offline banner & disabled submission when offline, bottom input bar without left menu icon toggling dynamically between Voice (`Mic`) when empty and `Send` when text is present (with 1,000-char counter/guard), and back-navigation exit alert when pending unconfirmed drafts exist; verify with `npm run typecheck`, `npm run check:ui-tokens`, and `npm run check:boundaries`.
- [ ] 5.3 Add thin Expo Router route `apps/mobile/app/assistant/index.tsx`, register it in `apps/mobile/app/_layout.tsx`, and add the rounded-square AI Assistant button directly above `<Fab />` on `apps/mobile/app/(tabs)/index.tsx`; verify with `npm run typecheck` and `npm run check:boundaries`.

## 6. End-to-End Integration Verification

- [ ] 6.1 Run full mobile verification suite from `apps/mobile/`: `npm run check` (`typecheck` + `check:boundaries` + `check:ui-tokens` + all `node:test` suites) and verify 100% pass with 0 failed and 0 skipped.
- [ ] 6.2 Run Android bundle verification (`npx expo export --platform android` in `apps/mobile/`, then remove temporary `dist/`) to confirm Expo Router routes, assets, and Metro bundling succeed cleanly.

## Workflow follow-up

- Archive the change with `openspec archive text-transaction-entry` after implementation and review are complete.
- Deploy `supabase/migrations/0005_ai_daily_quota.sql` and `supabase/functions/parse-text-transaction` to the Supabase project with `GEMINI_API_KEY` configured in Supabase Secrets.

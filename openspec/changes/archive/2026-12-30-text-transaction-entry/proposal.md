# Proposal

## Why

Manual transaction entry requires multiple taps per expense and creates friction when users want to log several small purchases or copy bank SMS/email notifications. Introducing text-based AI transaction entry lets users type natural Vietnamese sentences or paste bank alerts into a unified assistant chat screen, inspect extracted draft cards with duplicate/transfer/anomaly guards, and confirm them in one tap—without ever auto-saving unverified records or needing the full Draft Inbox module first.

## What Changes

- Add an AI Assistant entry button (rounded square) positioned directly above the existing `+` FAB on the Overview screen (`apps/mobile/app/(tabs)/index.tsx`) to launch a dedicated assistant chat route.
- Build a unified AI Assistant chat screen (shared shell for text entry and future voice entry): removes decorative/unused actions (star, home, headphone, bottom-left menu, mascot icon, like/dislike) and dynamically toggles the bottom-right action button between **Voice (mic icon)** when input is empty and **Send** when draft text is present.
- Implement on-device PII masking before any text leaves the device (truncating account/card numbers to last 4 digits; stripping balance lines and phone numbers) and enforce a 1,000-character input cap.
- Add a Supabase Edge Function (`parse-text-transaction`) requiring valid Supabase Auth JWT, enforcing a per-user daily quota (100 calls/user/day), zero-content server logging, prompt-injection defense (Q8), and Gemini Structured JSON output using `GEMINI_API_KEY` from Supabase Secrets.
- Implement client-side post-validation & safety guards: strict JSON validation, anti-hallucination amount grounding against input text, automatic fallback to an on-device regex/keyword rule engine on Gemini error/timeout (30s) or schema/grounding failure, and bounded multi-turn clarification (max 3 follow-up turns for incomplete drafts).
- Run pre-confirmation checks against existing local transactions (and in-session drafts): Level-1 duplicate warning (`Có thể trùng`), internal wallet-transfer disambiguation (Q6: ask `Chi` / `Thu` / `Chuyển ví`), and unusual amount 2-step confirmation (Q7: `> 10x` category average with ≥ 3 historical transactions).
- Render interactive draft transaction cards in chat with single `Xác nhận` / `Bỏ`, batch `Xác nhận tất cả` (when ≥ 2 drafts), tap-to-edit full form/sheet, and unsaved-draft exit confirmation; confirmed items persist via `TransactionService` (`source = 'chat'`) or `TransferService` with normal SQLite `dirty = 1` cloud sync and `notifyDataChanged()`.
- Disable text submission when offline, displaying an offline notice and suggesting manual entry.
- Keep chat history in-memory per session (no new SQLite/Supabase chat table in this phase; documented future extension for chat persistence and Draft Inbox integration).

## Capabilities

### New Capabilities
- `transaction-text-entry`: Text-based transaction entry via the AI Assistant chat flow (natural-language chat M2 and pasted bank SMS/email M3), including on-device PII masking, Edge Function Gemini extraction with grounding and rule-based fallback, bounded 3-turn multi-turn clarification, Level-1 duplicate/transfer/anomaly guards, and explicit draft-card review/confirmation into local SQLite (`source = 'chat'`).

### Modified Capabilities
<!-- No existing OpenSpec capability requirements are modified. Manual entry via the `+` button remains unchanged. -->

## Impact

- **Mobile App (`apps/mobile/`):**
  - `apps/mobile/app/(tabs)/index.tsx` & `apps/mobile/app/_layout.tsx` + new route `apps/mobile/app/assistant/index.tsx` (or `capture/text`).
  - `apps/mobile/src/modules/transactions/types.ts` & `logic/transactionService.ts`: allow `'chat'` in `CreateTransactionInput.source` (DB `CHECK` constraint already allows `'chat'`, so **no SQLite or Supabase schema migration is required** for `transactions`).
  - `apps/mobile/src/modules/capture/` (extending existing capture module with text-entry domain logic, PII masking, grounding verification, rule-based Vietnamese/bank-SMS parser, multi-turn state machine, anomaly/transfer detectors, and chat UI components) — zero circular dependencies (`capture` stays cleanly separated and wired via `src/config/composition.ts`).
  - `apps/mobile/src/infra/`: new `textTransactionParser.ts` (Edge Function client with JWT & 30s timeout) and connectivity state check integration.
  - `apps/mobile/src/core/i18n/vi.ts`: new Vietnamese UI strings and error messages.
- **Supabase Backend (`supabase/`):**
  - New Edge Function `supabase/functions/parse-text-transaction/index.ts` (JWT verification, daily rate limiting 100/user/day, Gemini structured extraction, zero-content logging).
  - Optional lightweight server-side daily quota tracking table/RPC migration in `supabase/migrations/` for durable 100 calls/user/day enforcement across stateless Edge Function isolates.
- **Reference Spec:** `docs/specs/features/F08-text-transaction-entry.md`.

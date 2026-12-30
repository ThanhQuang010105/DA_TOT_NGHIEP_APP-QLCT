import { isIsoDate } from '@/core/date';
import { t, tf, type ViKey } from '@/core/i18n/vi';
import { MAX_AMOUNT, vnd, type CategoryKind, type Id, type IsoDate, type Result } from '@/core/types';
import {
  MAX_CLARIFICATION_TURNS,
  TEXT_ENTRY_MAX_LENGTH,
  type CaptureCategoryOption,
  type ClarificationSession,
  type RawTextParseResponse,
  type RawTextTransactionItem,
  type TextAnalyzeInput,
  type TextAnalyzeOutcome,
  type TextCaptureService,
  type TextCaptureServiceDeps,
  type TextDraftItem,
  type TextExistingCandidate,
  type TextParserEngine,
  type TextWalletOption,
} from '../types';
import { inferCategoryIdFromText } from './categoryKeywords';
import { extractBankRefFromText, findLevel1TextDuplicate } from './dedupEngine';
import { isAmountGrounded } from './groundAmount';
import { maskSensitiveText } from './maskPii';
import { parseTextWithRules } from './parseTextRegex';
import { detectSuspectedTransfer, detectUnusualAmount } from './textGuards';

const LOW_CONFIDENCE_THRESHOLD = 0.7;
const NOTE_MAX_LENGTH = 200;

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (code: string): Result<never> => ({
  ok: false,
  error: { code, message: t(`error.${code}` as ViKey) },
});

function codePointLength(value: string): number {
  return [...value].length;
}

function clampNote(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (!cleaned) return null;
  const chars = [...cleaned];
  return chars.length > NOTE_MAX_LENGTH ? chars.slice(0, NOTE_MAX_LENGTH).join('') : cleaned;
}

function resolveCategoryId(
  rawId: string | null | undefined,
  note: string | null,
  kind: CategoryKind,
  categories: readonly CaptureCategoryOption[],
): Id {
  const sameKind = categories.filter((c) => c.kind === kind);
  if (rawId && sameKind.some((c) => c.id === rawId)) return rawId;
  if (note) {
    const inferred = inferCategoryIdFromText(note, kind, categories);
    if (inferred.categoryId) return inferred.categoryId;
  }
  const other = sameKind.find((c) => c.code === 'other_expense' || c.code === 'other_income');
  return other?.id ?? sameKind[0]?.id ?? categories[0]?.id ?? 'other_expense';
}

function resolveWalletId(
  rawId: string | null | undefined,
  wallets: readonly TextWalletOption[],
  defaultWalletId: Id | null,
): Id {
  if (rawId && wallets.some((w) => w.id === rawId)) return rawId;
  if (defaultWalletId && wallets.some((w) => w.id === defaultWalletId)) return defaultWalletId;
  return wallets[0]?.id ?? '';
}

function sanitizeDate(rawDate: string | null | undefined, today: IsoDate): {
  occurredOn: IsoDate;
  defaulted: boolean;
  clampedFromFuture: boolean;
} {
  if (!rawDate || !isIsoDate(rawDate)) {
    return { occurredOn: today, defaulted: true, clampedFromFuture: false };
  }
  if (rawDate > today) {
    return { occurredOn: today, defaulted: false, clampedFromFuture: true };
  }
  return { occurredOn: rawDate, defaulted: false, clampedFromFuture: false };
}

function parseStrictAmount(raw: number | string | null | undefined): number | null {
  if (typeof raw === 'number') {
    return Number.isSafeInteger(raw) && raw >= 1 && raw <= MAX_AMOUNT ? raw : null;
  }
  if (typeof raw === 'string' && /^\d+$/.test(raw.trim())) {
    const n = Number(raw.trim());
    return Number.isSafeInteger(n) && n >= 1 && n <= MAX_AMOUNT ? n : null;
  }
  return null;
}

function validateAndGroundLlmItems(
  raw: RawTextParseResponse,
  activeUserTexts: readonly string[],
): RawTextTransactionItem[] | null {
  if (!Array.isArray(raw.items) || raw.items.length === 0) return null;
  for (const item of raw.items) {
    if (!item || typeof item !== 'object') return null;
    if (item.kind !== 'expense' && item.kind !== 'income') return null;
    const amount = parseStrictAmount(item.amountVnd);
    if (amount === null) return null;
    if (!isAmountGrounded(amount, activeUserTexts)) return null;
  }
  return raw.items;
}

function attachGuardsToDraft(params: {
  draft: Omit<TextDraftItem, 'duplicateWarning' | 'transferSuggestion' | 'unusualAmount'>;
  sourceText: string;
  wallets: readonly TextWalletOption[];
  existingCandidates: readonly TextExistingCandidate[];
  sessionCandidates: readonly TextDraftItem[];
  categoryStatsById: TextAnalyzeInput['categoryStatsById'];
  llmSuspectedTransfer?: boolean;
  llmFromWalletId?: Id | null;
  llmToWalletId?: Id | null;
}): TextDraftItem {
  const { draft } = params;
  const dbMatch = findLevel1TextDuplicate(params.existingCandidates, {
    kind: draft.kind,
    amount: draft.amount,
    occurredOn: draft.occurredOn,
  });
  const sessionMatch = dbMatch
    ? null
    : findLevel1TextDuplicate(params.sessionCandidates, {
        kind: draft.kind,
        amount: draft.amount,
        occurredOn: draft.occurredOn,
      });

  const duplicateWarning = dbMatch
    ? {
        existingId: dbMatch.id,
        amount: dbMatch.amount,
        occurredOn: dbMatch.occurredOn,
        note: dbMatch.note,
        isSessionDraft: false,
      }
    : sessionMatch
      ? {
          existingId: sessionMatch.draftId,
          amount: sessionMatch.amount,
          occurredOn: sessionMatch.occurredOn,
          note: sessionMatch.note,
          isSessionDraft: true,
        }
      : null;

  const transferSuggestion = detectSuspectedTransfer({
    text: params.sourceText,
    wallets: params.wallets,
    llmSuspectedTransfer: params.llmSuspectedTransfer,
    llmFromWalletId: params.llmFromWalletId,
    llmToWalletId: params.llmToWalletId,
  });

  const unusualAmount = detectUnusualAmount(draft.amount, params.categoryStatsById[draft.categoryId]);

  return {
    ...draft,
    duplicateWarning,
    transferSuggestion,
    unusualAmount,
  };
}

/** Bản không làm gì (mặc định khi test Node không tiêm parser Supabase). */
export const noopTextParserEngine: TextParserEngine = {
  async parseText() {
    return fail('TEXT_SERVICE_UNAVAILABLE');
  },
};

/**
 * Dịch vụ nghiệp vụ F08 — Nhập giao dịch bằng văn bản:
 * 1. Kiểm tra đầu vào (không trống, <= 1.000 ký tự, có >= 1 ví hoạt động).
 * 2. Che PII cục bộ (số tài khoản/thẻ, số dư, số điện thoại).
 * 3. Gọi Edge Function Gemini với ngữ cảnh hỏi dở tối đa 3 lượt.
 * 4. Hậu kiểm schema + chống bịa số tiền (grounding).
 * 5. Tự động dự phòng bộ quy tắc trên máy khi Gemini lỗi/timeout/sai khuôn/bịa số
 *    (ngoại trừ HTTP 429 hết hạn mức ngày AS-06 và HTTP 401 chưa đăng nhập).
 * 6. Gắn cảnh báo Trùng lặp Mức 1 (AS-07), nghi chuyển ví Q6 (AS-08), số tiền bất thường Q7 (AS-09).
 */
export function createTextCaptureService(deps: TextCaptureServiceDeps): TextCaptureService {
  const { parser, clock, ids } = deps;

  function buildFallbackOutcome(params: {
    activeUserText: string;
    input: TextAnalyzeInput;
    today: IsoDate;
    errorCode: string;
    redactionCount: number;
  }): TextAnalyzeOutcome {
    const parsed = parseTextWithRules({
      text: params.activeUserText,
      wallets: params.input.wallets,
      categories: params.input.categories,
      defaultWalletId: params.input.defaultWalletId,
      today: params.today,
    });

    if (parsed.length === 0) {
      return {
        kind: 'fallback_empty',
        assistantMessage: t('capture.text.fallbackEmpty'),
        errorCode: params.errorCode,
        redactionCount: params.redactionCount,
        nextClarificationSession: null,
      };
    }

    const sessionPool: TextDraftItem[] = params.input.pendingSessionDrafts.filter((d) => d.status === 'pending');
    const drafts: TextDraftItem[] = [];
    for (const item of parsed) {
      const guarded = attachGuardsToDraft({
        draft: {
          draftId: ids.next(),
          transactionId: ids.next(),
          kind: item.kind,
          amount: item.amount,
          occurredOn: item.occurredOn,
          dateDefaultedToToday: item.dateDefaultedToToday,
          dateClampedFromFuture: item.dateClampedFromFuture,
          note: item.note,
          categoryId: item.categoryId,
          walletId: item.walletId,
          bankRefCode: item.bankRefCode,
          confidence: item.confidence,
          lowConfidence: true,
          usedFallback: true,
          status: 'pending',
        },
        sourceText: item.note ? `${params.activeUserText} ${item.note}` : params.activeUserText,
        wallets: params.input.wallets,
        existingCandidates: params.input.existingCandidates,
        sessionCandidates: sessionPool,
        categoryStatsById: params.input.categoryStatsById,
      });
      drafts.push(guarded);
      sessionPool.push(guarded);
    }

    return {
      kind: 'drafts',
      assistantMessage: t('capture.text.fallbackSummary'),
      drafts,
      usedFallback: true,
      fallbackErrorCode: params.errorCode,
      redactionCount: params.redactionCount,
      nextClarificationSession: null,
    };
  }

  return {
    async analyzeMessage(input: TextAnalyzeInput): Promise<Result<TextAnalyzeOutcome>> {
      const trimmed = input.text.trim();
      if (!trimmed) return fail('TEXT_ENTRY_EMPTY');
      if (codePointLength(trimmed) > TEXT_ENTRY_MAX_LENGTH) return fail('TEXT_ENTRY_TOO_LONG');
      if (input.wallets.length === 0) return fail('TEXT_NO_ACTIVE_WALLET');

      const redaction = maskSensitiveText(trimmed);
      const redactionCount =
        redaction.maskedAccounts + redaction.strippedBalances + redaction.strippedPhones;
      const today = clock.today();
      const priorSession = input.clarificationSession;
      const priorTurns = priorSession?.turns ?? [];
      const activeUserTexts = [
        ...priorTurns.filter((turn) => turn.role === 'user').map((turn) => turn.text),
        redaction.masked,
      ];
      const combinedActiveUserText = activeUserTexts.join('\n');

      const parseRes = await parser.parseText({
        maskedText: redaction.masked,
        clarificationTurns: priorTurns,
        wallets: [...input.wallets],
        categories: [...input.categories],
        today,
      });

      if (!parseRes.ok) {
        const code = parseRes.error.code;
        if (code === 'TEXT_DAILY_QUOTA_EXCEEDED') {
          return ok({
            kind: 'quota_exceeded',
            assistantMessage: t('capture.text.quotaReply'),
            redactionCount,
            nextClarificationSession: priorSession,
          });
        }
        if (code === 'TEXT_UNAUTHORIZED') {
          return fail('TEXT_UNAUTHORIZED');
        }
        return ok(
          buildFallbackOutcome({
            activeUserText: combinedActiveUserText,
            input,
            today,
            errorCode: code,
            redactionCount,
          }),
        );
      }

      const raw = parseRes.value;
      if (raw.status === 'not_transaction') {
        const msg = raw.assistantMessage?.trim() || t('capture.text.notTransactionReply');
        return ok({
          kind: 'not_transaction',
          assistantMessage: msg,
          redactionCount,
          nextClarificationSession: null,
        });
      }

      if (raw.status === 'needs_clarification') {
        const nextFollowUpCount = priorSession ? priorSession.followUpCount + 1 : 0;
        if (nextFollowUpCount >= MAX_CLARIFICATION_TURNS) {
          return ok({
            kind: 'clarification_limit_reached',
            assistantMessage: t('capture.text.clarificationLimitReply'),
            redactionCount,
            nextClarificationSession: null,
          });
        }
        const question =
          raw.clarificationQuestion?.trim() ||
          raw.assistantMessage?.trim() ||
          t('capture.text.notTransactionReply');
        const nextSession: ClarificationSession = {
          turns: [
            ...priorTurns,
            { role: 'user', text: redaction.masked },
            { role: 'assistant', text: question },
          ],
          followUpCount: nextFollowUpCount,
        };
        return ok({
          kind: 'clarification',
          assistantMessage: question,
          redactionCount,
          nextClarificationSession: nextSession,
        });
      }

      if (raw.status !== 'extracted') {
        return ok(
          buildFallbackOutcome({
            activeUserText: combinedActiveUserText,
            input,
            today,
            errorCode: 'TEXT_INVALID_RESPONSE',
            redactionCount,
          }),
        );
      }

      const validatedItems = validateAndGroundLlmItems(raw, activeUserTexts);
      if (!validatedItems) {
        return ok(
          buildFallbackOutcome({
            activeUserText: combinedActiveUserText,
            input,
            today,
            errorCode: 'TEXT_INVALID_RESPONSE',
            redactionCount,
          }),
        );
      }

      const sessionPool: TextDraftItem[] = input.pendingSessionDrafts.filter((d) => d.status === 'pending');
      const drafts: TextDraftItem[] = [];

      for (const item of validatedItems) {
        const kind: CategoryKind = item.kind === 'income' ? 'income' : 'expense';
        const amount = vnd(parseStrictAmount(item.amountVnd)!);
        const dateInfo = sanitizeDate(item.occurredOn, today);
        const note = clampNote(item.note);
        const categoryId = resolveCategoryId(item.categoryId, note, kind, input.categories);
        const walletId = resolveWalletId(item.walletId, input.wallets, input.defaultWalletId);
        const bankRefCode = item.bankRefCode?.trim() || extractBankRefFromText(note ?? redaction.masked);
        const confidence =
          typeof item.confidence === 'number' && Number.isFinite(item.confidence)
            ? Math.max(0, Math.min(1, item.confidence))
            : 0.85;
        const lowConfidence = confidence < LOW_CONFIDENCE_THRESHOLD || dateInfo.clampedFromFuture;

        const guarded = attachGuardsToDraft({
          draft: {
            draftId: ids.next(),
            transactionId: ids.next(),
            kind,
            amount,
            occurredOn: dateInfo.occurredOn,
            dateDefaultedToToday: dateInfo.defaulted,
            dateClampedFromFuture: dateInfo.clampedFromFuture,
            note,
            categoryId,
            walletId,
            bankRefCode,
            confidence,
            lowConfidence,
            usedFallback: false,
            status: 'pending',
          },
          sourceText: note ? `${combinedActiveUserText} ${note}` : combinedActiveUserText,
          wallets: input.wallets,
          existingCandidates: input.existingCandidates,
          sessionCandidates: sessionPool,
          categoryStatsById: input.categoryStatsById,
          llmSuspectedTransfer: Boolean(item.suspectedTransfer),
          llmFromWalletId: item.walletId ?? null,
          llmToWalletId: item.transferToWalletId ?? null,
        });
        drafts.push(guarded);
        sessionPool.push(guarded);
      }

      const defaultSummary =
        drafts.length === 1
          ? t('capture.text.extractedSingleSummary')
          : tf('capture.text.extractedSummary', { count: drafts.length });

      return ok({
        kind: 'drafts',
        assistantMessage: raw.assistantMessage?.trim() || defaultSummary,
        drafts,
        usedFallback: false,
        fallbackErrorCode: null,
        redactionCount,
        nextClarificationSession: null,
      });
    },
  };
}

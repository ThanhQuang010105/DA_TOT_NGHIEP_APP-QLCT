/**
 * Hạ tầng gọi Supabase Edge Function `parse-text-transaction` cho tính năng F08 (nhập giao dịch bằng văn bản).
 * Tuân thủ luật R2: `infra` chỉ import `core` và `infra`, khớp cấu trúc với `TextParserEngine`.
 * Không chứa `GEMINI_API_KEY` phía client — xác thực bằng Bearer Supabase JWT.
 */
import { t, type ViKey } from '@/core/i18n/vi';
import type { CategoryKind, IsoDate, Result, WalletType } from '@/core/types';
import { getSupabaseConfig } from '@/infra/supabase';

export const DEFAULT_TEXT_PARSE_TIMEOUT_MS = 30_000;

interface WalletOption {
  id: string;
  name: string;
  type: WalletType;
}

interface CategoryOption {
  id: string;
  code: string | null;
  name: string;
  kind: CategoryKind;
}

interface ClarificationTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface RawTextParsePayload {
  status?: 'extracted' | 'needs_clarification' | 'not_transaction' | null;
  assistantMessage?: string | null;
  clarificationQuestion?: string | null;
  items?: Array<{
    kind?: string | null;
    amountVnd?: number | string | null;
    occurredOn?: string | null;
    note?: string | null;
    categoryId?: string | null;
    walletId?: string | null;
    suspectedTransfer?: boolean | null;
    transferToWalletId?: string | null;
    bankRefCode?: string | null;
    confidence?: number | null;
    fieldConfidence?: {
      amount?: number | null;
      occurredOn?: number | null;
      categoryId?: number | null;
      walletId?: number | null;
      note?: number | null;
    } | null;
  }> | null;
}

interface TextParseRequestPort {
  maskedText: string;
  clarificationTurns: ClarificationTurn[];
  wallets: WalletOption[];
  categories: CategoryOption[];
  today: IsoDate;
}

export interface TextParserEnginePort {
  parseText(req: TextParseRequestPort): Promise<Result<RawTextParsePayload>>;
}

export interface SupabaseTextParserOptions {
  endpointUrl?: string;
  anonKey?: string;
  getAccessToken: () => Promise<string | null>;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  onNetworkStatus?: (online: boolean) => void;
}

const fail = (code: string): Result<never> => ({
  ok: false,
  error: { code, message: t(`error.${code}` as ViKey) },
});

function resolveEndpointUrl(override?: string): string {
  if (override?.trim()) return override.trim();
  const env = typeof process !== 'undefined' ? process.env : undefined;
  const fromEnv = env?.EXPO_PUBLIC_TEXT_PARSE_URL?.trim();
  if (fromEnv) return fromEnv;
  const cfg = getSupabaseConfig();
  return `${cfg.url.replace(/\/+$/, '')}/functions/v1/parse-text-transaction`;
}

/** Tạo client Edge Function `parse-text-transaction` với Bearer JWT và timeout 30 giây. */
export function createSupabaseTextTransactionParser(
  opts: SupabaseTextParserOptions,
): TextParserEnginePort {
  const fetchFn = opts.fetchImpl ?? fetch;
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TEXT_PARSE_TIMEOUT_MS;

  return {
    async parseText(req: TextParseRequestPort): Promise<Result<RawTextParsePayload>> {
      const accessToken = await opts.getAccessToken().catch(() => null);
      if (!accessToken) {
        return fail('TEXT_UNAUTHORIZED');
      }

      const cfg = getSupabaseConfig();
      const endpointUrl = resolveEndpointUrl(opts.endpointUrl);
      const anonKey = opts.anonKey?.trim() || cfg.anonKey;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const res = await fetchFn(endpointUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: anonKey,
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            maskedText: req.maskedText,
            clarificationTurns: req.clarificationTurns,
            wallets: req.wallets,
            categories: req.categories,
            today: req.today,
          }),
          signal: controller.signal,
        });

        opts.onNetworkStatus?.(true);

        if (res.status === 401) return fail('TEXT_UNAUTHORIZED');
        if (res.status === 429) return fail('TEXT_DAILY_QUOTA_EXCEEDED');
        if (res.status === 503) return fail('TEXT_SERVICE_UNAVAILABLE');
        if (!res.ok) return fail('TEXT_NETWORK_ERROR');

        const json = (await res.json().catch(() => null)) as { raw?: unknown } | RawTextParsePayload | null;
        if (!json || typeof json !== 'object') return fail('TEXT_INVALID_RESPONSE');

        const raw = 'raw' in json && json.raw && typeof json.raw === 'object' ? json.raw : json;
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
          return fail('TEXT_INVALID_RESPONSE');
        }
        return { ok: true, value: raw as RawTextParsePayload };
      } catch (e) {
        const aborted = e instanceof Error && e.name === 'AbortError';
        if (aborted) return fail('TEXT_TIMEOUT');
        opts.onNetworkStatus?.(false);
        return fail('TEXT_NETWORK_ERROR');
      } finally {
        clearTimeout(timer);
      }
    },
  };
}

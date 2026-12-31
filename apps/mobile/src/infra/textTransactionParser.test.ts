import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { IsoDate } from '@/core/types';
import { createSupabaseTextTransactionParser } from './textTransactionParser';

const REQ = {
  maskedText: 'cà phê 30k',
  clarificationTurns: [],
  wallets: [{ id: 'w1', name: 'Tiền mặt', type: 'cash' as const }],
  categories: [{ id: 'cat_food', code: 'food_drink', name: 'Ăn uống', kind: 'expense' as const }],
  today: '2026-12-30' as IsoDate,
};

test('F08-INFRA-01: gửi Bearer JWT và trả về raw JSON khi HTTP 200', async () => {
  let seenAuth = '';
  const parser = createSupabaseTextTransactionParser({
    endpointUrl: 'https://example.supabase.co/functions/v1/parse-text-transaction',
    anonKey: 'anon-key',
    getAccessToken: async () => 'jwt-token-123',
    fetchImpl: async (_url, init) => {
      seenAuth = String((init?.headers as Record<string, string>)?.Authorization ?? '');
      return new Response(
        JSON.stringify({
          raw: {
            status: 'extracted',
            assistantMessage: 'ok',
            items: [{ kind: 'expense', amountVnd: 30_000, note: 'Cà phê' }],
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    },
  });

  const res = await parser.parseText(REQ);
  assert.equal(seenAuth, 'Bearer jwt-token-123');
  assert.equal(res.ok, true);
  if (res.ok) assert.equal(res.value.status, 'extracted');
});

test('F08-INFRA-02: không có JWT thì trả TEXT_UNAUTHORIZED mà không gọi fetch', async () => {
  let called = false;
  const parser = createSupabaseTextTransactionParser({
    getAccessToken: async () => null,
    fetchImpl: async () => {
      called = true;
      return new Response('{}', { status: 200 });
    },
  });
  const res = await parser.parseText(REQ);
  assert.equal(called, false);
  assert.equal(res.ok, false);
  if (!res.ok) assert.equal(res.error.code, 'TEXT_UNAUTHORIZED');
});

test('F08-INFRA-03: ánh xạ đúng các mã HTTP 401, 429, 502, 503 và JSON lỗi', async () => {
  const cases: Array<[number, string, string]> = [
    [401, '{}', 'TEXT_UNAUTHORIZED'],
    [429, '{}', 'TEXT_DAILY_QUOTA_EXCEEDED'],
    [502, '{}', 'TEXT_NETWORK_ERROR'],
    [503, '{}', 'TEXT_SERVICE_UNAVAILABLE'],
    [200, 'not-json', 'TEXT_INVALID_RESPONSE'],
  ];
  for (const [status, body, expectedCode] of cases) {
    const parser = createSupabaseTextTransactionParser({
      endpointUrl: 'https://example.supabase.co/functions/v1/parse-text-transaction',
      getAccessToken: async () => 'jwt',
      fetchImpl: async () => new Response(body, { status }),
    });
    const res = await parser.parseText(REQ);
    assert.equal(res.ok, false, `status ${status}`);
    if (!res.ok) assert.equal(res.error.code, expectedCode, `status ${status}`);
  }
});

test('F08-INFRA-04: AbortError ánh xạ sang TEXT_TIMEOUT; lỗi mạng ánh xạ sang TEXT_NETWORK_ERROR và báo offline', async () => {
  const statuses: boolean[] = [];
  const timeoutParser = createSupabaseTextTransactionParser({
    endpointUrl: 'https://example.supabase.co/functions/v1/parse-text-transaction',
    getAccessToken: async () => 'jwt',
    timeoutMs: 20,
    fetchImpl: async (_url, init) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          const err = new Error('aborted');
          err.name = 'AbortError';
          reject(err);
        });
      }),
  });
  const tRes = await timeoutParser.parseText(REQ);
  assert.equal(tRes.ok, false);
  if (!tRes.ok) assert.equal(tRes.error.code, 'TEXT_TIMEOUT');

  const netParser = createSupabaseTextTransactionParser({
    endpointUrl: 'https://example.supabase.co/functions/v1/parse-text-transaction',
    getAccessToken: async () => 'jwt',
    onNetworkStatus: (online) => statuses.push(online),
    fetchImpl: async () => {
      throw new TypeError('Network request failed');
    },
  });
  const nRes = await netParser.parseText(REQ);
  assert.equal(nRes.ok, false);
  if (!nRes.ok) assert.equal(nRes.error.code, 'TEXT_NETWORK_ERROR');
  assert.deepEqual(statuses, [false]);
});

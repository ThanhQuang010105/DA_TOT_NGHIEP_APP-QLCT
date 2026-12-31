import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { IsoDate } from '@/core/types';
import {
  buildGeminiReceiptPayload,
  createGeminiReceiptOcrEngine,
  extractGeminiJson,
} from './receiptOcr';

const SAMPLE_REQ = {
  image: {
    uri: 'file:///receipt.jpg',
    base64: 'ZmFrZQ==',
    mimeType: 'image/jpeg' as const,
    width: 1000,
    height: 1400,
  },
  categories: [
    { id: 'cat_food', code: 'food', name: 'Ăn uống', kind: 'expense' as const },
    { id: 'cat_salary', code: 'salary', name: 'Lương', kind: 'income' as const },
  ],
  today: '2026-12-30' as IsoDate,
};

test('INFRA-OCR-01: buildGeminiReceiptPayload tuân thủ chuẩn Gemini 3.5 Flash-Lite (không temperature/topP/topK, prompt trước ảnh)', () => {
  const payload = buildGeminiReceiptPayload(SAMPLE_REQ) as {
    contents: Array<{ parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> }>;
    generationConfig: Record<string, unknown>;
  };
  const parts = payload.contents[0].parts;
  assert.equal(parts.length, 2);
  assert.equal(typeof parts[0].text, 'string');
  assert.equal(parts[1].inlineData?.mimeType, 'image/jpeg');
  assert.equal(parts[1].inlineData?.data, 'ZmFrZQ==');

  const cfg = payload.generationConfig;
  assert.equal('temperature' in cfg, false);
  assert.equal('topP' in cfg, false);
  assert.equal('topK' in cfg, false);
  assert.equal('candidateCount' in cfg, false);
  assert.deepEqual(cfg.thinkingConfig, { thinkingLevel: 'minimal' });
  assert.equal(cfg.responseMimeType, 'application/json');
  assert.ok(cfg.responseJsonSchema);
});

test('INFRA-OCR-02: extractGeminiJson đọc được cả JSON thuần lẫn khối ```json```', () => {
  const wrapped = {
    candidates: [
      {
        content: {
          parts: [{ text: '```json\n{"kind":"expense","amountVnd":45000,"categoryId":"cat_food"}\n```' }],
        },
      },
    ],
  };
  assert.deepEqual(extractGeminiJson(wrapped), {
    kind: 'expense',
    amountVnd: 45000,
    categoryId: 'cat_food',
  });
});

test('INFRA-OCR-03: thiếu API key trả lỗi CAPTURE_API_KEY_MISSING, HTTP 429 trả CAPTURE_RATE_LIMITED', async () => {
  const noKey = createGeminiReceiptOcrEngine({ apiKey: '', proxyUrl: '' });
  const r1 = await noKey.analyzeImage(SAMPLE_REQ);
  assert.equal(r1.ok, false);
  if (!r1.ok) assert.equal(r1.error.code, 'CAPTURE_API_KEY_MISSING');

  const limited = createGeminiReceiptOcrEngine({
    apiKey: 'test-key',
    proxyUrl: '',
    fetchImpl: async () => new Response('', { status: 429 }),
  });
  const r2 = await limited.analyzeImage(SAMPLE_REQ);
  assert.equal(r2.ok, false);
  if (!r2.ok) assert.equal(r2.error.code, 'CAPTURE_RATE_LIMITED');
});

test('INFRA-OCR-04: phản hồi Gemini hợp lệ được trả đúng định dạng', async () => {
  let calledUrl = '';
  let sentKey = '';
  const engine = createGeminiReceiptOcrEngine({
    apiKey: 'demo-key',
    model: 'gemini-3.5-flash-lite',
    proxyUrl: '',
    fetchImpl: async (url, init) => {
      calledUrl = String(url);
      sentKey = ((init?.headers as Record<string, string>) ?? {})['x-goog-api-key'] ?? '';
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      source: 'receipt_image',
                      kind: 'expense',
                      amountVnd: 55000,
                      occurredOn: '2026-12-30',
                      merchantName: 'Cà phê Highland',
                      categoryId: 'cat_food',
                      bankRefCode: null,
                      confidence: 0.96,
                      fieldConfidence: { amount: 0.98, occurredOn: 0.95, merchantName: 0.94, categoryId: 0.92 },
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    },
  });

  const r = await engine.analyzeImage(SAMPLE_REQ);
  assert.equal(calledUrl.includes('gemini-3.5-flash-lite:generateContent'), true);
  assert.equal(sentKey, 'demo-key');
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.value.engine, 'gemini');
    assert.equal(r.value.usedOfflineFallback, false);
    assert.equal(r.value.raw.amountVnd, 55000);
    assert.equal(r.value.raw.merchantName, 'Cà phê Highland');
  }
});

test('INFRA-OCR-05: chế độ Edge Function proxy tự đính kèm Bearer JWT và apikey Supabase, không gửi Gemini key', async () => {
  let receivedHeaders: Record<string, string> = {};
  const engine = createGeminiReceiptOcrEngine({
    proxyUrl: 'https://xotvsoaarzmwenmkrnje.supabase.co/functions/v1/parse-receipt',
    anonKey: 'anon-key-123',
    getAccessToken: async () => 'jwt-token-xyz',
    fetchImpl: async (_url, init) => {
      receivedHeaders = (init?.headers as Record<string, string>) ?? {};
      return new Response(
        JSON.stringify({ raw: { source: 'receipt_image', kind: 'expense', amountVnd: 77000 } }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    },
  });

  const r = await engine.analyzeImage(SAMPLE_REQ);
  assert.equal(r.ok, true);
  assert.equal(receivedHeaders.Authorization, 'Bearer jwt-token-xyz');
  assert.equal(receivedHeaders.apikey, 'anon-key-123');
  assert.equal('x-goog-api-key' in receivedHeaders, false);
  if (r.ok) assert.equal(r.value.raw.amountVnd, 77000);
});

test('INFRA-OCR-06: tầng deep dùng thinkingLevel="low", gọi deepModel và không gửi tham số cấm', async () => {
  const payload = buildGeminiReceiptPayload({ ...SAMPLE_REQ, tier: 'deep' }) as {
    contents: Array<{ parts: Array<{ text?: string }> }>;
    generationConfig: Record<string, unknown>;
  };
  assert.deepEqual(payload.generationConfig.thinkingConfig, { thinkingLevel: 'low' });
  assert.equal('temperature' in payload.generationConfig, false);
  assert.equal('topP' in payload.generationConfig, false);
  assert.equal('topK' in payload.generationConfig, false);
  assert.match(payload.contents[0].parts[0].text ?? '', /quét kỹ/i);

  let calledUrl = '';
  const engine = createGeminiReceiptOcrEngine({
    apiKey: 'demo-key',
    model: 'gemini-3.5-flash-lite',
    deepModel: 'gemini-3.6-flash',
    proxyUrl: '',
    fetchImpl: async (url) => {
      calledUrl = String(url);
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: JSON.stringify({ source: 'receipt_image', kind: 'expense', amountVnd: 2952000 }) }],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    },
  });

  const r = await engine.analyzeImage({ ...SAMPLE_REQ, tier: 'deep' });
  assert.equal(r.ok, true);
  assert.equal(calledUrl.includes('gemini-3.6-flash:generateContent'), true);
  if (r.ok) {
    assert.equal(r.value.tier, 'deep');
    assert.equal(r.value.raw.amountVnd, 2952000);
  }
});

test('INFRA-OCR-07: khi deepModel gặp HTTP 503 tự động dự phòng sang fastModel ở thinkingLevel="low"', async () => {
  const calledUrls: string[] = [];
  const calledThinking: string[] = [];
  const engine = createGeminiReceiptOcrEngine({
    apiKey: 'demo-key',
    model: 'gemini-3.5-flash-lite',
    deepModel: 'gemini-3.6-flash',
    proxyUrl: '',
    fetchImpl: async (url, init) => {
      calledUrls.push(String(url));
      const body = JSON.parse(String(init?.body ?? '{}')) as {
        generationConfig?: { thinkingConfig?: { thinkingLevel?: string } };
      };
      calledThinking.push(body.generationConfig?.thinkingConfig?.thinkingLevel ?? '');
      if (calledUrls.length === 1) {
        return new Response('{"error":{"code":503}}', { status: 503 });
      }
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: JSON.stringify({ source: 'receipt_image', kind: 'expense', amountVnd: 444000 }) }],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    },
  });

  const r = await engine.analyzeImage({ ...SAMPLE_REQ, tier: 'deep' });
  assert.equal(r.ok, true);
  assert.equal(calledUrls.length, 2);
  assert.equal(calledUrls[0].includes('gemini-3.6-flash:generateContent'), true);
  assert.equal(calledUrls[1].includes('gemini-3.5-flash-lite:generateContent'), true);
  assert.deepEqual(calledThinking, ['low', 'low']);
  if (r.ok) {
    assert.equal(r.value.tier, 'deep');
    assert.equal(r.value.raw.amountVnd, 444000);
  }
});

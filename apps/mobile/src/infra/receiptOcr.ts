/**
 * Hạ tầng OCR hóa đơn & ảnh chụp màn hình ngân hàng bằng kiến trúc leo thang 2 tầng Gemini API:
 * - Tầng 1 (`fast`, mặc định): `gemini-3.5-flash-lite` + `thinkingLevel = "minimal"` (nhanh, chi phí thấp).
 * - Tầng 2 (`deep`, quét kỹ cho hóa đơn khó/lệch tổng): `gemini-3.6-flash` + `thinkingLevel = "low"`,
 *   tự động dự phòng về `gemini-3.5-flash-lite` (`thinkingLevel = "low"`) nếu gặp HTTP 503/429/404.
 *
 * Tuân thủ luật R2: `infra` không import `modules`; dùng kiểu cấu trúc khớp cổng `ReceiptOcrEngine`.
 * Không truyền các tham số cũ (`temperature`, `topP`, `topK`, `candidateCount`) để tránh HTTP 400.
 */
import { t, type ViKey } from '@/core/i18n/vi';
import type { CategoryKind, IsoDate, Result } from '@/core/types';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
/** Model mặc định cho Tầng 2 (quét kỹ hóa đơn viết tay mờ, nhăn hoặc bị lệch tổng dòng). */
export const DEFAULT_GEMINI_DEEP_MODEL = 'gemini-3.6-flash';
/** Ngưỡng chờ ngắn (4s) khi đã có nhánh dự phòng ML Kit ngoại tuyến trên APK để chuyển nhanh không treo UI. */
export const DEFAULT_GEMINI_HYBRID_TIMEOUT_MS = 4_000;
/** Ngưỡng chờ chuẩn (10s) khi chạy chỉ trực tuyến (ví dụ Expo Go không có native ML Kit). */
export const DEFAULT_GEMINI_TIMEOUT_MS = 10_000;
/** Ngưỡng chờ rộng hơn (30s) cho Tầng 2 khi người dùng chủ động yêu cầu quét kỹ hóa đơn khó. */
export const DEFAULT_GEMINI_DEEP_TIMEOUT_MS = 30_000;

export type GeminiOcrTier = 'fast' | 'deep';

interface CategoryOption {
  id: string;
  code: string | null;
  name: string;
  kind: CategoryKind;
}

interface PreparedImage {
  uri: string;
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  width: number;
  height: number;
}

interface RawExtractionItem {
  name?: string | null;
  quantity?: number | string | null;
  unit?: string | null;
  lineTotalVnd?: number | string | null;
}

interface RawExtraction {
  source?: 'receipt_image' | 'screenshot_image';
  kind?: string | null;
  amountVnd?: number | string | null;
  occurredOn?: string | null;
  merchantName?: string | null;
  categoryId?: string | null;
  bankRefCode?: string | null;
  rawText?: string | null;
  items?: RawExtractionItem[] | null;
  discountVnd?: number | string | null;
  taxOrFeeVnd?: number | string | null;
  confidence?: number | null;
  fieldConfidence?: {
    amount?: number | null;
    occurredOn?: number | null;
    merchantName?: number | null;
    categoryId?: number | null;
  } | null;
}

interface AnalyzeRequest {
  image: PreparedImage;
  categories: CategoryOption[];
  today: IsoDate;
  tier?: GeminiOcrTier;
}

interface ReceiptOcrEnginePort {
  analyzeImage(req: AnalyzeRequest): Promise<
    Result<{
      raw: RawExtraction;
      engine: 'gemini' | 'mlkit_regex' | 'notification_regex';
      usedOfflineFallback: boolean;
      tier?: GeminiOcrTier;
    }>
  >;
}

export interface GeminiReceiptOcrOptions {
  apiKey?: string;
  model?: string;
  deepModel?: string;
  proxyUrl?: string;
  anonKey?: string;
  getAccessToken?: () => Promise<string | null>;
  timeoutMs?: number;
  deepTimeoutMs?: number;
  fetchImpl?: typeof fetch;
}

const fail = (code: string): Result<never> => ({
  ok: false,
  error: { code, message: t(`error.${code}` as ViKey) },
});

/** Đọc cấu hình Gemini OCR từ biến môi trường Expo. */
export function getGeminiOcrConfig(): {
  apiKey: string;
  model: string;
  deepModel: string;
  proxyUrl: string;
  anonKey: string;
} {
  const env = typeof process !== 'undefined' ? process.env : undefined;
  return {
    apiKey: env?.EXPO_PUBLIC_GEMINI_API_KEY?.trim() ?? '',
    model: env?.EXPO_PUBLIC_GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
    deepModel: env?.EXPO_PUBLIC_GEMINI_DEEP_MODEL?.trim() || DEFAULT_GEMINI_DEEP_MODEL,
    proxyUrl: env?.EXPO_PUBLIC_RECEIPT_OCR_URL?.trim() ?? '',
    anonKey: env?.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '',
  };
}

/**
 * Xây dựng payload gọi `generateContent` cho Gemini:
 * - Đặt prompt văn bản TRƯỚC ảnh trong `contents[0].parts`.
 * - Dùng `responseMimeType: 'application/json'` + `responseJsonSchema` khóa cứng đầu ra.
 * - Tầng `fast` dùng `thinkingLevel: 'minimal'`; tầng `deep` dùng `thinkingLevel: 'low'` kèm hướng dẫn tự soát tổng.
 * - KHÔNG truyền `temperature`, `topP`, `topK`, `candidateCount`.
 */
export function buildGeminiReceiptPayload(req: AnalyzeRequest): Record<string, unknown> {
  const tier: GeminiOcrTier = req.tier === 'deep' ? 'deep' : 'fast';
  const catLines = req.categories.map((c) => `- ${c.id} (${c.kind === 'expense' ? 'chi' : 'thu'}): ${c.name}`).join('\n');
  const categoryIds = req.categories.map((c) => c.id);

  const promptLines = [
    'Bạn là bộ trích xuất dữ liệu giao dịch tài chính cá nhân tại Việt Nam từ ảnh hóa đơn giấy hoặc ảnh chụp màn hình ngân hàng/ví điện tử.',
    `Hôm nay là ${req.today} (múi giờ UTC+7).`,
    'Hãy đọc chính xác chữ tiếng Việt có dấu và trả về đúng 1 đối tượng JSON theo schema.',
    'Quy tắc bắt buộc:',
    '1. amountVnd: số tiền TỔNG THANH TOÁN cuối cùng bằng số nguyên VND (không lấy số tài khoản, không lấy mã hóa đơn, không lấy tiền khách đưa/tiền thừa). Không chắc thì trả null.',
    '2. kind: "income" nếu là nhận tiền/cộng tiền (+), còn lại là "expense".',
    '3. occurredOn: ngày giao dịch dạng YYYY-MM-DD (không vượt quá hôm nay). Nếu ảnh chỉ ghi ngày/tháng không ghi năm, dùng năm của hôm nay. Không đọc được thì trả null.',
    '4. merchantName: tên cửa hàng / quán ăn / nội dung ngắn gọn tiếng Việt có dấu (không ghi số tài khoản đầy đủ để bảo vệ riêng tư).',
    '5. categoryId: chọn ĐÚNG 1 id trong danh sách danh mục đang có dưới đây, khớp loại thu/chi:',
    catLines,
    '6. source: "screenshot_image" nếu là ảnh màn hình app ngân hàng/ví điện tử, "receipt_image" nếu là ảnh chụp hóa đơn giấy.',
    '7. bankRefCode: mã tham chiếu giao dịch (FT..., GD...) nếu có, ngược lại null.',
    '8. items: danh sách từng món hàng/dịch vụ trên hóa đơn (name: tên món tiếng Việt có dấu đúng theo chữ trên ảnh, không tự đổi sang món khác; quantity: số lượng dương giữ số thập phân như 2.1 hoặc 2.6; unit: chỉ ghi đơn vị nếu hóa đơn có ghi rõ như "Kg", "Đĩa", "Lon", ngược lại để null; lineTotalVnd: thành tiền của dòng bằng số nguyên VND — đối chiếu để tổng các dòng khớp với tổng hóa đơn, và với hóa đơn GTGT có cả cột trước thuế và sau thuế thì lấy cột Thành tiền trước thuế). Nếu là ảnh chuyển khoản không có danh sách món thì trả mảng rỗng [].',
    '9. discountVnd: tổng tiền giảm giá / chiết khấu / khuyến mãi / voucher trên hóa đơn bằng số nguyên dương VND (ví dụ giảm 10% = 50.000đ thì trả 50000; không có trả null).',
    '10. taxOrFeeVnd: tổng VAT / thuế / phí dịch vụ / phụ thu / phí giao hàng cộng thêm bằng số nguyên dương VND (không có trả null).',
    '11. confidence & fieldConfidence: số thực từ 0.0 đến 1.0 thể hiện độ tự tin cho từng trường.',
  ];
  if (tier === 'deep') {
    promptLines.push(
      '12. Chế độ quét kỹ: đọc thật cẩn thận chữ viết tay mờ, hóa đơn nhăn/nghiêng hoặc có dấu nền; soát lại từng chữ số hàng nghìn/trăm nghìn để tổng các dòng sau giảm giá/thuế khớp chính xác nhất với amountVnd.',
    );
  }
  const prompt = promptLines.join('\n');

  const categoryIdSchema: Record<string, unknown> =
    categoryIds.length > 0 ? { type: ['string', 'null'], enum: [...categoryIds, null] } : { type: ['string', 'null'] };

  return {
    contents: [
      {
        role: 'user',
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: req.image.mimeType,
              data: req.image.base64,
            },
          },
        ],
      },
    ],
    generationConfig: {
      thinkingConfig: { thinkingLevel: tier === 'deep' ? 'low' : 'minimal' },
      responseMimeType: 'application/json',
      responseJsonSchema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          source: { type: 'string', enum: ['receipt_image', 'screenshot_image'] },
          kind: { type: 'string', enum: ['expense', 'income'] },
          amountVnd: { type: ['integer', 'null'] },
          occurredOn: { type: ['string', 'null'] },
          merchantName: { type: ['string', 'null'] },
          categoryId: categoryIdSchema,
          bankRefCode: { type: ['string', 'null'] },
          rawText: { type: ['string', 'null'] },
          items: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                name: { type: 'string' },
                quantity: { type: 'number' },
                unit: { type: ['string', 'null'] },
                lineTotalVnd: { type: ['integer', 'null'] },
              },
              required: ['name', 'quantity', 'unit', 'lineTotalVnd'],
            },
          },
          discountVnd: { type: ['integer', 'null'] },
          taxOrFeeVnd: { type: ['integer', 'null'] },
          confidence: { type: 'number' },
          fieldConfidence: {
            type: 'object',
            additionalProperties: false,
            properties: {
              amount: { type: 'number' },
              occurredOn: { type: 'number' },
              merchantName: { type: 'number' },
              categoryId: { type: 'number' },
            },
            required: ['amount', 'occurredOn', 'merchantName', 'categoryId'],
          },
        },
        required: [
          'source',
          'kind',
          'amountVnd',
          'occurredOn',
          'merchantName',
          'categoryId',
          'bankRefCode',
          'items',
          'discountVnd',
          'taxOrFeeVnd',
          'confidence',
          'fieldConfidence',
        ],
      },
    },
  };
}

/** Rút JSON thuần từ phản hồi REST của Gemini (kể cả khi model có bọc ```json ... ```). */
export function extractGeminiJson(responseBody: unknown): RawExtraction | null {
  const candidates = (responseBody as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> })?.candidates;
  const parts = candidates?.[0]?.content?.parts ?? [];
  const text = parts
    .map((p) => p.text ?? '')
    .join('')
    .trim();
  if (!text) return null;

  const unwrapped = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    const parsed = JSON.parse(unwrapped) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed as RawExtraction;
  } catch {
    return null;
  }
}

const RETRYABLE_DEEP_STATUSES = new Set([404, 429, 500, 502, 503, 504]);

/** Tạo bộ máy OCR trực tuyến gọi Gemini API 2 tầng (hoặc Supabase Edge Function proxy nếu có `proxyUrl`). */
export function createGeminiReceiptOcrEngine(opts: GeminiReceiptOcrOptions = {}): ReceiptOcrEnginePort {
  const fetchFn = opts.fetchImpl ?? fetch;
  const fastTimeoutMs = opts.timeoutMs ?? DEFAULT_GEMINI_TIMEOUT_MS;
  const deepTimeoutMs = opts.deepTimeoutMs ?? DEFAULT_GEMINI_DEEP_TIMEOUT_MS;

  async function callDirectGemini(params: {
    req: AnalyzeRequest;
    model: string;
    apiKey: string;
    timeoutMs: number;
  }): Promise<{ ok: true; raw: RawExtraction } | { ok: false; code: string; retryable: boolean }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), params.timeoutMs);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(params.model)}:generateContent`;
      const res = await fetchFn(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': params.apiKey,
        },
        body: JSON.stringify(buildGeminiReceiptPayload(params.req)),
        signal: controller.signal,
      });
      if (res.status === 429) return { ok: false, code: 'CAPTURE_RATE_LIMITED', retryable: true };
      if (!res.ok) {
        return {
          ok: false,
          code: 'CAPTURE_NETWORK_ERROR',
          retryable: RETRYABLE_DEEP_STATUSES.has(res.status),
        };
      }
      const json = (await res.json()) as unknown;
      const raw = extractGeminiJson(json);
      if (!raw || typeof raw !== 'object') {
        return { ok: false, code: 'CAPTURE_INVALID_RESPONSE', retryable: false };
      }
      return { ok: true, raw };
    } catch (e) {
      const aborted = e instanceof Error && e.name === 'AbortError';
      return { ok: false, code: aborted ? 'CAPTURE_TIMEOUT' : 'CAPTURE_NETWORK_ERROR', retryable: aborted };
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    async analyzeImage(req) {
      const cfg = getGeminiOcrConfig();
      const apiKey = opts.apiKey ?? cfg.apiKey;
      const fastModel = opts.model ?? cfg.model;
      const deepModel = opts.deepModel ?? cfg.deepModel;
      const proxyUrl = opts.proxyUrl ?? cfg.proxyUrl;
      const anonKey = opts.anonKey ?? cfg.anonKey;
      const tier: GeminiOcrTier = req.tier === 'deep' ? 'deep' : 'fast';
      const timeoutMs = tier === 'deep' ? deepTimeoutMs : fastTimeoutMs;

      if (!proxyUrl && !apiKey) return fail('CAPTURE_API_KEY_MISSING');

      if (proxyUrl) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
          const headers: Record<string, string> = { 'Content-Type': 'application/json' };
          if (anonKey) headers.apikey = anonKey;
          const accessToken = opts.getAccessToken ? await opts.getAccessToken().catch(() => null) : null;
          if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

          const res = await fetchFn(proxyUrl, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              imageBase64: req.image.base64,
              mimeType: req.image.mimeType,
              categories: req.categories,
              today: req.today,
              tier,
            }),
            signal: controller.signal,
          });
          if (res.status === 429) return fail('CAPTURE_RATE_LIMITED');
          if (!res.ok) return fail('CAPTURE_NETWORK_ERROR');

          const json = (await res.json()) as unknown;
          const raw = (json as { raw?: RawExtraction })?.raw ?? (json as RawExtraction);
          if (!raw || typeof raw !== 'object') return fail('CAPTURE_INVALID_RESPONSE');

          return { ok: true, value: { raw, engine: 'gemini', usedOfflineFallback: false, tier } };
        } catch (e) {
          const aborted = e instanceof Error && e.name === 'AbortError';
          return fail(aborted ? 'CAPTURE_TIMEOUT' : 'CAPTURE_NETWORK_ERROR');
        } finally {
          clearTimeout(timer);
        }
      }

      // Gọi trực tiếp Google AI Studio: tầng `fast` dùng fastModel (minimal), tầng `deep` dùng deepModel (low)
      // và tự dự phòng sang fastModel ở chế độ `thinkingLevel: 'low'` nếu deepModel đang quá tải (HTTP 503/429/404/timeout).
      const targetModel = tier === 'deep' ? deepModel : fastModel;
      const first = await callDirectGemini({ req: { ...req, tier }, model: targetModel, apiKey, timeoutMs });
      if (first.ok) {
        return { ok: true, value: { raw: first.raw, engine: 'gemini', usedOfflineFallback: false, tier } };
      }

      if (tier === 'deep' && first.retryable && deepModel !== fastModel) {
        const fallbackDeep = await callDirectGemini({
          req: { ...req, tier: 'deep' },
          model: fastModel,
          apiKey,
          timeoutMs: Math.min(deepTimeoutMs, 15_000),
        });
        if (fallbackDeep.ok) {
          return { ok: true, value: { raw: fallbackDeep.raw, engine: 'gemini', usedOfflineFallback: false, tier: 'deep' } };
        }
        return fail(fallbackDeep.code);
      }

      return fail(first.code);
    },
  };
}

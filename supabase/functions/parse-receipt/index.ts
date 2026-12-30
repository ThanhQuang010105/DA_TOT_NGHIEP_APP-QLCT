// Supabase Edge Function: `parse-receipt`
// Proxy an toàn gọi Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`) từ phía server để không nhúng
// `GEMINI_API_KEY` vào file APK mobile. Bắt buộc xác thực JWT Supabase của người dùng đã đăng nhập.
//
// Deploy:
//   supabase secrets set GEMINI_API_KEY=AIza...
//   supabase functions deploy parse-receipt --project-ref xotvsoaarzmwenmkrnje

import { createClient } from 'jsr:@supabase/supabase-js@2';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_DEEP_MODEL = 'gemini-3.6-flash';
const RETRYABLE_DEEP_STATUSES = new Set([404, 429, 500, 502, 503, 504]);
const MAX_BASE64_BYTES = 7_500_000; // ~5.5 MB ảnh sau mã hóa base64
const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface CategoryOption {
  id: string;
  code: string | null;
  name: string;
  kind: 'expense' | 'income';
}

interface ParseReceiptBody {
  imageBase64?: string;
  mimeType?: string;
  categories?: CategoryOption[];
  today?: string;
  tier?: 'fast' | 'deep';
}

function jsonResponse(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function buildGeminiPayload(input: {
  imageBase64: string;
  mimeType: string;
  categories: CategoryOption[];
  today: string;
  tier: 'fast' | 'deep';
}): Record<string, unknown> {
  const catLines = input.categories
    .map((c) => `- ${c.id} (${c.kind === 'expense' ? 'chi' : 'thu'}): ${c.name}`)
    .join('\n');
  const categoryIds = input.categories.map((c) => c.id);

  const promptLines = [
    'Bạn là bộ trích xuất dữ liệu giao dịch tài chính cá nhân tại Việt Nam từ ảnh hóa đơn giấy hoặc ảnh chụp màn hình ngân hàng/ví điện tử.',
    `Hôm nay là ${input.today} (múi giờ UTC+7).`,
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
  if (input.tier === 'deep') {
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
              mimeType: input.mimeType,
              data: input.imageBase64,
            },
          },
        ],
      },
    ],
    generationConfig: {
      thinkingConfig: { thinkingLevel: input.tier === 'deep' ? 'low' : 'minimal' },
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

function extractGeminiJson(responseBody: unknown): Record<string, unknown> | null {
  const candidates = (responseBody as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> })?.candidates;
  const parts = candidates?.[0]?.content?.parts ?? [];
  const text = parts.map((p) => p.text ?? '').join('').trim();
  if (!text) return null;
  const unwrapped = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    const parsed = JSON.parse(unwrapped) as unknown;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS });
  if (req.method !== 'POST') return jsonResponse(405, { error: 'METHOD_NOT_ALLOWED' });

  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return jsonResponse(401, { error: 'UNAUTHORIZED' });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const geminiApiKey = Deno.env.get('GEMINI_API_KEY')?.trim() ?? '';
  const geminiModel = Deno.env.get('GEMINI_MODEL')?.trim() || DEFAULT_MODEL;
  const geminiDeepModel = Deno.env.get('GEMINI_DEEP_MODEL')?.trim() || DEFAULT_DEEP_MODEL;

  if (!geminiApiKey) {
    return jsonResponse(503, { error: 'CAPTURE_API_KEY_MISSING' });
  }

  // Xác thực người dùng hợp lệ qua Supabase Auth trước khi tiêu tốn quota Gemini
  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userErr } = await supabase.auth.getUser();
  if (userErr || !userData?.user) {
    return jsonResponse(401, { error: 'INVALID_JWT' });
  }

  let body: ParseReceiptBody;
  try {
    body = (await req.json()) as ParseReceiptBody;
  } catch {
    return jsonResponse(400, { error: 'INVALID_JSON' });
  }

  const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim() : 'image/jpeg';
  const today = typeof body.today === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.today)
    ? body.today
    : new Date().toISOString().slice(0, 10);
  const categories = Array.isArray(body.categories) ? body.categories.slice(0, 100) : [];
  const tier: 'fast' | 'deep' = body.tier === 'deep' ? 'deep' : 'fast';

  if (!imageBase64 || imageBase64.length > MAX_BASE64_BYTES) {
    return jsonResponse(400, { error: 'INVALID_IMAGE_SIZE' });
  }
  if (!ALLOWED_MIMES.has(mimeType)) {
    return jsonResponse(400, { error: 'UNSUPPORTED_MIME_TYPE' });
  }

  const callUpstream = async (model: string): Promise<Response> => {
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    return fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': geminiApiKey,
      },
      body: JSON.stringify(buildGeminiPayload({ imageBase64, mimeType, categories, today, tier })),
    });
  };

  let chosenModel = tier === 'deep' ? geminiDeepModel : geminiModel;
  let upstream = await callUpstream(chosenModel);

  // Tự động dự phòng sang geminiModel (với thinkingLevel = 'low') nếu model Tầng 2 tạm quá tải (503/429/404)
  if (tier === 'deep' && !upstream.ok && RETRYABLE_DEEP_STATUSES.has(upstream.status) && geminiDeepModel !== geminiModel) {
    chosenModel = geminiModel;
    upstream = await callUpstream(chosenModel);
  }

  if (upstream.status === 429) {
    return jsonResponse(429, { error: 'CAPTURE_RATE_LIMITED' });
  }
  if (!upstream.ok) {
    return jsonResponse(502, { error: 'CAPTURE_NETWORK_ERROR', status: upstream.status });
  }

  const upstreamJson = await upstream.json();
  const raw = extractGeminiJson(upstreamJson);
  if (!raw) {
    return jsonResponse(502, { error: 'CAPTURE_INVALID_RESPONSE' });
  }

  return jsonResponse(200, { raw, model: chosenModel, tier });
});

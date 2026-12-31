import { t, type ViKey } from '@/core/i18n/vi';
import type { Result } from '@/core/types';
import type {
  CaptureOcrTier,
  CaptureService,
  CaptureServiceDeps,
  OfflineTextRecognizerPort,
  ReceiptDraft,
  ReceiptOcrEngine,
} from '../types';
import { parseReceiptRawText } from './parseReceiptRegex';
import { isBetterReceiptDraft, isReceiptImageLargeEnough, sanitizeReceiptDraft } from './sanitizeReceipt';

const FALLBACK_ELIGIBLE_CODES = new Set([
  'CAPTURE_TIMEOUT',
  'CAPTURE_NETWORK_ERROR',
  'CAPTURE_RATE_LIMITED',
  'CAPTURE_API_KEY_MISSING',
  'CAPTURE_INVALID_RESPONSE',
]);

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (code: string): Result<never> => ({
  ok: false,
  error: { code, message: t(`error.${code}` as ViKey) },
});

export function createCaptureService(deps: CaptureServiceDeps): CaptureService {
  const { ocr, offlineRecognizer, clock } = deps;

  return {
    async analyzeReceiptImage({ image, categories, tier = 'fast', autoEscalate = false }): Promise<Result<ReceiptDraft>> {
      if (!isReceiptImageLargeEnough(image)) return fail('CAPTURE_IMAGE_TOO_SMALL');
      if (!image.base64 || image.base64.trim() === '') return fail('CAPTURE_IMAGE_EMPTY');

      const today = clock.today();
      const requestedTier: CaptureOcrTier = tier === 'deep' ? 'deep' : 'fast';
      const res = await ocr.analyzeImage({ image, categories, today, tier: requestedTier });
      if (res.ok) {
        const draft = sanitizeReceiptDraft({
          raw: res.value.raw,
          categories,
          today,
          imageUri: image.uri,
          engine: res.value.engine,
          usedOfflineFallback: res.value.usedOfflineFallback,
          ocrTier: res.value.tier ?? requestedTier,
        });

        // Tùy chọn tự động leo thang Tầng 2 (`autoEscalate`) khi Tầng 1 phát hiện hóa đơn khó
        if (autoEscalate && requestedTier === 'fast' && draft.needsDeepScan) {
          const deepRes = await ocr.analyzeImage({ image, categories, today, tier: 'deep' });
          if (deepRes.ok) {
            const deepDraft = sanitizeReceiptDraft({
              raw: deepRes.value.raw,
              categories,
              today,
              imageUri: image.uri,
              engine: deepRes.value.engine,
              usedOfflineFallback: deepRes.value.usedOfflineFallback,
              ocrTier: deepRes.value.tier ?? 'deep',
            });
            return ok(isBetterReceiptDraft(deepDraft, draft) ? deepDraft : draft);
          }
        }

        return ok(draft);
      }

      // Nhánh dự phòng ngoại tuyến (ML Kit v2 bundled + Regex) khi Tầng 1 mất mạng, quá hạn 4s hoặc chạm hạn mức 429.
      // Riêng khi người dùng chủ động gọi Tầng 2 (`deep`), trả lỗi để UI giữ nguyên kết quả Tầng 1 đã đọc được.
      if (requestedTier === 'fast' && offlineRecognizer?.isAvailable() && FALLBACK_ELIGIBLE_CODES.has(res.error.code)) {
        const offlineText = await offlineRecognizer.recognizeText(image.uri);
        if (offlineText.ok) {
          const raw = parseReceiptRawText({
            rawText: offlineText.value,
            categories,
            today,
          });
          const draft = sanitizeReceiptDraft({
            raw,
            categories,
            today,
            imageUri: image.uri,
            engine: 'mlkit_regex',
            usedOfflineFallback: true,
            ocrTier: 'fast',
          });
          return ok(draft);
        }
        if (offlineText.error.code === 'CAPTURE_IMAGE_EMPTY') {
          return offlineText;
        }
      }

      return res;
    },
  };
}

/** Bản không cấu hình OCR dùng cho test Node (`composition.test.ts`) khi chưa gắn hạ tầng thật. */
export const noopReceiptOcrEngine: ReceiptOcrEngine = {
  async analyzeImage() {
    return fail('CAPTURE_API_KEY_MISSING');
  },
};

/** Bản no-op cho bộ nhận diện ngoại tuyến khi chạy trên môi trường không có ML Kit native. */
export const noopOfflineTextRecognizer: OfflineTextRecognizerPort = {
  isAvailable: () => false,
  async recognizeText() {
    return fail('CAPTURE_OFFLINE_UNAVAILABLE');
  },
};

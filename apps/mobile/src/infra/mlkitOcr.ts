/**
 * Hạ tầng OCR ngoại tuyến trên thiết bị qua Expo Local Module `MlKitOcr`
 * (`apps/mobile/modules/mlkit-ocr`, bọc Google ML Kit Text Recognition v2 bundled 16.0.1).
 *
 * Tuân thủ luật R2: `infra` không import `modules`; dùng kiểu cấu trúc khớp cổng `OfflineTextRecognizerPort`.
 * Trên Expo Go hoặc Web chưa có native module: `isAvailable()` trả `false` an toàn, không crash.
 */
import { t, type ViKey } from '@/core/i18n/vi';
import type { Result } from '@/core/types';

export interface MlKitNativeBridge {
  recognizeTextAsync(imageUri: string): Promise<{ text: string; lines?: string[] }>;
}

export interface OfflineTextRecognizerPort {
  isAvailable(): boolean;
  recognizeText(imageUri: string): Promise<Result<string>>;
}

const fail = (code: string): Result<never> => ({
  ok: false,
  error: { code, message: t(`error.${code}` as ViKey) },
});

async function resolveDefaultBridge(): Promise<MlKitNativeBridge | null> {
  try {
    const expo = await import('expo');
    const mod = expo.requireOptionalNativeModule?.<MlKitNativeBridge>('MlKitOcr') ?? null;
    return mod && typeof mod.recognizeTextAsync === 'function' ? mod : null;
  } catch {
    return null;
  }
}

function resolveDefaultBridgeSync(): MlKitNativeBridge | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const expo = require('expo') as { requireOptionalNativeModule?: <T>(name: string) => T | null };
    const mod = expo.requireOptionalNativeModule?.<MlKitNativeBridge>('MlKitOcr') ?? null;
    return mod && typeof mod.recognizeTextAsync === 'function' ? mod : null;
  } catch {
    return null;
  }
}

/** Tạo cổng OCR ngoại tuyến ML Kit v2. Cho phép truyền `nativeBridge` giả lập khi viết unit test Node. */
export function createMlKitTextRecognizer(opts: { nativeBridge?: MlKitNativeBridge | null } = {}): OfflineTextRecognizerPort {
  const hasExplicitBridge = Object.prototype.hasOwnProperty.call(opts, 'nativeBridge');
  let cachedBridge: MlKitNativeBridge | null | undefined = hasExplicitBridge ? (opts.nativeBridge ?? null) : undefined;

  const getBridgeSync = (): MlKitNativeBridge | null => {
    if (cachedBridge !== undefined) return cachedBridge;
    cachedBridge = resolveDefaultBridgeSync();
    return cachedBridge;
  };

  return {
    isAvailable(): boolean {
      return getBridgeSync() !== null;
    },

    async recognizeText(imageUri: string): Promise<Result<string>> {
      const bridge = cachedBridge !== undefined ? cachedBridge : (getBridgeSync() ?? (await resolveDefaultBridge()));
      cachedBridge = bridge;
      if (!bridge) return fail('CAPTURE_OFFLINE_UNAVAILABLE');

      try {
        const res = await bridge.recognizeTextAsync(imageUri);
        const text = typeof res?.text === 'string' ? res.text.trim() : '';
        if (!text) return fail('CAPTURE_IMAGE_EMPTY');
        return { ok: true, value: text };
      } catch {
        return fail('CAPTURE_IMAGE_EMPTY');
      }
    },
  };
}

/** Bản no-op cho Node test (`composition.test.ts`). */
export function createNoopOfflineTextRecognizer(): OfflineTextRecognizerPort {
  return {
    isAvailable: () => false,
    recognizeText: async () => fail('CAPTURE_OFFLINE_UNAVAILABLE'),
  };
}

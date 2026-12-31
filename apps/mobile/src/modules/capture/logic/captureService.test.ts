import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixedClock } from '@/test-support/fakes';
import type {
  CaptureCategoryOption,
  OfflineTextRecognizerPort,
  PreparedReceiptImage,
  ReceiptOcrEngine,
} from '../types';
import { createCaptureService } from './captureService';

const CATEGORIES: CaptureCategoryOption[] = [
  { id: 'cat_food', code: 'food', name: 'Ăn uống', kind: 'expense' },
  { id: 'cat_other_expense', code: 'other_expense', name: 'Khác', kind: 'expense' },
];

const validImage = (patch: Partial<PreparedReceiptImage> = {}): PreparedReceiptImage => ({
  uri: 'file:///receipt.jpg',
  base64: 'AAAA',
  mimeType: 'image/jpeg',
  width: 900,
  height: 1200,
  ...patch,
});

const failingOcr = (code: string): ReceiptOcrEngine => ({
  async analyzeImage() {
    return { ok: false, error: { code, message: code } };
  },
});

test('CAPTURE-SVC-01: từ chối ảnh quá nhỏ trước khi gọi OCR engine', async () => {
  let called = 0;
  const ocr: ReceiptOcrEngine = {
    async analyzeImage() {
      called += 1;
      return { ok: true, value: { raw: {}, engine: 'gemini', usedOfflineFallback: false } };
    },
  };
  const svc = createCaptureService({ ocr, clock: fixedClock });
  const r = await svc.analyzeReceiptImage({ image: validImage({ width: 200 }), categories: CATEGORIES });
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.error.code, 'CAPTURE_IMAGE_TOO_SMALL');
  assert.equal(called, 0);
});

test('CAPTURE-SVC-02: gọi OCR engine với today từ Clock và trả về ReceiptDraft đã hậu kiểm', async () => {
  let receivedToday = '';
  const ocr: ReceiptOcrEngine = {
    async analyzeImage(req) {
      receivedToday = req.today;
      return {
        ok: true,
        value: {
          engine: 'gemini',
          usedOfflineFallback: false,
          raw: {
            source: 'receipt_image',
            kind: 'expense',
            amountVnd: '125.000đ',
            occurredOn: '2026-11-26',
            merchantName: 'Phở Thìn',
            categoryId: 'cat_food',
            confidence: 0.95,
          },
        },
      };
    },
  };
  const svc = createCaptureService({ ocr, clock: fixedClock });
  const r = await svc.analyzeReceiptImage({ image: validImage(), categories: CATEGORIES });
  assert.equal(receivedToday, '2026-11-26');
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.value.amount, 125_000);
    assert.equal(r.value.occurredOn, '2026-11-26');
    assert.equal(r.value.categoryId, 'cat_food');
    assert.equal(r.value.merchantName, 'Phở Thìn');
    assert.deepEqual(r.value.lowConfidenceFields, []);
    assert.equal(r.value.usedOfflineFallback, false);
  }
});

test('CAPTURE-SVC-03: khi Gemini timeout (4s) tự động chuyển nhánh dự phòng ML Kit + Regex ngoại tuyến', async () => {
  let offlineUri = '';
  const offlineRecognizer: OfflineTextRecognizerPort = {
    isAvailable: () => true,
    async recognizeText(uri) {
      offlineUri = uri;
      return {
        ok: true,
        value: [
          'HIGHLANDS COFFEE',
          'Ngay: 26/11/2026',
          '2x Phin Sua Da  58.000',
          'Tong cong: 58.000 d',
        ].join('\n'),
      };
    },
  };

  const svc = createCaptureService({
    ocr: failingOcr('CAPTURE_TIMEOUT'),
    offlineRecognizer,
    clock: fixedClock,
  });
  const r = await svc.analyzeReceiptImage({ image: validImage(), categories: CATEGORIES });
  assert.equal(offlineUri, 'file:///receipt.jpg');
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.value.engine, 'mlkit_regex');
    assert.equal(r.value.usedOfflineFallback, true);
    assert.equal(r.value.amount, 58_000);
    assert.equal(r.value.occurredOn, '2026-11-26');
    assert.equal(r.value.categoryId, 'cat_food');
    assert.equal(r.value.merchantName, 'HIGHLANDS COFFEE');
    assert.equal(r.value.items.length, 1);
  }
});

test('CAPTURE-SVC-04: khi mất mạng hoặc HTTP 429 vẫn chuyển mượt sang nhánh ML Kit ngoại tuyến', async () => {
  const offlineRecognizer: OfflineTextRecognizerPort = {
    isAvailable: () => true,
    async recognizeText() {
      return { ok: true, value: 'PHUC LONG\nNgay 25/11/2026\nTong thanh toan: 45.000 VND' };
    },
  };

  for (const code of ['CAPTURE_NETWORK_ERROR', 'CAPTURE_RATE_LIMITED', 'CAPTURE_API_KEY_MISSING']) {
    const svc = createCaptureService({ ocr: failingOcr(code), offlineRecognizer, clock: fixedClock });
    const r = await svc.analyzeReceiptImage({ image: validImage(), categories: CATEGORIES });
    assert.equal(r.ok, true, `expected fallback for ${code}`);
    if (r.ok) {
      assert.equal(r.value.usedOfflineFallback, true);
      assert.equal(r.value.amount, 45_000);
    }
  }
});

test('CAPTURE-SVC-05: trên Expo Go (ML Kit chưa có sẵn) trả về đúng lỗi gốc của nhánh trực tuyến', async () => {
  const offlineRecognizer: OfflineTextRecognizerPort = {
    isAvailable: () => false,
    async recognizeText() {
      throw new Error('must not be called');
    },
  };
  const svc = createCaptureService({
    ocr: failingOcr('CAPTURE_NETWORK_ERROR'),
    offlineRecognizer,
    clock: fixedClock,
  });
  const r = await svc.analyzeReceiptImage({ image: validImage(), categories: CATEGORIES });
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.error.code, 'CAPTURE_NETWORK_ERROR');
});

test('CAPTURE-SVC-06: khi nhánh ML Kit đọc ảnh trắng ra chuỗi rỗng trả CAPTURE_IMAGE_EMPTY', async () => {
  const offlineRecognizer: OfflineTextRecognizerPort = {
    isAvailable: () => true,
    async recognizeText() {
      return { ok: false, error: { code: 'CAPTURE_IMAGE_EMPTY', message: 'empty' } };
    },
  };
  const svc = createCaptureService({
    ocr: failingOcr('CAPTURE_NETWORK_ERROR'),
    offlineRecognizer,
    clock: fixedClock,
  });
  const r = await svc.analyzeReceiptImage({ image: validImage(), categories: CATEGORIES });
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.error.code, 'CAPTURE_IMAGE_EMPTY');
});

test('CAPTURE-SVC-07: autoEscalate tự leo thang lên tầng deep khi tầng fast lệch tổng và bỏ qua trên hóa đơn sạch', async () => {
  const calledTiers: string[] = [];
  const ocr: ReceiptOcrEngine = {
    async analyzeImage(req) {
      calledTiers.push(req.tier ?? 'fast');
      if (req.tier === 'deep') {
        return {
          ok: true,
          value: {
            engine: 'gemini',
            tier: 'deep',
            usedOfflineFallback: false,
            raw: {
              source: 'receipt_image',
              kind: 'expense',
              amountVnd: 200_000,
              occurredOn: '2026-11-26',
              merchantName: 'Quán Ông Sao',
              categoryId: 'cat_food',
              items: [{ name: 'Gà nướng', quantity: 1, lineTotalVnd: 200_000 }],
              confidence: 0.91,
            },
          },
        };
      }
      return {
        ok: true,
        value: {
          engine: 'gemini',
          tier: 'fast',
          usedOfflineFallback: false,
          raw: {
            source: 'receipt_image',
            kind: 'expense',
            amountVnd: 200_000,
            occurredOn: '2026-11-26',
            merchantName: 'Ống Sao',
            categoryId: 'cat_food',
            items: [{ name: 'Gà', quantity: 1, lineTotalVnd: 450_000 }], // lệch tổng -> kích hoạt deep
            confidence: 0.85,
          },
        },
      };
    },
  };

  const svc = createCaptureService({ ocr, clock: fixedClock });
  const r = await svc.analyzeReceiptImage({ image: validImage(), categories: CATEGORIES, autoEscalate: true });
  assert.deepEqual(calledTiers, ['fast', 'deep']);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.value.ocrTier, 'deep');
    assert.equal(r.value.merchantName, 'Quán Ông Sao');
    assert.equal(r.value.itemsMismatch, false);
    assert.equal(r.value.needsDeepScan, false);
  }
});

test('CAPTURE-SVC-08: khi chủ động gọi tầng deep mà gặp lỗi mạng thì không rơi đè bằng ML Kit ngoại tuyến', async () => {
  let offlineCalled = 0;
  const offlineRecognizer: OfflineTextRecognizerPort = {
    isAvailable: () => true,
    async recognizeText() {
      offlineCalled += 1;
      return { ok: true, value: 'HIGHLANDS\n50.000' };
    },
  };
  const svc = createCaptureService({
    ocr: failingOcr('CAPTURE_NETWORK_ERROR'),
    offlineRecognizer,
    clock: fixedClock,
  });
  const r = await svc.analyzeReceiptImage({ image: validImage(), categories: CATEGORIES, tier: 'deep' });
  assert.equal(r.ok, false);
  assert.equal(offlineCalled, 0);
  if (!r.ok) assert.equal(r.error.code, 'CAPTURE_NETWORK_ERROR');
});

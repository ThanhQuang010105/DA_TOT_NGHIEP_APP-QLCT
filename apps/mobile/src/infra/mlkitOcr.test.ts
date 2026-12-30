import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMlKitTextRecognizer, createNoopOfflineTextRecognizer } from './mlkitOcr';

test('INFRA-MLKIT-01: khi có native bridge ML Kit thì isAvailable() = true và trả chuỗi đã trim', async () => {
  let receivedUri = '';
  const rec = createMlKitTextRecognizer({
    nativeBridge: {
      async recognizeTextAsync(uri) {
        receivedUri = uri;
        return { text: '  HIGHLANDS COFFEE\nTong cong: 55.000 d  ', lines: ['HIGHLANDS COFFEE', 'Tong cong: 55.000 d'] };
      },
    },
  });

  assert.equal(rec.isAvailable(), true);
  const res = await rec.recognizeText('file:///cache/receipt.jpg');
  assert.equal(receivedUri, 'file:///cache/receipt.jpg');
  assert.equal(res.ok, true);
  if (res.ok) assert.equal(res.value, 'HIGHLANDS COFFEE\nTong cong: 55.000 d');
});

test('INFRA-MLKIT-02: khi ML Kit trả chuỗi rỗng hoặc ném ngoại lệ thì trả CAPTURE_IMAGE_EMPTY', async () => {
  const emptyRec = createMlKitTextRecognizer({
    nativeBridge: { async recognizeTextAsync() { return { text: '   ' }; } },
  });
  const r1 = await emptyRec.recognizeText('file:///blank.jpg');
  assert.equal(r1.ok, false);
  if (!r1.ok) assert.equal(r1.error.code, 'CAPTURE_IMAGE_EMPTY');

  const throwingRec = createMlKitTextRecognizer({
    nativeBridge: { async recognizeTextAsync() { throw new Error('MLKIT_PROCESS_FAILED'); } },
  });
  const r2 = await throwingRec.recognizeText('file:///bad.jpg');
  assert.equal(r2.ok, false);
  if (!r2.ok) assert.equal(r2.error.code, 'CAPTURE_IMAGE_EMPTY');
});

test('INFRA-MLKIT-03: khi không có native bridge (Expo Go / Web / Noop) trả isAvailable() = false và CAPTURE_OFFLINE_UNAVAILABLE', async () => {
  const rec = createMlKitTextRecognizer({ nativeBridge: null });
  assert.equal(rec.isAvailable(), false);
  const r = await rec.recognizeText('file:///x.jpg');
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.error.code, 'CAPTURE_OFFLINE_UNAVAILABLE');

  const noop = createNoopOfflineTextRecognizer();
  assert.equal(noop.isAvailable(), false);
  const r2 = await noop.recognizeText('file:///x.jpg');
  assert.equal(r2.ok, false);
  if (!r2.ok) assert.equal(r2.error.code, 'CAPTURE_OFFLINE_UNAVAILABLE');
});

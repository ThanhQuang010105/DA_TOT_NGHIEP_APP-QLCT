import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixedClock } from '@/test-support/fakes';
import { openMigratedMemoryDb } from '@/test-support/sqlite';
import {
  createReceiptStorageService,
  RECEIPTS_BUCKET,
  receiptStoragePath,
  type ReceiptLocalFileStore,
  type SupabaseStorageClientLike,
} from './receiptStorage';

async function seedTx(db: Awaited<ReturnType<typeof openMigratedMemoryDb>>, txId = 'tx_ocr_1') {
  await db.runAsync(
    "INSERT INTO wallets (id, name, name_key, type, initial_balance, color, sort_order, created_at, updated_at) VALUES ('w1','Ví chính','ví chính','cash',0,'#2E7D32',0,'2026-11-26T00:00:00.000Z','2026-11-26T00:00:00.000Z')",
  );
  await db.runAsync(
    `INSERT INTO transactions (id, kind, wallet_id, category_id, amount, occurred_on, source, created_at, updated_at) VALUES (?, 'expense', 'w1', 'cat_food', 55000, '2026-11-26', 'ocr', '2026-11-26T03:00:00.000Z', '2026-11-26T03:00:00.000Z')`,
    [txId],
  );
}

test('INFRA-RECEIPT-01: attachReceipt lưu bền cục bộ + upload lên bucket receipts và getReceiptImageUri ưu tiên ảnh cục bộ', async () => {
  const db = await openMigratedMemoryDb();
  await seedTx(db);
  const files = new Map<string, ArrayBuffer>();
  const uploaded: Array<{ bucket: string; path: string; bytes: number }> = [];

  const localStore: ReceiptLocalFileStore = {
    async persist(txId) {
      const uri = `file:///doc/receipts/${txId}.jpg`;
      files.set(uri, new Uint8Array([1, 2, 3, 4]).buffer);
      return uri;
    },
    async exists(uri) {
      return files.has(uri);
    },
    async readBytes(uri) {
      return files.get(uri) ?? null;
    },
  };
  const supabase: SupabaseStorageClientLike = {
    storage: {
      from(bucket) {
        return {
          async upload(path, body) {
            uploaded.push({ bucket, path, bytes: body.byteLength });
            return { data: { path }, error: null };
          },
          async createSignedUrl(path) {
            return { data: { signedUrl: `https://signed.example/${path}` }, error: null };
          },
        };
      },
    },
  };

  const svc = createReceiptStorageService({
    db,
    supabase,
    getSession: async () => ({ userId: 'u-123' }),
    clock: fixedClock,
    localStore,
  });

  const attached = await svc.attachReceipt('tx_ocr_1', 'file:///cache/tmp.jpg');
  assert.equal(attached.localUri, 'file:///doc/receipts/tx_ocr_1.jpg');
  assert.equal(attached.storagePath, receiptStoragePath('u-123', 'tx_ocr_1'));
  assert.equal(attached.uploaded, true);
  assert.deepEqual(uploaded, [{ bucket: RECEIPTS_BUCKET, path: 'u-123/tx_ocr_1.jpg', bytes: 4 }]);

  // Có ảnh cục bộ -> trả ngay localUri (offline xem tức thì)
  assert.equal(await svc.getReceiptImageUri('tx_ocr_1', 'ocr'), 'file:///doc/receipts/tx_ocr_1.jpg');

  // Mất file cục bộ (hoặc xem trên máy khác) -> lấy Signed URL từ Supabase Storage
  files.clear();
  assert.equal(await svc.getReceiptImageUri('tx_ocr_1', 'ocr'), 'https://signed.example/u-123/tx_ocr_1.jpg');
});

test('INFRA-RECEIPT-02: offline giữ ảnh cục bộ chưa upload, khi có mạng uploadPending() tự đẩy bù', async () => {
  const db = await openMigratedMemoryDb();
  await seedTx(db);
  let online = false;
  const uploadedPaths: string[] = [];

  const localStore: ReceiptLocalFileStore = {
    async persist(txId) {
      return `file:///doc/receipts/${txId}.jpg`;
    },
    async exists() {
      return true;
    },
    async readBytes() {
      return new Uint8Array([9, 8, 7]).buffer;
    },
  };
  const supabase: SupabaseStorageClientLike = {
    storage: {
      from() {
        return {
          async upload(path) {
            if (!online) return { data: null, error: { message: 'offline' } };
            uploadedPaths.push(path);
            return { data: { path }, error: null };
          },
          async createSignedUrl() {
            return { data: null, error: { message: 'not found' } };
          },
        };
      },
    },
  };

  const svc = createReceiptStorageService({
    db,
    supabase,
    getSession: async () => ({ userId: 'u-123' }),
    clock: fixedClock,
    localStore,
  });

  const first = await svc.attachReceipt('tx_ocr_1', 'file:///cache/tmp.jpg');
  assert.equal(first.uploaded, false);
  assert.equal(uploadedPaths.length, 0);

  online = true;
  assert.equal(await svc.uploadPending(), 1);
  assert.deepEqual(uploadedPaths, ['u-123/tx_ocr_1.jpg']);
  assert.equal(await svc.uploadPending(), 0); // đã upload xong, không đẩy lại
});

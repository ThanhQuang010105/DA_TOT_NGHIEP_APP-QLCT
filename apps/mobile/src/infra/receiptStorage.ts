/**
 * Lưu trữ ảnh hóa đơn đối chiếu theo mô hình Offline-First + Supabase Storage Private Bucket (`receipts`).
 * - Đường dẫn cloud chuẩn hóa theo chủ sở hữu: `{user_id}/{transaction_id}.jpg` (cô lập bằng RLS trên `storage.objects`).
 * - Lưu bền vững cục bộ vào thư mục `document/receipts/{transaction_id}.jpg` + ghi bảng SQLite `receipt_images`.
 * - Lỗi upload ảnh (ví dụ đang mất mạng) KHÔNG làm hỏng giao dịch; hàm `uploadPending()` tự đẩy bù khi có mạng lại.
 */
import type { Clock, TransactionSource } from '@/core/types';
import { systemClock } from '@/infra/clock';
import type { SqlDb } from '@/infra/sqlDb';

export const RECEIPTS_BUCKET = 'receipts';
const SIGNED_URL_TTL_SECONDS = 3600;

export interface ReceiptStorageBucketLike {
  upload(
    path: string,
    fileBody: ArrayBuffer | Uint8Array,
    options?: { contentType?: string; upsert?: boolean },
  ): Promise<{ data: { path: string } | null; error: { message: string } | null }>;
  createSignedUrl(
    path: string,
    expiresIn: number,
  ): Promise<{ data: { signedUrl: string } | null; error: { message: string } | null }>;
}

export interface SupabaseStorageClientLike {
  storage: {
    from(bucket: string): ReceiptStorageBucketLike;
  };
}

export interface ReceiptLocalFileStore {
  /** Sao chép ảnh tạm sang thư mục bền vững trên thiết bị; trả về URI bền vững. */
  persist(transactionId: string, sourceUri: string): Promise<string>;
  /** Kiểm tra file cục bộ còn tồn tại trên thiết bị không. */
  exists(localUri: string): Promise<boolean>;
  /** Đọc byte ảnh JPEG để upload lên Supabase Storage. */
  readBytes(localUri: string): Promise<ArrayBuffer | null>;
}

export interface AttachReceiptResult {
  localUri: string;
  storagePath: string | null;
  uploaded: boolean;
}

export interface ReceiptStorageService {
  attachReceipt(transactionId: string, sourceUri: string): Promise<AttachReceiptResult>;
  uploadPending(): Promise<number>;
  getReceiptImageUri(transactionId: string, source?: TransactionSource): Promise<string | null>;
}

export interface ReceiptStorageDeps {
  db: SqlDb;
  supabase: SupabaseStorageClientLike;
  getSession: () => Promise<{ userId: string } | null>;
  clock?: Clock;
  localStore?: ReceiptLocalFileStore;
}

interface ReceiptImageRow {
  transaction_id: string;
  local_uri: string | null;
  storage_path: string | null;
  uploaded_at: string | null;
  updated_at: string;
}

/** Đường dẫn đối tượng trên Supabase Storage bucket `receipts`: `{userId}/{transactionId}.jpg`. */
export function receiptStoragePath(userId: string, transactionId: string): string {
  return `${userId}/${transactionId}.jpg`;
}

/** Cài đặt kho file cục bộ trên Expo (`expo-file-system`, nạp động để Node test không chạm native). */
export function createExpoReceiptLocalStore(): ReceiptLocalFileStore {
  return {
    async persist(transactionId, sourceUri) {
      try {
        const { Directory, File, Paths } = await import('expo-file-system');
        const dir = new Directory(Paths.document, 'receipts');
        if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
        const dest = new File(dir, `${transactionId}.jpg`);
        if (dest.uri === sourceUri) return dest.uri;
        const src = new File(sourceUri);
        if (!src.exists) return sourceUri;
        if (dest.exists) dest.delete();
        src.copy(dest);
        return dest.uri;
      } catch {
        return sourceUri;
      }
    },

    async exists(localUri) {
      try {
        const { File } = await import('expo-file-system');
        return new File(localUri).exists;
      } catch {
        return false;
      }
    },

    async readBytes(localUri) {
      try {
        const { File } = await import('expo-file-system');
        const f = new File(localUri);
        if (f.exists) return await f.arrayBuffer();
      } catch {
        // Fallback cho web hoặc URI remote/blob
      }
      try {
        const res = await fetch(localUri);
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    },
  };
}

export function createReceiptStorageService(deps: ReceiptStorageDeps): ReceiptStorageService {
  const { db, supabase, getSession } = deps;
  const clock = deps.clock ?? systemClock;
  const localStore = deps.localStore ?? createExpoReceiptLocalStore();

  async function tryUpload(transactionId: string, localUri: string): Promise<{ storagePath: string | null; uploaded: boolean }> {
    try {
      const session = await getSession();
      if (!session?.userId) return { storagePath: null, uploaded: false };
      const bytes = await localStore.readBytes(localUri);
      if (!bytes || bytes.byteLength === 0) return { storagePath: null, uploaded: false };

      const path = receiptStoragePath(session.userId, transactionId);
      const { error } = await supabase.storage.from(RECEIPTS_BUCKET).upload(path, bytes, {
        contentType: 'image/jpeg',
        upsert: true,
      });
      if (error) {
        console.warn('Upload ảnh hóa đơn lên Supabase Storage lỗi:', error.message);
        return { storagePath: null, uploaded: false };
      }

      const now = clock.now();
      await db.runAsync(
        'UPDATE receipt_images SET storage_path = ?, uploaded_at = ?, updated_at = ? WHERE transaction_id = ?',
        [path, now, now, transactionId],
      );
      return { storagePath: path, uploaded: true };
    } catch (e) {
      console.warn('Upload ảnh hóa đơn lỗi, giữ cục bộ để thử lại:', e);
      return { storagePath: null, uploaded: false };
    }
  }

  return {
    async attachReceipt(transactionId, sourceUri) {
      const localUri = await localStore.persist(transactionId, sourceUri);
      const now = clock.now();
      await db.runAsync(
        'INSERT INTO receipt_images (transaction_id, local_uri, storage_path, uploaded_at, updated_at) ' +
          'VALUES (?, ?, NULL, NULL, ?) ' +
          'ON CONFLICT(transaction_id) DO UPDATE SET local_uri = excluded.local_uri, uploaded_at = NULL, updated_at = excluded.updated_at',
        [transactionId, localUri, now],
      );
      const up = await tryUpload(transactionId, localUri);
      return { localUri, storagePath: up.storagePath, uploaded: up.uploaded };
    },

    async uploadPending() {
      const session = await getSession();
      if (!session?.userId) return 0;
      const rows = await db.getAllAsync<ReceiptImageRow>(
        'SELECT * FROM receipt_images WHERE uploaded_at IS NULL AND local_uri IS NOT NULL',
      );
      let count = 0;
      for (const row of rows) {
        if (!row.local_uri) continue;
        const up = await tryUpload(row.transaction_id, row.local_uri);
        if (up.uploaded) count += 1;
      }
      return count;
    },

    async getReceiptImageUri(transactionId, source) {
      const row = await db.getFirstAsync<ReceiptImageRow>(
        'SELECT * FROM receipt_images WHERE transaction_id = ?',
        [transactionId],
      );
      if (row?.local_uri && (await localStore.exists(row.local_uri))) {
        return row.local_uri;
      }

      // Chưa có file trên máy (ví dụ xem trên thiết bị khác): xin Signed URL từ private bucket `receipts`.
      const shouldTryCloud = Boolean(row?.storage_path) || source === 'ocr';
      if (!shouldTryCloud) return null;

      try {
        const session = await getSession();
        if (!session?.userId) return null;
        const path = row?.storage_path ?? receiptStoragePath(session.userId, transactionId);
        const { data, error } = await supabase.storage
          .from(RECEIPTS_BUCKET)
          .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);
        if (error || !data?.signedUrl) return null;
        return data.signedUrl;
      } catch {
        return null;
      }
    },
  };
}

/** Bản no-op cho môi trường test Node khi không truyền storage thật. */
export function createNoopReceiptStorage(): ReceiptStorageService {
  return {
    async attachReceipt(_txId, sourceUri) {
      return { localUri: sourceUri, storagePath: null, uploaded: false };
    },
    async uploadPending() {
      return 0;
    },
    async getReceiptImageUri() {
      return null;
    },
  };
}

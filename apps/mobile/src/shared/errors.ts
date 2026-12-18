import type { AppError } from '@/core/types';

/** Lấy thông báo lỗi của một ô từ `AppError` kiểu VALIDATION_FAILED. */
export const fieldMsg = (e: AppError | null, key: string): string | undefined => e?.fields?.[key]?.message;

/** Lỗi không gắn với ô nào (hiện ở đầu biểu mẫu). */
export const topMsg = (e: AppError | null): string | undefined => (e && e.code !== 'VALIDATION_FAILED' ? e.message : undefined);

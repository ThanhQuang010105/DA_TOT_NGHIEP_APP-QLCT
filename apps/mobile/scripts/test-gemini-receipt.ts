/**
 * Script kiểm thử nhanh Gemini Receipt OCR từ máy tính trên ảnh hóa đơn thật (Ngày 1).
 * Cách chạy trong `apps/mobile/`:
 *   $env:EXPO_PUBLIC_GEMINI_API_KEY="AIza..."
 *   npx tsx scripts/test-gemini-receipt.ts <duong-dan-anh.jpg>
 */
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import type { IsoDate } from '@/core/types';
import { createClock } from '@/infra/clock';
import { createGeminiReceiptOcrEngine, getGeminiOcrConfig } from '@/infra/receiptOcr';
import { createCaptureService, type CaptureCategoryOption } from '@/modules/capture';

const DEFAULT_CATEGORIES: CaptureCategoryOption[] = [
  { id: 'cat_food', code: 'food', name: 'Ăn uống', kind: 'expense' },
  { id: 'cat_transport', code: 'transport', name: 'Di chuyển', kind: 'expense' },
  { id: 'cat_housing', code: 'housing', name: 'Nhà ở', kind: 'expense' },
  { id: 'cat_utilities', code: 'utilities', name: 'Hóa đơn & tiện ích', kind: 'expense' },
  { id: 'cat_shopping', code: 'shopping', name: 'Mua sắm', kind: 'expense' },
  { id: 'cat_entertainment', code: 'entertainment', name: 'Giải trí', kind: 'expense' },
  { id: 'cat_health', code: 'health', name: 'Sức khỏe', kind: 'expense' },
  { id: 'cat_education', code: 'education', name: 'Học tập', kind: 'expense' },
  { id: 'cat_gifts', code: 'gifts', name: 'Quà tặng & hiếu hỉ', kind: 'expense' },
  { id: 'cat_other_expense', code: 'other_expense', name: 'Khác', kind: 'expense' },
  { id: 'cat_salary', code: 'salary', name: 'Lương', kind: 'income' },
  { id: 'cat_bonus', code: 'bonus', name: 'Thưởng', kind: 'income' },
  { id: 'cat_side_income', code: 'side_income', name: 'Làm thêm', kind: 'income' },
  { id: 'cat_allowance', code: 'allowance', name: 'Gia đình hỗ trợ', kind: 'income' },
  { id: 'cat_investment', code: 'investment', name: 'Lãi & đầu tư', kind: 'income' },
  { id: 'cat_other_income', code: 'other_income', name: 'Khác', kind: 'income' },
];

async function main() {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error('Cách dùng: npx tsx scripts/test-gemini-receipt.ts <duong-dan-anh>');
    process.exit(1);
  }
  const cfg = getGeminiOcrConfig();
  if (!cfg.apiKey && !cfg.proxyUrl) {
    console.error('Thiếu EXPO_PUBLIC_GEMINI_API_KEY (hoặc EXPO_PUBLIC_RECEIPT_OCR_URL).');
    process.exit(1);
  }
  const ext = extname(filePath).toLowerCase();
  const mimeType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  const base64 = readFileSync(filePath).toString('base64');

  const clock = createClock(() => Date.now());
  const svc = createCaptureService({
    ocr: createGeminiReceiptOcrEngine(),
    clock,
  });

  const started = Date.now();
  const result = await svc.analyzeReceiptImage({
    image: { uri: filePath, base64, mimeType, width: 1000, height: 1000 },
    categories: DEFAULT_CATEGORIES,
  });
  const elapsedMs = Date.now() - started;

  console.log(`Model: ${cfg.model} | Today: ${clock.today() as IsoDate} | Time: ${elapsedMs}ms`);
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exit(1);
}

void main();

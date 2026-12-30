/**
 * Chạy đo độ chính xác OCR trên bộ ảnh kiểm thử ẩn danh (20–100 ảnh) dựa theo file ground-truth.json.
 * Cách dùng (từ thư mục `apps/mobile/`):
 *   npx tsx scripts/benchmark-receipts.ts benchmarks/receipts/ground-truth.json
 *   npx tsx scripts/benchmark-receipts.ts benchmarks/receipts/ground-truth.json --two-tier
 *   npx tsx scripts/benchmark-receipts.ts benchmarks/receipts/ground-truth.json --offline-only
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import type { IsoDate } from '../src/core/types';
import { createGeminiReceiptOcrEngine } from '../src/infra/receiptOcr';
import {
  parseReceiptRawText,
  sanitizeReceiptDraft,
  type CaptureCategoryOption,
} from '../src/modules/capture';
import {
  evaluateReceiptPredictions,
  formatBenchmarkMarkdown,
  type ReceiptGroundTruthItem,
  type ReceiptPredictionItem,
} from './benchmarkMetrics';

const BENCHMARK_CATEGORIES: CaptureCategoryOption[] = [
  { id: 'food', code: 'food', name: 'Ăn uống', kind: 'expense' },
  { id: 'groceries', code: 'groceries', name: 'Đi chợ / Siêu thị', kind: 'expense' },
  { id: 'transport', code: 'transport', name: 'Di chuyển', kind: 'expense' },
  { id: 'shopping', code: 'shopping', name: 'Mua sắm', kind: 'expense' },
  { id: 'bills', code: 'bills', name: 'Hóa đơn', kind: 'expense' },
  { id: 'housing', code: 'housing', name: 'Nhà ở', kind: 'expense' },
  { id: 'health', code: 'health', name: 'Sức khỏe', kind: 'expense' },
  { id: 'education', code: 'education', name: 'Học tập', kind: 'expense' },
  { id: 'entertainment', code: 'entertainment', name: 'Giải trí', kind: 'expense' },
  { id: 'other_expense', code: 'other_expense', name: 'Khác', kind: 'expense' },
  { id: 'salary', code: 'salary', name: 'Lương', kind: 'income' },
  { id: 'bonus', code: 'bonus', name: 'Thưởng', kind: 'income' },
  { id: 'investment', code: 'investment', name: 'Đầu tư', kind: 'income' },
  { id: 'other_income', code: 'other_income', name: 'Thu nhập khác', kind: 'income' },
];

function loadEnvLocal(): void {
  const envPath = resolve(__dirname, '..', '.env');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

function mimeFromExt(filePath: string): 'image/jpeg' | 'image/png' | 'image/webp' {
  const ext = extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

async function main(): Promise<void> {
  loadEnvLocal();
  const args = process.argv.slice(2);
  const gtArg = args.find((a) => !a.startsWith('--'));
  const offlineOnly = args.includes('--offline-only');
  const twoTier = args.includes('--two-tier');

  if (!gtArg) {
    console.error('Cách dùng: npx tsx scripts/benchmark-receipts.ts <đường-dẫn-ground-truth.json> [--offline-only]');
    process.exit(1);
  }

  const gtPath = resolve(process.cwd(), gtArg);
  const baseDir = dirname(gtPath);
  const dataset = JSON.parse(readFileSync(gtPath, 'utf8')) as {
    today?: string;
    items: ReceiptGroundTruthItem[];
  };
  const today = (dataset.today ?? new Date().toISOString().slice(0, 10)) as IsoDate;
  const truth = dataset.items;

  const engine = createGeminiReceiptOcrEngine({ timeoutMs: 15_000, deepTimeoutMs: 30_000 });
  const onlinePreds: ReceiptPredictionItem[] = [];
  const offlinePreds: ReceiptPredictionItem[] = [];
  let escalatedCount = 0;

  for (const item of truth) {
    if (!offlineOnly) {
      const imgPath = resolve(baseDir, item.imageFile);
      const t0 = performance.now();
      if (!existsSync(imgPath)) {
        onlinePreds.push({
          id: item.id,
          ok: false,
          amountVnd: null,
          occurredOn: null,
          merchantName: null,
          categoryCode: null,
          latencyMs: 0,
          errorCode: 'IMAGE_FILE_NOT_FOUND',
        });
      } else {
        const base64 = readFileSync(imgPath).toString('base64');
        const res = await engine.analyzeImage({
          image: { uri: `file://${imgPath}`, base64, mimeType: mimeFromExt(imgPath), width: 1200, height: 1600 },
          categories: BENCHMARK_CATEGORIES,
          today,
        });
        const latencyMs = Math.round(performance.now() - t0);
        if (!res.ok) {
          onlinePreds.push({
            id: item.id,
            ok: false,
            amountVnd: null,
            occurredOn: null,
            merchantName: null,
            categoryCode: null,
            latencyMs,
            errorCode: res.error.code,
          });
        } else {
          let draft = sanitizeReceiptDraft({
            raw: res.value.raw,
            categories: BENCHMARK_CATEGORIES,
            today,
            imageUri: `file://${imgPath}`,
            engine: 'gemini',
            usedOfflineFallback: false,
            ocrTier: 'fast',
          });
          if (twoTier && draft.needsDeepScan) {
            escalatedCount += 1;
            const deepRes = await engine.analyzeImage({
              image: { uri: `file://${imgPath}`, base64, mimeType: mimeFromExt(imgPath), width: 1200, height: 1600 },
              categories: BENCHMARK_CATEGORIES,
              today,
              tier: 'deep',
            });
            if (deepRes.ok) {
              const deepDraft = sanitizeReceiptDraft({
                raw: deepRes.value.raw,
                categories: BENCHMARK_CATEGORIES,
                today,
                imageUri: `file://${imgPath}`,
                engine: 'gemini',
                usedOfflineFallback: false,
                ocrTier: 'deep',
              });
              if (deepDraft.amount !== null || draft.amount === null) draft = deepDraft;
            }
          }
          const finalLatencyMs = Math.round(performance.now() - t0);
          onlinePreds.push({
            id: item.id,
            ok: true,
            amountVnd: draft.amount,
            occurredOn: draft.occurredOn,
            merchantName: draft.merchantName,
            categoryCode: draft.categoryId,
            latencyMs: finalLatencyMs,
          });
        }
      }
    }

    if (item.offlineRawText) {
      const t0 = performance.now();
      const raw = parseReceiptRawText({ rawText: item.offlineRawText, categories: BENCHMARK_CATEGORIES, today });
      const draft = sanitizeReceiptDraft({
        raw,
        categories: BENCHMARK_CATEGORIES,
        today,
        imageUri: item.imageFile,
        engine: 'mlkit_regex',
        usedOfflineFallback: true,
      });
      offlinePreds.push({
        id: item.id,
        ok: true,
        amountVnd: draft.amount,
        occurredOn: draft.occurredOn,
        merchantName: draft.merchantName,
        categoryCode: draft.categoryId,
        latencyMs: Math.round(performance.now() - t0),
      });
    }
  }

  const out: Record<string, unknown> = { ranAt: new Date().toISOString(), total: truth.length };
  if (!offlineOnly) {
    const onlineSummary = evaluateReceiptPredictions(truth, onlinePreds);
    const title = twoTier
      ? `Nhánh trực tuyến 2 tầng (leo thang ${escalatedCount}/${truth.length} ảnh)`
      : 'Nhánh trực tuyến: Gemini 3.5 Flash-Lite';
    console.log(formatBenchmarkMarkdown(title, onlineSummary));
    console.log('');
    out.online = { summary: onlineSummary, escalatedCount, predictions: onlinePreds };
  }
  if (offlinePreds.length > 0) {
    const offlineTruth = truth.filter((t) => Boolean(t.offlineRawText));
    const offlineSummary = evaluateReceiptPredictions(offlineTruth, offlinePreds);
    console.log(formatBenchmarkMarkdown('Nhánh ngoại tuyến: ML Kit v2 + Regex', offlineSummary));
    out.offline = { summary: offlineSummary, predictions: offlinePreds };
  }

  const reportPath = resolve(baseDir, 'last-run.json');
  writeFileSync(reportPath, JSON.stringify(out, null, 2), 'utf8');
  console.log(`\nĐã lưu kết quả chi tiết tại: ${reportPath}`);
}

void main();

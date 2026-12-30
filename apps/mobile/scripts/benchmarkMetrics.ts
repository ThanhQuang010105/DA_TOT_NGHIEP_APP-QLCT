import { stripVietnameseDiacritics } from '../src/modules/capture';

export interface ReceiptGroundTruthItem {
  id: string;
  imageFile: string;
  source: 'receipt_image' | 'screenshot_image';
  kind: 'expense' | 'income';
  amountVnd: number;
  occurredOn: string; // YYYY-MM-DD
  merchantName: string;
  categoryCode: string;
  /** Tuỳ chọn: văn bản OCR thô (ML Kit) nếu muốn chấm nhánh offline Regex trên cùng mẫu. */
  offlineRawText?: string;
}

export interface ReceiptPredictionItem {
  id: string;
  ok: boolean;
  amountVnd: number | null;
  occurredOn: string | null;
  merchantName: string | null;
  categoryCode: string | null;
  latencyMs: number;
  errorCode?: string;
}

export interface ReceiptBenchmarkSummary {
  total: number;
  succeeded: number;
  amountExact: number;
  dateExact: number;
  merchantMatch: number;
  categoryTop1: number;
  amountRate: number;
  dateRate: number;
  merchantRate: number;
  categoryRate: number;
  latencyP50Ms: number;
  latencyP95Ms: number;
}

export const BENCHMARK_TARGETS = {
  amountRate: 0.95,
  dateRate: 0.9,
  merchantRate: 0.8,
  categoryRate: 0.8,
} as const;

function percentile(sorted: readonly number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1));
  return Math.round(sorted[idx]);
}

/** So khớp nơi mua sau chuẩn hóa bỏ dấu (chấp nhận khớp chính xác hoặc chứa nhau cho tên chi nhánh dài). */
export function isMerchantNormalizedMatch(expected: string, predicted: string | null): boolean {
  if (!predicted) return false;
  const e = stripVietnameseDiacritics(expected);
  const p = stripVietnameseDiacritics(predicted);
  if (!e || !p) return false;
  return e === p || p.includes(e) || e.includes(p);
}

/** Tính bảng chỉ số độ chính xác từng trường (Field-level Exact Match) và độ trễ p50/p95. */
export function evaluateReceiptPredictions(
  truth: readonly ReceiptGroundTruthItem[],
  predictions: readonly ReceiptPredictionItem[],
): ReceiptBenchmarkSummary {
  const predById = new Map(predictions.map((p) => [p.id, p]));
  const total = truth.length;
  let succeeded = 0;
  let amountExact = 0;
  let dateExact = 0;
  let merchantMatch = 0;
  let categoryTop1 = 0;
  const latencies: number[] = [];

  for (const item of truth) {
    const p = predById.get(item.id);
    if (!p) continue;
    latencies.push(p.latencyMs);
    if (!p.ok) continue;
    succeeded += 1;
    if (p.amountVnd === item.amountVnd) amountExact += 1;
    if (p.occurredOn === item.occurredOn) dateExact += 1;
    if (isMerchantNormalizedMatch(item.merchantName, p.merchantName)) merchantMatch += 1;
    if (p.categoryCode !== null && p.categoryCode.toLowerCase() === item.categoryCode.toLowerCase()) {
      categoryTop1 += 1;
    }
  }

  latencies.sort((a, b) => a - b);
  const rate = (n: number) => (total > 0 ? Number((n / total).toFixed(4)) : 0);

  return {
    total,
    succeeded,
    amountExact,
    dateExact,
    merchantMatch,
    categoryTop1,
    amountRate: rate(amountExact),
    dateRate: rate(dateExact),
    merchantRate: rate(merchantMatch),
    categoryRate: rate(categoryTop1),
    latencyP50Ms: percentile(latencies, 0.5),
    latencyP95Ms: percentile(latencies, 0.95),
  };
}

function pct(r: number): string {
  return `${(r * 100).toFixed(1)}%`;
}

/** Xuất bảng Markdown sẵn sàng dán vào báo cáo đồ án. */
export function formatBenchmarkMarkdown(title: string, summary: ReceiptBenchmarkSummary): string {
  const pass = (actual: number, target: number) => (actual >= target ? 'Đạt' : 'Chưa đạt');
  return [
    `### ${title} (${summary.succeeded}/${summary.total} mẫu xử lý thành công)`,
    '',
    '| Trường đánh giá | Khớp / Tổng | Tỷ lệ | Mục tiêu | Trạng thái |',
    '|---|---:|---:|---:|---|',
    `| Số tiền (VND chính xác tuyệt đối) | ${summary.amountExact}/${summary.total} | ${pct(summary.amountRate)} | >= 95.0% | ${pass(summary.amountRate, BENCHMARK_TARGETS.amountRate)} |`,
    `| Ngày giao dịch (YYYY-MM-DD) | ${summary.dateExact}/${summary.total} | ${pct(summary.dateRate)} | >= 90.0% | ${pass(summary.dateRate, BENCHMARK_TARGETS.dateRate)} |`,
    `| Nơi mua (chuẩn hóa không dấu) | ${summary.merchantMatch}/${summary.total} | ${pct(summary.merchantRate)} | >= 80.0% | ${pass(summary.merchantRate, BENCHMARK_TARGETS.merchantRate)} |`,
    `| Danh mục (Top-1 categoryCode) | ${summary.categoryTop1}/${summary.total} | ${pct(summary.categoryRate)} | >= 80.0% | ${pass(summary.categoryRate, BENCHMARK_TARGETS.categoryRate)} |`,
    '',
    `- Độ trễ p50: **${summary.latencyP50Ms} ms** · p95: **${summary.latencyP95Ms} ms**`,
  ].join('\n');
}

import type { Id, Vnd } from '@/core/types';
import type {
  CategoryAverageStats,
  TextWalletOption,
  TransferSuggestion,
  UnusualAmountWarning,
} from '../types';
import { stripVietnameseDiacritics } from './categoryKeywords';

const TRANSFER_PHRASES = [
  'chuyen tien',
  'chuyen khoan',
  'chuyen vi',
  'chuyen sang',
  'chuyen qua',
  'chuyen ve',
  'rut ve',
  'rut tien tu',
  'nap tien vao',
  'nap vao vi',
  'gui tiet kiem',
];

const FROM_TO_PATTERN = /\btu\s+.+\s+(?:sang|qua|vao|den)\s+.+\b/;

const WALLET_SYNONYMS: readonly { tokens: readonly string[] }[] = [
  { tokens: ['vcb', 'vietcombank'] },
  { tokens: ['tcb', 'techcombank'] },
  { tokens: ['mb', 'mbbank', 'mb bank'] },
  { tokens: ['bidv'] },
  { tokens: ['acb'] },
  { tokens: ['tpb', 'tpbank', 'tp bank'] },
  { tokens: ['vtb', 'vietinbank'] },
  { tokens: ['momo'] },
  { tokens: ['zalopay', 'zalo pay'] },
  { tokens: ['tien mat', 'cash'] },
];

function findMentionedWalletIds(norm: string, wallets: readonly TextWalletOption[]): Id[] {
  const hits: Array<{ id: Id; index: number }> = [];
  for (const w of wallets) {
    const wn = stripVietnameseDiacritics(w.name);
    let bestIdx = wn.length >= 2 ? norm.indexOf(wn) : -1;
    if (bestIdx < 0) {
      for (const group of WALLET_SYNONYMS) {
        if (!group.tokens.some((tok) => wn.includes(tok))) continue;
        for (const tok of group.tokens) {
          const idx = norm.indexOf(` ${tok} `);
          if (idx >= 0 && (bestIdx < 0 || idx < bestIdx)) bestIdx = idx;
        }
      }
    }
    if (bestIdx >= 0) hits.push({ id: w.id, index: bestIdx });
  }
  hits.sort((a, b) => a.index - b.index);
  return hits.map((h) => h.id);
}

/**
 * Phát hiện dấu hiệu nghi chuyển tiền nội bộ giữa các ví của người dùng (Q6 / AS-08).
 * Hệ thống KHÔNG tự tạo giao dịch chuyển ví mà trả về gợi ý để hỏi người dùng chọn `Chi` / `Thu` / `Chuyển ví`.
 */
export function detectSuspectedTransfer(input: {
  text: string;
  wallets: readonly TextWalletOption[];
  llmSuspectedTransfer?: boolean;
  llmFromWalletId?: Id | null;
  llmToWalletId?: Id | null;
}): TransferSuggestion | null {
  const norm = ` ${stripVietnameseDiacritics(input.text)} `;
  const hasPhrase =
    TRANSFER_PHRASES.some((p) => norm.includes(p)) || FROM_TO_PATTERN.test(norm);
  const mentioned = findMentionedWalletIds(norm, input.wallets);
  const hasTwoMentionedWallets = new Set(mentioned).size >= 2;
  const suspected = Boolean(input.llmSuspectedTransfer) || (hasPhrase && (hasTwoMentionedWallets || norm.includes('chuyen vi') || norm.includes('nap vao') || norm.includes('rut ve') || FROM_TO_PATTERN.test(norm)));

  if (!suspected) return null;

  const validIds = new Set(input.wallets.map((w) => w.id));
  const fromId =
    input.llmFromWalletId && validIds.has(input.llmFromWalletId)
      ? input.llmFromWalletId
      : mentioned[0] ?? input.wallets[0]?.id ?? null;

  let toId: Id | null =
    input.llmToWalletId && validIds.has(input.llmToWalletId) && input.llmToWalletId !== fromId
      ? input.llmToWalletId
      : mentioned.find((id) => id !== fromId) ?? null;

  if (!toId && input.wallets.length >= 2) {
    toId = input.wallets.find((w) => w.id !== fromId)?.id ?? null;
  }

  return {
    canTransfer: input.wallets.length >= 2,
    suggestedFromWalletId: fromId,
    suggestedToWalletId: toId,
  };
}

/**
 * Cảnh báo số tiền bất thường (Q7 / AS-09):
 * Kích hoạt khi danh mục đã có >= 3 giao dịch lịch sử và số tiền mới > 10 lần giá trị trung bình.
 * So sánh bằng số học nguyên (`amount * count > totalAmount * 10`) để tránh sai số số thực.
 */
export function detectUnusualAmount(
  amount: Vnd,
  stats: CategoryAverageStats | null | undefined,
): UnusualAmountWarning | null {
  if (!stats || stats.count < 3 || stats.totalAmount <= 0) return null;
  if (amount * stats.count <= stats.totalAmount * 10) return null;
  const ratio = Math.round((amount * stats.count * 10) / stats.totalAmount) / 10;
  return {
    count: stats.count,
    avgAmount: stats.avgAmount,
    ratio,
  };
}

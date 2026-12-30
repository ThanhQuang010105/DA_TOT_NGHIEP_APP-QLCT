import { daysBetween } from '@/core/date';
import type { Id, IsoDate, IsoTimestamp, TransactionSource, Vnd } from '@/core/types';
import { stripVietnameseDiacritics } from './categoryKeywords';

export const DEDUP_MATCH_THRESHOLD = 0.7;
const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const NOTE_MAX_LEN = 200;

export interface DedupCandidate {
  id: Id;
  kind: 'expense' | 'income';
  amount: Vnd;
  occurredOn: IsoDate;
  note: string | null;
  source: TransactionSource;
  createdAt: IsoTimestamp;
  walletId: Id;
  categoryId: Id | null;
  bankRefCode?: string | null;
}

export interface DedupIncoming {
  kind: 'expense' | 'income';
  amount: Vnd;
  occurredOn: IsoDate;
  note: string | null;
  categoryId: Id | null;
  source: 'ocr' | 'notification' | 'chat';
  createdAt?: IsoTimestamp;
  bankRefCode?: string | null;
}

export type DedupMatchReason =
  | 'bank_ref_exact'
  | 'same_amount_time_window'
  | 'same_amount_merchant_or_cross_source';

export interface DedupMatch {
  existing: DedupCandidate;
  score: number;
  reason: DedupMatchReason;
}

export interface PlannedDuplicateMerge {
  amount: Vnd;
  occurredOn: IsoDate;
  note: string | null;
  categoryId: Id | null;
  keepReceiptFromIncoming: boolean;
}

const BANK_REF_RE = /\b((?:FT|GD|MB|VCB|TCB|BIDV|TPB)\d{6,18})\b/i;

const STOP_WORDS = new Set([
  'hoa', 'don', 'giao', 'dich', 'thanh', 'toan', 'chuyen', 'tien', 'nhan',
  'tai', 'khoan', 'noi', 'dung', 'vnd', 'ngay', 'mon', 'con', 'cua', 'cho', 'tai',
]);

/** Trích mã tham chiếu giao dịch (`FT...`, `GD...`) từ trường riêng hoặc từ ghi chú. */
export function extractBankRefFromText(text: string | null | undefined): string | null {
  if (!text) return null;
  const m = BANK_REF_RE.exec(text);
  return m ? m[1].toUpperCase() : null;
}

function tokenizeMerchant(text: string | null | undefined): Set<string> {
  if (!text) return new Set();
  const norm = stripVietnameseDiacritics(text);
  const words = norm.split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));
  return new Set(words);
}

function hasMerchantOverlap(a: string | null | undefined, b: string | null | undefined): boolean {
  const ta = tokenizeMerchant(a);
  const tb = tokenizeMerchant(b);
  if (ta.size === 0 || tb.size === 0) return false;
  for (const w of ta) {
    if (tb.has(w)) return true;
  }
  return false;
}

function diffMillis(a: IsoTimestamp | undefined, b: IsoTimestamp | undefined): number | null {
  if (!a || !b) return null;
  const ta = Date.parse(a);
  const tb = Date.parse(b);
  if (!Number.isFinite(ta) || !Number.isFinite(tb)) return null;
  return Math.abs(ta - tb);
}

/**
 * Chấm điểm khả năng trùng lặp giữa 1 giao dịch đã có và giao dịch mới đến từ OCR / Thông báo:
 * - Bước 1: Lọc cùng chính xác số tiền (`amount`), cùng chiều (`kind`), chênh ngày <= 1 ngày (±24h).
 * - Bước 2: Chấm điểm khớp:
 *   + Trùng mã tham chiếu ngân hàng (`FT...`/`GD...`) -> 1.00.
 *   + Cùng ngày và chênh thời điểm tạo <= 15 phút -> 0.90.
 *   + Cùng ngày, khác nguồn (`notification` <-> `ocr`) -> 0.88 (nếu trùng từ khóa nơi mua) hoặc 0.82.
 *   + Cùng ngày, cùng nguồn và trùng từ khóa nơi mua -> 0.78.
 *   + Chênh 1 ngày (±24h) kèm khác nguồn hoặc trùng từ khóa nơi mua -> 0.74.
 */
export function scoreDuplicateCandidate(existing: DedupCandidate, incoming: DedupIncoming): DedupMatch | null {
  if (existing.kind !== incoming.kind) return null;
  if (existing.amount !== incoming.amount) return null;

  const dayDiff = Math.abs(daysBetween(existing.occurredOn, incoming.occurredOn));
  if (dayDiff > 1) return null;

  const existingRef = (existing.bankRefCode ?? extractBankRefFromText(existing.note))?.toUpperCase() ?? null;
  const incomingRef = (incoming.bankRefCode ?? extractBankRefFromText(incoming.note))?.toUpperCase() ?? null;
  if (existingRef && incomingRef && existingRef === incomingRef) {
    return { existing, score: 1.0, reason: 'bank_ref_exact' };
  }

  const merchantMatches = hasMerchantOverlap(existing.note, incoming.note);
  const crossSource = existing.source !== incoming.source;
  const msDiff = diffMillis(existing.createdAt, incoming.createdAt);

  if (dayDiff === 0) {
    if (msDiff !== null && msDiff <= FIFTEEN_MINUTES_MS) {
      return { existing, score: 0.9, reason: 'same_amount_time_window' };
    }
    if (crossSource && merchantMatches) {
      return { existing, score: 0.88, reason: 'same_amount_merchant_or_cross_source' };
    }
    if (crossSource) {
      return { existing, score: 0.82, reason: 'same_amount_merchant_or_cross_source' };
    }
    if (merchantMatches) {
      return { existing, score: 0.78, reason: 'same_amount_merchant_or_cross_source' };
    }
    return null;
  }

  // dayDiff === 1 (trong cửa sổ ±24 giờ, ví dụ chụp hóa đơn giấy muộn 1 ngày so với thông báo ngân hàng)
  if (crossSource || merchantMatches) {
    return { existing, score: 0.74, reason: 'same_amount_merchant_or_cross_source' };
  }
  return null;
}

/** Tìm giao dịch trùng có điểm khớp cao nhất >= 0.70 trong danh sách ứng viên. */
export function findBestDuplicateMatch(
  candidates: readonly DedupCandidate[],
  incoming: DedupIncoming,
): DedupMatch | null {
  let best: DedupMatch | null = null;
  for (const c of candidates) {
    const m = scoreDuplicateCandidate(c, incoming);
    if (!m || m.score < DEDUP_MATCH_THRESHOLD) continue;
    if (!best || m.score > best.score) best = m;
  }
  return best;
}

/**
 * So khớp Trùng lặp Mức 1 cho luồng nhập văn bản (F08 / AS-07):
 * cùng số tiền chính xác, cùng chiều thu/chi, chênh lệch ngày <= 1 ngày.
 * Ưu tiên trả về bản trùng đúng ngày (dayDiff === 0) trước bản lệch 1 ngày.
 */
export function findLevel1TextDuplicate<T extends { kind: 'expense' | 'income'; amount: Vnd; occurredOn: IsoDate }>(
  candidates: readonly T[],
  incoming: { kind: 'expense' | 'income'; amount: Vnd; occurredOn: IsoDate },
): T | null {
  let oneDayMatch: T | null = null;
  for (const c of candidates) {
    if (c.kind !== incoming.kind || c.amount !== incoming.amount) continue;
    const diff = Math.abs(daysBetween(c.occurredOn, incoming.occurredOn));
    if (diff === 0) return c;
    if (diff === 1 && !oneDayMatch) oneDayMatch = c;
  }
  return oneDayMatch;
}

function clampNote(s: string | null): string | null {
  if (!s) return null;
  const cleaned = s.trim().replace(/\s+/g, ' ');
  if (!cleaned) return null;
  const chars = [...cleaned];
  return chars.length > NOTE_MAX_LEN ? chars.slice(0, NOTE_MAX_LEN).join('') : cleaned;
}

/**
 * Lập phương án gộp ưu tiên nguồn (Source-Priority Merge):
 * - Giữ số tiền & ngày chính xác từ Thông báo ngân hàng (tránh sai số OCR).
 * - Bổ sung tên nơi mua/chi tiết món dễ đọc, danh mục cụ thể và ảnh hóa đơn từ nhánh OCR.
 */
export function planDuplicateMerge(
  existing: DedupCandidate,
  incoming: DedupIncoming,
  otherCategoryIds: readonly Id[] = [],
): PlannedDuplicateMerge {
  const isOtherCat = (id: Id | null) => id === null || otherCategoryIds.includes(id);

  const existingIsNotif = existing.source === 'notification';
  const incomingIsNotif = incoming.source === 'notification';

  const amount = existingIsNotif ? existing.amount : incomingIsNotif ? incoming.amount : existing.amount;
  const occurredOn = existingIsNotif ? existing.occurredOn : incomingIsNotif ? incoming.occurredOn : existing.occurredOn;

  // Chọn ghi chú giàu thông tin hơn (ưu tiên tên quán/món của OCR, giữ kèm mã tham chiếu nếu có)
  const existingNote = clampNote(existing.note);
  const incomingNote = clampNote(incoming.note);
  const ref = (existing.bankRefCode ?? incoming.bankRefCode ?? extractBankRefFromText(existingNote) ?? extractBankRefFromText(incomingNote));

  let mergedNote: string | null;
  if (existingIsNotif && incoming.source === 'ocr') {
    mergedNote = incomingNote ?? existingNote;
    if (mergedNote && ref && !mergedNote.toUpperCase().includes(ref.toUpperCase())) {
      mergedNote = clampNote(`${mergedNote} (${ref})`);
    }
  } else if (existing.source === 'ocr' && incomingIsNotif) {
    mergedNote = existingNote ?? incomingNote;
    if (mergedNote && ref && !mergedNote.toUpperCase().includes(ref.toUpperCase())) {
      mergedNote = clampNote(`${mergedNote} (${ref})`);
    }
  } else {
    mergedNote =
      !existingNote
        ? incomingNote
        : incomingNote && incomingNote.length > existingNote.length
          ? incomingNote
          : existingNote;
  }

  // Giữ danh mục cụ thể (nếu giao dịch cũ đang là "Khác" mà giao dịch OCR nhận được danh mục rõ hơn thì nâng cấp)
  let categoryId = existing.categoryId;
  if (isOtherCat(existing.categoryId) && !isOtherCat(incoming.categoryId)) {
    categoryId = incoming.categoryId;
  }

  return {
    amount,
    occurredOn,
    note: mergedNote,
    categoryId,
    keepReceiptFromIncoming: incoming.source === 'ocr',
  };
}

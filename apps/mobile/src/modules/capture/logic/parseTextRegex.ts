import { addDays, isIsoDate } from '@/core/date';
import { vnd, type CategoryKind, type Id, type IsoDate, type Vnd } from '@/core/types';
import type { CaptureCategoryOption, TextWalletOption } from '../types';
import { inferCategoryIdFromText, stripVietnameseDiacritics } from './categoryKeywords';
import { extractBankRefFromText } from './dedupEngine';
import { extractGroundedAmounts } from './groundAmount';

export interface RegexParsedItem {
  kind: CategoryKind;
  amount: Vnd;
  occurredOn: IsoDate;
  dateDefaultedToToday: boolean;
  dateClampedFromFuture: boolean;
  note: string | null;
  categoryId: Id;
  walletId: Id;
  bankRefCode: string | null;
  confidence: number;
  lowConfidence: boolean;
  usedFallback: true;
}

const INCOME_CUES = [
  'nhan tien',
  'luong',
  'thuong',
  'hoan tien',
  'duoc tra',
  'tra no',
  'ban duoc',
  'cong tien',
  'thu nhap',
  'chuyen den',
  'nhan ck',
  'lai tien gui',
  'cashback',
  'co tuc',
  'tro cap',
  'hoc bong',
];

const BANK_HINTS: readonly { alias: string; keywords: readonly string[] }[] = [
  { alias: 'vcb', keywords: ['vcb', 'vietcombank'] },
  { alias: 'tcb', keywords: ['tcb', 'techcombank'] },
  { alias: 'mb', keywords: ['mbbank', 'mb bank', 'mb '] },
  { alias: 'bidv', keywords: ['bidv'] },
  { alias: 'acb', keywords: ['acb'] },
  { alias: 'tpb', keywords: ['tpbank', 'tp bank', 'tpb'] },
  { alias: 'vtb', keywords: ['vietinbank', 'vtb', 'ctg'] },
  { alias: 'momo', keywords: ['momo'] },
  { alias: 'zalopay', keywords: ['zalopay', 'zalo pay'] },
  { alias: 'vnpay', keywords: ['vnpay'] },
  { alias: 'cash', keywords: ['tien mat', 'vi tien mat', 'cash'] },
];

const BANK_SMS_SIGN_RE = /([+-])\s*(?:\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?)\s*(?:vnđ|vnd|đ|d\b|k|tr|triệu|trieu)/iu;
const BANK_CONTENT_RE = /(?:nd|noi\s*dung|nội\s*dung|memo|description)\s*[:\-]\s*([^\n.;]+)/iu;

const DATE_ISO_RE = /\b(\d{4})-(\d{2})-(\d{2})\b/;
const DATE_DMY_RE = /\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b/;

const CLAUSE_SPLIT_RE = /(?:\n|;|,|\s+(?:và|với|rồi|thêm|cộng)\s+|\s+\+\s+)/iu;

function resolveFallbackCategoryId(
  text: string,
  kind: CategoryKind,
  categories: readonly CaptureCategoryOption[],
): Id {
  const inferred = inferCategoryIdFromText(text, kind, categories);
  if (inferred.categoryId) return inferred.categoryId;
  const sameKind = categories.filter((c) => c.kind === kind);
  const other = sameKind.find((c) => c.code === 'other_expense' || c.code === 'other_income');
  return other?.id ?? sameKind[0]?.id ?? categories[0]?.id ?? 'other_expense';
}

function matchWalletFromText(
  text: string,
  wallets: readonly TextWalletOption[],
  defaultWalletId: Id | null,
): Id {
  const norm = ` ${stripVietnameseDiacritics(text)} `;
  // Ưu tiên khớp tên ví trực tiếp (dài trước ngắn sau)
  const byLen = [...wallets].sort((a, b) => b.name.length - a.name.length);
  for (const w of byLen) {
    const wn = stripVietnameseDiacritics(w.name);
    if (wn.length >= 2 && norm.includes(wn)) return w.id;
  }
  // Khớp theo từ viết tắt ngân hàng phổ biến
  for (const hint of BANK_HINTS) {
    if (!hint.keywords.some((kw) => norm.includes(kw))) continue;
    const found = wallets.find((w) => {
      const wn = stripVietnameseDiacritics(w.name);
      return hint.keywords.some((kw) => wn.includes(kw.trim()));
    });
    if (found) return found.id;
  }
  if (defaultWalletId && wallets.some((w) => w.id === defaultWalletId)) return defaultWalletId;
  return wallets[0]?.id ?? '';
}

function parseDateFromText(
  text: string,
  today: IsoDate,
): { occurredOn: IsoDate; defaulted: boolean; clampedFromFuture: boolean } {
  const norm = stripVietnameseDiacritics(text);
  const finish = (candidate: IsoDate) => {
    if (candidate > today) {
      return { occurredOn: today, defaulted: false, clampedFromFuture: true };
    }
    return { occurredOn: candidate, defaulted: false, clampedFromFuture: false };
  };

  if (/\b(?:ngay\s+mai|mai)\b/.test(norm)) {
    return { occurredOn: today, defaulted: false, clampedFromFuture: true };
  }
  if (/\bhom\s+kia\b/.test(norm)) return finish(addDays(today, -2));
  if (/\bhom\s+qua\b/.test(norm)) return finish(addDays(today, -1));
  if (/\bhom\s+nay\b/.test(norm)) return { occurredOn: today, defaulted: false, clampedFromFuture: false };

  const isoMatch = DATE_ISO_RE.exec(text);
  if (isoMatch) {
    const cand = `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
    if (isIsoDate(cand)) return finish(cand);
  }

  const dmyMatch = DATE_DMY_RE.exec(text);
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, '0');
    const month = dmyMatch[2].padStart(2, '0');
    const rawYear = dmyMatch[3];
    const year = rawYear ? (rawYear.length === 2 ? `20${rawYear}` : rawYear) : today.slice(0, 4);
    const cand = `${year}-${month}-${day}`;
    if (isIsoDate(cand)) return finish(cand);
  }

  return { occurredOn: today, defaulted: true, clampedFromFuture: false };
}

function detectKind(clause: string): CategoryKind {
  const signMatch = BANK_SMS_SIGN_RE.exec(clause);
  if (signMatch) {
    return signMatch[1] === '+' ? 'income' : 'expense';
  }
  const norm = ` ${stripVietnameseDiacritics(clause)} `;
  if (INCOME_CUES.some((cue) => norm.includes(cue))) return 'income';
  return 'expense';
}

function cleanNoteText(clause: string): string | null {
  const memo = BANK_CONTENT_RE.exec(clause);
  let raw = memo ? memo[1] : clause;
  raw = raw
    .replace(/\b(?:TK|STK|Số TK|So TK)\s*[:#\-]?\s*[*xX•\d]+/giu, ' ')
    .replace(/\[SDT_DA_AN\]/g, ' ')
    .replace(/[+-]?\s*(?:\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?)\s*(?:vnđ|vnd|đ|d\b|k|tr|triệu|trieu|ngàn|ngan|nghìn|nghin)/giu, ' ')
    .replace(/\b\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?\b/g, ' ')
    .replace(/\b\d{1,2}:\d{2}(?::\d{2})?\b/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s.,:\-]+|[\s.,:\-]+$/g, '')
    .trim();
  if (!raw) return null;
  const chars = [...raw];
  return chars.length > 200 ? chars.slice(0, 200).join('') : raw;
}

function splitClauses(text: string): string[] {
  // Nếu là SMS ngân hàng rõ ràng (có dấu +/- kèm VND hoặc ND:), giữ nguyên 1 khối.
  if (BANK_CONTENT_RE.test(text) || /tk\s*\*{2,}\d+/i.test(text)) {
    return [text];
  }
  const parts = text
    .split(CLAUSE_SPLIT_RE)
    .map((p) => p.trim())
    .filter(Boolean);
  const partsWithAmount = parts.filter((p) => extractGroundedAmounts(p).length > 0);
  if (partsWithAmount.length >= 2) {
    return partsWithAmount;
  }
  return [text];
}

/**
 * Bộ tách giao dịch dự phòng chạy hoàn toàn trên thiết bị (Regex + từ khóa).
 * Kích hoạt khi Gemini quá timeout, lỗi mạng, trả sai khuôn JSON hoặc số tiền bịa (AS-05).
 */
export function parseTextWithRules(input: {
  text: string;
  wallets: readonly TextWalletOption[];
  categories: readonly CaptureCategoryOption[];
  defaultWalletId: Id | null;
  today: IsoDate;
}): RegexParsedItem[] {
  const trimmed = input.text.trim();
  if (!trimmed || input.wallets.length === 0 || input.categories.length === 0) return [];

  const clauses = splitClauses(trimmed);
  const sharedDate = parseDateFromText(trimmed, input.today);
  const out: RegexParsedItem[] = [];

  for (const clause of clauses) {
    const amounts = extractGroundedAmounts(clause);
    if (amounts.length === 0) continue;
    const amount = vnd(amounts[0]);
    const kind = detectKind(clause);
    const clauseDate = parseDateFromText(clause, input.today);
    const dateInfo = clauseDate.defaulted ? sharedDate : clauseDate;
    const categoryId = resolveFallbackCategoryId(clause, kind, input.categories);
    const walletId = matchWalletFromText(clause, input.wallets, input.defaultWalletId);
    const bankRefCode = extractBankRefFromText(clause);

    out.push({
      kind,
      amount,
      occurredOn: dateInfo.occurredOn,
      dateDefaultedToToday: dateInfo.defaulted,
      dateClampedFromFuture: dateInfo.clampedFromFuture,
      note: cleanNoteText(clause),
      categoryId,
      walletId,
      bankRefCode,
      confidence: 0.5,
      lowConfidence: true,
      usedFallback: true,
    });
  }

  return out;
}

import { MAX_AMOUNT } from '@/core/types';
import { stripVietnameseDiacritics } from './categoryKeywords';

const WORD_DIGIT: Readonly<Record<string, number>> = {
  mot: 1,
  hai: 2,
  ba: 3,
  bon: 4,
  tu: 4,
  nam: 5,
  lam: 5,
  sau: 6,
  bay: 7,
  tam: 8,
  chin: 9,
  muoi: 10,
};

function addCandidate(set: Set<number>, value: number): void {
  if (!Number.isFinite(value)) return;
  const rounded = Math.round(value);
  if (Number.isSafeInteger(rounded) && rounded >= 1 && rounded <= MAX_AMOUNT) {
    set.add(rounded);
  }
}

function parseCompoundFraction(base: number, tail: string): number {
  const digits = tail.trim();
  if (!digits) return base;
  if (digits.length === 1) return base + Number(digits) * (base >= 1_000_000 ? 100_000 : 100);
  if (digits.length === 2) return base + Number(digits) * (base >= 1_000_000 ? 10_000 : 10);
  return base + Number(digits) * (base >= 1_000_000 ? 1_000 : 1);
}

/** Xóa các mẫu không phải số tiền (ngày, giờ, đuôi TK `***1234`, mã tham chiếu ngân hàng) trước khi rút số nguyên rời. */
function scrubNonMonetaryTokens(text: string): string {
  return text
    .replace(/\b\d{4}-\d{2}-\d{2}\b/g, ' ')
    .replace(/\b\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?\b/g, ' ')
    .replace(/\b\d{1,2}:\d{2}(?::\d{2})?\b/g, ' ')
    .replace(/[*xX•]{2,}\d{3,6}/g, ' ')
    .replace(/\b(?:FT|GD|MB|VCB|TCB|BIDV|TPB)\d{4,}\b/gi, ' ');
}

function parseNormalizedNumber(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return null;
  if (cleaned.includes('.') && cleaned.includes(',')) {
    const lastDot = cleaned.lastIndexOf('.');
    const lastComma = cleaned.lastIndexOf(',');
    const normalized =
      lastDot > lastComma
        ? cleaned.replace(/,/g, '')
        : cleaned.replace(/\./g, '').replace(/,/g, '.');
    const n = Number(normalized);
    return Number.isFinite(n) ? n : null;
  }
  if (/^\d{1,3}(?:[.,]\d{3})+$/.test(cleaned)) {
    const n = Number(cleaned.replace(/[.,]/g, ''));
    return Number.isFinite(n) ? n : null;
  }
  if (/^\d+[.,]\d{1,2}$/.test(cleaned)) {
    const n = Number(cleaned.replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }
  const digits = cleaned.replace(/[.,]/g, '');
  const n = Number(digits);
  return Number.isFinite(n) ? n : null;
}

function parseVietnameseWordPhrases(norm: string, out: Set<number>): void {
  if (/\bnua\s+(?:trieu|cu)\b/.test(norm)) addCandidate(out, 500_000);
  if (/\bnua\s+tram\b/.test(norm)) addCandidate(out, 50_000);
  if (/\bmot\s+trieu\s+ruoi\b/.test(norm)) addCandidate(out, 1_500_000);

  const wordUnitRe = /\b(mot|hai|ba|bon|tu|nam|lam|sau|bay|tam|chin|muoi)\s*(trieu|cu|tram|lit|xi|chuc|nghin|ngan)(?:\s+(ruoi))?\b/g;
  let m: RegExpExecArray | null;
  while ((m = wordUnitRe.exec(norm)) !== null) {
    const qty = WORD_DIGIT[m[1]];
    if (!qty) continue;
    const unit = m[2];
    const half = m[3] === 'ruoi';
    if (unit === 'trieu' || unit === 'cu') {
      addCandidate(out, qty * 1_000_000 + (half ? 500_000 : 0));
    } else if (unit === 'tram' || unit === 'lit' || unit === 'xi') {
      addCandidate(out, qty * 100_000 + (half ? 50_000 : 0));
    } else if (unit === 'chuc') {
      addCandidate(out, qty * 10_000 + (half ? 5_000 : 0));
    } else {
      addCandidate(out, qty * 1_000 + (half ? 500 : 0));
    }
  }
}

/**
 * Trích xuất mọi giá trị tiền VND hợp lệ xuất hiện trong văn bản người dùng (tiếng Việt & SMS ngân hàng).
 * Phục vụ hậu kiểm chống bịa số tiền (grounding) và bộ tách quy tắc dự phòng.
 */
export function extractGroundedAmounts(text: string): number[] {
  const found = new Set<number>();
  const norm = stripVietnameseDiacritics(scrubNonMonetaryTokens(text));
  if (!norm) return [];

  // 1. Dạng ghép: 1tr5, 2tr350, 2trieu5, 1cu5, 45k5, 2tr50k
  const trPlusKRe = /\b(\d+)\s*(?:tr|trieu|cu)\s*(\d+)\s*(?:k|ngan|nghin)\b/g;
  let m: RegExpExecArray | null;
  while ((m = trPlusKRe.exec(norm)) !== null) {
    addCandidate(found, Number(m[1]) * 1_000_000 + Number(m[2]) * 1_000);
  }

  const trCompoundRe = /\b(\d+)\s*(?:tr|trieu|cu)\s*(\d{1,3})\b/g;
  while ((m = trCompoundRe.exec(norm)) !== null) {
    addCandidate(found, parseCompoundFraction(Number(m[1]) * 1_000_000, m[2]));
  }

  const trRuoiRe = /\b(\d+)\s*(?:tr|trieu|cu)\s*ruoi\b/g;
  while ((m = trRuoiRe.exec(norm)) !== null) {
    addCandidate(found, Number(m[1]) * 1_000_000 + 500_000);
  }

  const kCompoundRe = /\b(\d+)\s*(?:k|ngan|nghin)\s*(\d{1,3})\b/g;
  while ((m = kCompoundRe.exec(norm)) !== null) {
    addCandidate(found, parseCompoundFraction(Number(m[1]) * 1_000, m[2]));
  }

  const tramRuoiRe = /\b(\d+)\s*(?:tram|lit|xi)\s*ruoi\b/g;
  while ((m = tramRuoiRe.exec(norm)) !== null) {
    addCandidate(found, Number(m[1]) * 100_000 + 50_000);
  }

  // 2. Dạng có đơn vị viết tắt/chữ: 1.5tr, 2 triệu, 45k, 45,5k, 30 nghìn, 2 lít, 5 xị
  const unitRe = /\b(\d+(?:[.,]\d+)?)\s*(tr|trieu|cu|k|ngan|nghin|tram|lit|xi|chuc)\b/g;
  while ((m = unitRe.exec(norm)) !== null) {
    const qty = parseNormalizedNumber(m[1]);
    if (qty === null) continue;
    const unit = m[2];
    if (unit === 'tr' || unit === 'trieu' || unit === 'cu') {
      addCandidate(found, qty * 1_000_000);
    } else if (unit === 'tram' || unit === 'lit' || unit === 'xi') {
      addCandidate(found, qty * 100_000);
    } else if (unit === 'chuc') {
      addCandidate(found, qty * 10_000);
    } else {
      addCandidate(found, qty * 1_000);
    }
  }

  // 3. Dạng tiền có đơn vị đồng/VND hoặc dấu +/- đứng trước: -150,000VND, 50.000đ, +8.000.000 đ
  const currencyUnitRe = /[+-]?\s*(\d{1,3}(?:[.,]\d{3})+|\d+)\s*(?:vnd|d\b)/g;
  while ((m = currencyUnitRe.exec(norm)) !== null) {
    const val = parseNormalizedNumber(m[1]);
    if (val !== null) addCandidate(found, val);
  }

  // 4. Số có phân cách hàng nghìn (50.000, 150,000) hoặc số nguyên độc lập >= 1.000
  const formattedRe = /\b(\d{1,3}(?:[.,]\d{3})+|\d{4,11})\b/g;
  while ((m = formattedRe.exec(norm)) !== null) {
    const val = parseNormalizedNumber(m[1]);
    if (val !== null && val >= 1_000) addCandidate(found, val);
  }

  // 5. Cụm chữ số tiếng Việt thông dụng ("hai trăm rưỡi", "nửa triệu", ...)
  parseVietnameseWordPhrases(norm, found);

  return [...found];
}

/**
 * Kiểm tra xem số tiền `amountVnd` mà LLM trả về có truy xuất khớp được với con số thật
 * trong chuỗi các tin nhắn người dùng đã che PII của lượt hỏi hiện tại hay không.
 */
export function isAmountGrounded(amountVnd: number, sourceTexts: readonly string[]): boolean {
  if (!Number.isSafeInteger(amountVnd) || amountVnd < 1 || amountVnd > MAX_AMOUNT) {
    return false;
  }
  const combined = sourceTexts.join('\n');
  const candidates = new Set(extractGroundedAmounts(combined));
  return candidates.has(amountVnd);
}

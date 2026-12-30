import { isIsoDate, parseDisplayDate } from '@/core/date';
import type { CategoryKind, IsoDate } from '@/core/types';
import type { CaptureCategoryOption, RawReceiptExtraction, RawReceiptItem } from '../types';
import { inferCategoryIdFromText, stripVietnameseDiacritics } from './categoryKeywords';
import { MAX_RECEIPT_AMOUNT_VND, MIN_RECEIPT_AMOUNT_VND, parseReceiptAmountVnd } from './sanitizeReceipt';

const SCREENSHOT_MARKERS = [
  'vietcombank', 'vcb digibank', 'techcombank', 'mb bank', 'mbbank', 'bidv', 'agribank',
  'acb', 'vpbank', 'tpbank', 'sacombank', 'vietinbank', 'vib', 'shb', 'ocb', 'hdbank',
  'momo', 'zalopay', 'vnpay', 'shopeepay', 'viettel money',
  'chuyen tien thanh cong', 'giao dich thanh cong', 'bien dong so du',
  'tai khoan nguon', 'tai khoan thu huong', 'ma giao dich', 'so but toan', 'noi dung chuyen',
];

const INCOME_MARKERS = [
  'nhan tien thanh cong', 'tien vao', 'cong tien', 'da nhan tien', 'nhan chuyen khoan',
  'giao dich ghi co', 'so du tang', 'hoan tien thanh cong',
];

const EXPENSE_MARKERS = [
  'chuyen tien thanh cong', 'thanh toan thanh cong', 'tien ra', 'tru tien',
  'hoa don', 'phieu thanh toan', 'tong thanh toan', 'tong cong', 'phai tra',
];

const TOTAL_LABEL_PATTERNS: readonly RegExp[] = [
  /\b(tong\s*thanh\s*toan|tong\s*tien\s*thanh\s*toan|con\s*lai|tong\s*cong|thanh\s*toan|khach\s*phai\s*tra|phai\s*tra|tong\s*tien|cong\s*tien\s*hang|grand\s*total|total\s*due|amount\s*due|so\s*tien)\b/i,
  /\b(thanh\s*tien|total|tong)\b/i,
];

const DISCOUNT_LINE_PATTERN = /\b(giam\s*gia\b|giam\s*\d+\s*%|chiet\s*khau\b|khuyen\s*mai\b|voucher\b|uu\s*dai\b|discount\b)/i;
const TAX_FEE_LINE_PATTERN = /\b(vat\b|thue\b|phi\s*dich\s*vu\b|phu\s*thu\b|phi\s*ship\b|phi\s*giao\s*hang\b|service\s*charge\b)/i;

const IGNORE_AMOUNT_LINE_PATTERN =
  /\b(tien\s*khach\s*dua|khach\s*dua|tien\s*mat\s*dua|tien\s*thoi|tien\s*thua|tra\s*lai|change|cash\s*tendered|so\s*du|sd\s*hien\s*tai|balance|mst|ma\s*so\s*thue|tax\s*code|sdt|hotline|tel|phone|dien\s*thoai|so\s*tk|stk|tai\s*khoan|account|ma\s*hd|so\s*hd|invoice\s*no|bill\s*no|order\s*id|ma\s*don|wifi|pass|mat\s*khau|diem\s*tich\s*luy)\b/i;

const GENERIC_HEADER_PATTERN =
  /^(hoa\s*don|phieu\s*thanh\s*toan|phieu\s*tinh\s*tien|bien\s*lai|receipt|invoice|tax\s*invoice|chuyen\s*tien|giao\s*dich|chi\s*tiet\s*giao\s*dich|ket\s*qua\s*giao\s*dich|thong\s*tin\s*giao\s*dich|ban\s*le|quay\s*\d+|ban\s*\d+|thu\s*ngan|nhan\s*vien|khach\s*hang|ngay|gio|date|time|mst|dc|dia\s*chi|address|tel|sdt|hotline|www\.|http)/i;

const ITEM_SKIP_LINE_PATTERN =
  /\b(tong|thanh\s*tien|thanh\s*toan|thue|vat|giam\s*gia|chiet\s*khau|khuyen\s*mai|khach\s*dua|tien\s*thoi|tien\s*thua|tien\s*mat|chuyen\s*khoan|phi\s*dich\s*vu|sub\s*total|subtotal|total|discount|change|ten\s*mon|san\s*pham|don\s*gia|so\s*luong|sl\s+dg|cam\s*on|hen\s*gap\s*lai|wifi|pass|mst|sdt|hotline|dia\s*chi|ngay|gio|thu\s*ngan)\b/i;

const MONEY_TOKEN_RE = /(?<![A-Za-z0-9])([+-]?\d{1,3}(?:[.,]\d{3})+(?:[.,]00)?|\d{4,10})(?:\s*(?:₫|đ|vnd|vnđ|d))?(?![A-Za-z0-9])/gi;

function isLikelyBankScreenshot(normAll: string): boolean {
  let hits = 0;
  for (const m of SCREENSHOT_MARKERS) {
    if (normAll.includes(m)) hits += 1;
    if (hits >= 2) return true;
  }
  return normAll.includes('chuyen tien thanh cong') || normAll.includes('giao dich thanh cong');
}

function detectKind(rawText: string, normAll: string, isScreenshot: boolean): CategoryKind {
  if (isScreenshot) {
    if (INCOME_MARKERS.some((m) => normAll.includes(m))) return 'income';
    // Dấu + gắn sát số tiền ở đầu dòng trên ảnh biến động số dư
    if (/(?:^|\n)\s*\+\s*\d{1,3}(?:[.,]\d{3})+\s*(?:₫|đ|vnd|vnđ)?/i.test(rawText)) return 'income';
    if (/(?:^|\n)\s*-\s*\d{1,3}(?:[.,]\d{3})+\s*(?:₫|đ|vnd|vnđ)?/i.test(rawText)) return 'expense';
  }
  if (EXPENSE_MARKERS.some((m) => normAll.includes(m))) return 'expense';
  return 'expense';
}

function extractMoneyCandidatesFromLine(line: string): number[] {
  const out: number[] = [];
  MONEY_TOKEN_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = MONEY_TOKEN_RE.exec(line)) !== null) {
    const token = m[1];
    // Loại bỏ số nguyên không dấu ngăn cách dạng năm (2020..2035) hoặc mã 9-10 chữ số giống SĐT/STK
    if (/^\d+$/.test(token)) {
      const n = Number(token);
      if (n >= 1990 && n <= 2099) continue;
      if (token.startsWith('0')) continue; // số điện thoại / số tài khoản bắt đầu bằng 0
      if (token.length >= 9 && n % 1_000 !== 0) continue; // số dài không tròn nghìn khả năng cao là mã/STK
    }
    const parsed = parseReceiptAmountVnd(token);
    if (parsed !== null && parsed >= MIN_RECEIPT_AMOUNT_VND && parsed <= MAX_RECEIPT_AMOUNT_VND) {
      out.push(parsed);
    }
  }
  return out;
}

function extractAmount(lines: readonly string[]): { amountVnd: number | null; confidence: number } {
  // Ưu tiên 1: dòng chứa từ khóa tổng tiền (quét từ dưới lên vì tổng cộng thường ở cuối hóa đơn)
  for (let p = 0; p < TOTAL_LABEL_PATTERNS.length; p++) {
    const pattern = TOTAL_LABEL_PATTERNS[p];
    for (let i = lines.length - 1; i >= 0; i--) {
      const norm = stripVietnameseDiacritics(lines[i]);
      if (IGNORE_AMOUNT_LINE_PATTERN.test(norm)) continue;
      if (!pattern.test(norm)) continue;

      // Tìm số tiền trên chính dòng đó trước; nếu dòng chỉ có nhãn, kiểm tra dòng kế tiếp
      const sameLine = extractMoneyCandidatesFromLine(lines[i]);
      if (sameLine.length > 0) {
        return { amountVnd: sameLine[sameLine.length - 1], confidence: p === 0 ? 0.82 : 0.76 };
      }
      if (i + 1 < lines.length) {
        const nextNorm = stripVietnameseDiacritics(lines[i + 1]);
        if (!IGNORE_AMOUNT_LINE_PATTERN.test(nextNorm)) {
          const nextLine = extractMoneyCandidatesFromLine(lines[i + 1]);
          if (nextLine.length > 0) {
            return { amountVnd: nextLine[nextLine.length - 1], confidence: p === 0 ? 0.78 : 0.72 };
          }
        }
      }
    }
  }

  // Ưu tiên 2 (ảnh màn hình ngân hàng): dòng nổi bật chỉ chứa +/- số tiền VND (ví dụ "-55.000 VND" hoặc "55.000 đ")
  for (const line of lines) {
    const trimmed = line.trim();
    const standalone = /^[+-]?\s*(\d{1,3}(?:[.,]\d{3})+)\s*(?:₫|đ|vnd|vnđ)$/i.exec(trimmed);
    if (standalone) {
      const parsed = parseReceiptAmountVnd(standalone[1]);
      if (parsed !== null) return { amountVnd: parsed, confidence: 0.78 };
    }
  }

  // Ưu tiên 3 (fallback): lấy số tiền có dấu ngăn cách nghìn lớn nhất trên các dòng không bị loại trừ
  let bestFormatted: number | null = null;
  for (const line of lines) {
    const norm = stripVietnameseDiacritics(line);
    if (IGNORE_AMOUNT_LINE_PATTERN.test(norm)) continue;
    const formattedRe = /(\d{1,3}(?:[.,]\d{3})+)(?:[.,]00)?(?:\s*(?:₫|đ|vnd|vnđ))?/gi;
    let m: RegExpExecArray | null;
    while ((m = formattedRe.exec(line)) !== null) {
      const parsed = parseReceiptAmountVnd(m[1]);
      if (parsed !== null && (bestFormatted === null || parsed > bestFormatted)) {
        bestFormatted = parsed;
      }
    }
  }
  if (bestFormatted !== null) return { amountVnd: bestFormatted, confidence: 0.62 };

  return { amountVnd: null, confidence: 0 };
}

function extractDate(rawText: string, today: IsoDate): { occurredOn: IsoDate | null; confidence: number } {
  const yearFallback = today.slice(0, 4);

  // 1. YYYY-MM-DD hoặc YYYY/MM/DD
  const isoRe = /\b(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\b/g;
  let m: RegExpExecArray | null;
  while ((m = isoRe.exec(rawText)) !== null) {
    const iso = `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
    if (isIsoDate(iso) && iso <= today) return { occurredOn: iso, confidence: 0.82 };
  }

  // 2. dd/MM/yyyy, dd-MM-yyyy, dd.MM.yyyy
  const dmy4Re = /\b(\d{1,2})[./-](\d{1,2})[./-](20\d{2})\b/g;
  while ((m = dmy4Re.exec(rawText)) !== null) {
    const parsed = parseDisplayDate(`${m[1].padStart(2, '0')}/${m[2].padStart(2, '0')}/${m[3]}`);
    if (parsed && parsed <= today) return { occurredOn: parsed, confidence: 0.82 };
  }

  // 3. dd/MM/yy (hóa đơn POS rút gọn 2 chữ số năm)
  const dmy2Re = /\b(\d{1,2})[./-](\d{1,2})[./-](\d{2})\b/g;
  while ((m = dmy2Re.exec(rawText)) !== null) {
    const fullYear = `20${m[3]}`;
    const parsed = parseDisplayDate(`${m[1].padStart(2, '0')}/${m[2].padStart(2, '0')}/${fullYear}`);
    if (parsed && parsed <= today) return { occurredOn: parsed, confidence: 0.72 };
  }

  // 4. "ngày 28 tháng 12" (không có năm -> lấy năm của today)
  const norm = stripVietnameseDiacritics(rawText);
  const viDate = /\bngay\s+(\d{1,2})\s+thang\s+(\d{1,2})(?:\s+nam\s+(20\d{2}))?\b/.exec(norm);
  if (viDate) {
    const y = viDate[3] ?? yearFallback;
    const parsed = parseDisplayDate(`${viDate[1].padStart(2, '0')}/${viDate[2].padStart(2, '0')}/${y}`);
    if (parsed && parsed <= today) return { occurredOn: parsed, confidence: 0.76 };
  }

  return { occurredOn: null, confidence: 0 };
}

function extractBankRefCode(rawText: string): string | null {
  const labeled = /(?:ma\s*giao\s*dich|ma\s*tham\s*chieu|so\s*but\s*toan|ref(?:\s*no)?|trace)\s*[:#]?\s*([A-Z0-9]{6,24})/i.exec(
    stripVietnameseDiacritics(rawText),
  );
  if (labeled) return labeled[1].toUpperCase();

  const prefixed = /\b((?:FT|GD|MB|VCB|TCB|BIDV|TPB)\d{6,18})\b/.exec(rawText);
  return prefixed ? prefixed[1] : null;
}

function extractMerchantName(lines: readonly string[], isScreenshot: boolean): { merchantName: string | null; confidence: number } {
  if (isScreenshot) {
    // Ưu tiên trích từ nhãn "Nội dung" / "Lời nhắn" / "Tên người thụ hưởng" / "Người nhận"
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const norm = stripVietnameseDiacritics(line);
      const labelMatch = /^(?:noi\s*dung(?:\s*chuyen(?:\s*tien)?)?|loi\s*nhan|ten\s*nguoi\s*(?:nhan|thu\s*huong)|nguoi\s*(?:nhan|thu\s*huong)|den\s*tai\s*khoan|dich\s*vu)\s*[:\-]?\s*(.*)$/.exec(
        norm,
      );
      if (labelMatch) {
        const colonIdx = line.indexOf(':');
        const inlineVal = colonIdx >= 0 ? line.slice(colonIdx + 1).trim() : '';
        const value = inlineVal.length >= 2 ? inlineVal : (lines[i + 1]?.trim() ?? '');
        if (value.length >= 2 && !/^\d{8,}$/.test(value.replace(/\s+/g, ''))) {
          return { merchantName: value.slice(0, 80), confidence: 0.72 };
        }
      }
    }
  }

  // Hóa đơn giấy: tìm dòng tiêu đề thương hiệu trong 5 dòng đầu (bỏ dòng chỉ có số, ngày, địa chỉ, ký hiệu kẻ ngang)
  const topLines = lines.slice(0, 6);
  for (const line of topLines) {
    const trimmed = line.trim();
    if (trimmed.length < 3 || trimmed.length > 70) continue;
    if (/^[-=*_.#\s\d/:+]+$/.test(trimmed)) continue;
    const norm = stripVietnameseDiacritics(trimmed);
    if (GENERIC_HEADER_PATTERN.test(norm)) continue;
    if (/\b(phuong|quan|thanh pho|tp\.?\s*hcm|ha noi|duong\s+\d+|so\s+\d+\s+[a-z])\b/.test(norm) && /\d/.test(norm)) {
      continue;
    }
    return { merchantName: trimmed, confidence: 0.68 };
  }

  return { merchantName: null, confidence: 0 };
}

/** Tách các dòng món ăn/hàng hóa cơ bản trên hóa đơn giấy khi ảnh rõ nét. */
function extractOfflineItems(lines: readonly string[]): RawReceiptItem[] {
  const items: RawReceiptItem[] = [];
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.length < 5) continue;
    const norm = stripVietnameseDiacritics(line);
    if (ITEM_SKIP_LINE_PATTERN.test(norm) || IGNORE_AMOUNT_LINE_PATTERN.test(norm)) continue;

    // Mẫu phổ biến: "2x Phin Sua Da 58.000" hoặc "Phin Sua Da  2  29.000  58.000" hoặc "Tra Dao Cam Sa  45.000"
    const tailPrice = /^(.*?)\s+(\d{1,3}(?:[.,]\d{3})+)(?:\s*(?:₫|đ|vnd))?$/i.exec(line);
    if (!tailPrice) continue;

    const lineTotal = parseReceiptAmountVnd(tailPrice[2]);
    if (lineTotal === null) continue;

    let left = tailPrice[1].trim();
    let quantity = 1;

    // Dạng tiền tố "2x Ten mon" hoặc "2 x Ten mon"
    const prefixQty = /^(\d{1,2})\s*[xX×]\s+(.+)$/.exec(left);
    if (prefixQty) {
      quantity = Number(prefixQty[1]);
      left = prefixQty[2].trim();
    } else {
      // Dạng cột bảng cuối: "Ten mon   2   29.000" (số lượng + đơn giá đứng trước thành tiền)
      const cols = /^(.+?)\s+(\d{1,2})\s+\d{1,3}(?:[.,]\d{3})+$/.exec(left);
      if (cols) {
        left = cols[1].trim();
        quantity = Number(cols[2]);
      } else {
        // Dạng "Ten mon  x2" hoặc "Ten mon  2"
        const trailingQty = /^(.+?)\s+[xX×]?(\d{1,2})$/.exec(left);
        if (trailingQty && trailingQty[1].trim().length >= 3) {
          left = trailingQty[1].trim();
          quantity = Number(trailingQty[2]);
        }
      }
    }

    // Bỏ mã số thứ tự đầu dòng kiểu "1. " hoặc "01 "
    left = left.replace(/^\d{1,2}[.)]\s+/, '').trim();
    if (left.length < 2 || !/[a-zA-ZÀ-ỹ]/.test(left)) continue;

    items.push({ name: left, quantity, lineTotalVnd: lineTotal });
    if (items.length >= 30) break;
  }
  return items;
}

function extractAdjustment(lines: readonly string[], pattern: RegExp): number | null {
  for (let i = lines.length - 1; i >= 0; i--) {
    const norm = stripVietnameseDiacritics(lines[i]);
    if (IGNORE_AMOUNT_LINE_PATTERN.test(norm)) continue;
    if (!pattern.test(norm)) continue;
    const nums = extractMoneyCandidatesFromLine(lines[i]);
    if (nums.length > 0) return nums[nums.length - 1];
  }
  return null;
}

/**
 * Tách 4 trường + danh sách món + giảm giá/thuế từ chuỗi văn bản thô của ML Kit Text Recognition v2 (ngoại tuyến).
 * Hàm thuần, chạy trên Node không cần native — kết quả sau đó đi qua `sanitizeReceiptDraft`.
 */
export function parseReceiptRawText(params: {
  rawText: string;
  categories: readonly CaptureCategoryOption[];
  today: IsoDate;
}): RawReceiptExtraction {
  const { rawText, categories, today } = params;
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  const normAll = stripVietnameseDiacritics(rawText);

  const isScreenshot = isLikelyBankScreenshot(normAll);
  const kind = detectKind(rawText, normAll, isScreenshot);
  const amount = extractAmount(lines);
  const date = extractDate(rawText, today);
  const merchant = extractMerchantName(lines, isScreenshot);
  const bankRefCode = extractBankRefCode(rawText);
  const items = isScreenshot ? [] : extractOfflineItems(lines);
  const discountVnd = isScreenshot ? null : extractAdjustment(lines, DISCOUNT_LINE_PATTERN);
  const taxOrFeeVnd = isScreenshot ? null : extractAdjustment(lines, TAX_FEE_LINE_PATTERN);

  const categoryMatch = inferCategoryIdFromText(
    [merchant.merchantName ?? '', ...items.map((i) => i.name ?? ''), rawText].join(' '),
    kind,
    categories,
  );
  const categoryConf = categoryMatch.categoryId ? 0.72 : 0.4;

  const scores = [amount.confidence, date.confidence, merchant.confidence, categoryConf].filter((s) => s > 0);
  const overall = scores.length > 0 ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2)) : 0;

  return {
    source: isScreenshot ? 'screenshot_image' : 'receipt_image',
    kind,
    amountVnd: amount.amountVnd,
    occurredOn: date.occurredOn,
    merchantName: merchant.merchantName,
    categoryId: categoryMatch.categoryId,
    bankRefCode,
    rawText,
    items,
    discountVnd,
    taxOrFeeVnd,
    confidence: overall,
    fieldConfidence: {
      amount: amount.confidence,
      occurredOn: date.confidence,
      merchantName: merchant.confidence,
      categoryId: categoryConf,
    },
  };
}

import { isIsoDate, MIN_ENTRY_DATE, parseDisplayDate } from '@/core/date';
import { normalizeNameKey } from '@/core/text';
import { vnd, type CategoryKind, type Id, type IsoDate, type Vnd } from '@/core/types';
import type {
  CaptureCategoryOption,
  CaptureEngineKind,
  CaptureFieldKey,
  CaptureOcrTier,
  PreparedReceiptImage,
  RawReceiptExtraction,
  RawReceiptItem,
  ReceiptDraft,
  ReceiptLineItem,
} from '../types';

export const MIN_RECEIPT_IMAGE_PX = 300;
export const MIN_RECEIPT_AMOUNT_VND = 1_000;
export const MAX_RECEIPT_AMOUNT_VND = 1_000_000_000; // chặn nhầm số tài khoản/điện thoại 10-13 chữ số
export const LOW_CONFIDENCE_THRESHOLD = 0.75;
const NOTE_MAX_LEN = 200;
const MAX_LINE_ITEMS = 50;
const ITEMS_MISMATCH_TOLERANCE_VND = 1_000;

/** Kiểm tra ảnh có đạt ngưỡng kích thước tối thiểu để đọc OCR không. */
export function isReceiptImageLargeEnough(img: Pick<PreparedReceiptImage, 'width' | 'height'>): boolean {
  return Math.min(img.width, img.height) >= MIN_RECEIPT_IMAGE_PX;
}

/**
 * Chuẩn hóa số tiền VND từ số hoặc chuỗi OCR tiếng Việt:
 * - "50.000đ", "50,000 VND", "50000.00", "50.000,00", "50k", "1.5tr" -> số nguyên VND.
 * - Trả null nếu ngoài miền [1.000, 1.000.000.000] để chặn nhầm số tài khoản/điện thoại.
 */
export function parseReceiptAmountVnd(raw: number | string | null | undefined): Vnd | null {
  if (raw === null || raw === undefined) return null;

  let value: number;
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return null;
    value = Math.round(raw);
  } else {
    const cleaned = raw
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '')
      .replace(/[₫đ]|vnd|vnđ/g, '')
      .replace(/^[+-]/, '');
    if (cleaned === '') return null;

    // Dạng viết tắt phổ biến ở Việt Nam: 50k, 1.5tr, 2,5tr
    const unitMatch = /^(\d+(?:[.,]\d+)?)(k|nghin|ngàn|tr|trieu|triệu)$/.exec(cleaned);
    if (unitMatch) {
      const base = Number(unitMatch[1].replace(',', '.'));
      if (!Number.isFinite(base)) return null;
      const mult = unitMatch[2].startsWith('tr') ? 1_000_000 : 1_000;
      value = Math.round(base * mult);
    } else {
      // Bỏ phần thập phân .00 hoặc ,00 ở cuối (thường gặp trên hóa đơn POS/ngân hàng)
      const noCents = cleaned.replace(/[.,]00$/, '');
      if (!/^\d{1,3}([.,]\d{3})+$/.test(noCents) && !/^\d+$/.test(noCents)) {
        return null;
      }
      const digits = noCents.replace(/[.,]/g, '');
      if (digits.length > 11) return null;
      value = Number(digits);
    }
  }

  if (!Number.isSafeInteger(value) || value < MIN_RECEIPT_AMOUNT_VND || value > MAX_RECEIPT_AMOUNT_VND) {
    return null;
  }
  return vnd(value);
}

/**
 * Chuẩn hóa số tiền giảm giá / thuế / phụ phí dương (cho phép từ 1đ đến 1 tỷ đ).
 */
export function parseReceiptAdjustmentVnd(raw: number | string | null | undefined): Vnd | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return null;
    const rounded = Math.abs(Math.round(raw));
    if (rounded < 1 || rounded > MAX_RECEIPT_AMOUNT_VND) return null;
    return vnd(rounded);
  }
  const parsed = parseReceiptAmountVnd(raw.replace(/^\s*[-+]/, ''));
  if (parsed !== null) return parsed;
  const digits = raw.replace(/[^0-9]/g, '');
  if (!digits || digits.length > 10) return null;
  const n = Number(digits);
  if (!Number.isSafeInteger(n) || n < 1 || n > MAX_RECEIPT_AMOUNT_VND) return null;
  return vnd(n);
}

/**
 * Chuẩn hóa ngày từ phản hồi OCR (`YYYY-MM-DD`, `YYYY-MM-DDTHH:mm...`, `dd/MM/yyyy`, `dd-MM-yyyy`, `dd.MM.yyyy`).
 * Chặn ngày trước 2000-01-01 hoặc ngày tương lai (> today).
 */
export function normalizeReceiptDate(raw: string | null | undefined, today: IsoDate): IsoDate | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (trimmed === '') return null;

  let candidate: string | null = null;
  const isoPrefix = /^(\d{4}-\d{2}-\d{2})/.exec(trimmed);
  if (isoPrefix) {
    candidate = isoPrefix[1];
  } else {
    const dmy = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/.exec(trimmed);
    if (dmy) {
      const d = dmy[1].padStart(2, '0');
      const m = dmy[2].padStart(2, '0');
      candidate = parseDisplayDate(`${d}/${m}/${dmy[3]}`);
    }
  }

  if (!candidate || !isIsoDate(candidate)) return null;
  if (candidate < MIN_ENTRY_DATE || candidate > today) return null;
  return candidate;
}

/** Chuẩn hóa nơi mua / nội dung gọn để điền vào trường ghi chú giao dịch (tối đa 200 ký tự). */
export function normalizeMerchantName(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const collapsed = raw.trim().replace(/\s+/g, ' ');
  if (collapsed === '') return null;
  const chars = [...collapsed];
  return chars.length > NOTE_MAX_LEN ? chars.slice(0, NOTE_MAX_LEN).join('') : collapsed;
}

/** Ánh xạ danh mục trả về từ AI/Regex sang đúng `categoryId` đang hoạt động cùng loại `kind`. */
export function resolveReceiptCategoryId(
  rawCategory: string | null | undefined,
  kind: CategoryKind,
  categories: readonly CaptureCategoryOption[],
): { categoryId: Id | null; matchedDirectly: boolean } {
  const sameKind = categories.filter((c) => c.kind === kind);
  if (sameKind.length === 0) return { categoryId: null, matchedDirectly: false };

  const fallback =
    sameKind.find((c) => c.code === (kind === 'expense' ? 'other_expense' : 'other_income')) ?? sameKind[sameKind.length - 1];

  const key = rawCategory ? rawCategory.trim() : '';
  if (key === '') return { categoryId: fallback.id, matchedDirectly: false };

  const byId = sameKind.find((c) => c.id === key);
  if (byId) return { categoryId: byId.id, matchedDirectly: true };

  const lower = key.toLowerCase();
  const byCode = sameKind.find((c) => c.code !== null && c.code.toLowerCase() === lower);
  if (byCode) return { categoryId: byCode.id, matchedDirectly: true };

  const nameKey = normalizeNameKey(key);
  const byName = sameKind.find((c) => normalizeNameKey(c.name) === nameKey);
  if (byName) return { categoryId: byName.id, matchedDirectly: true };

  return { categoryId: fallback.id, matchedDirectly: false };
}

function clampConfidence(v: number | null | undefined, fallback: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.max(0, Math.min(1, v));
}

function parseQuantity(raw: number | string | null | undefined): number {
  let parsed: number | null = null;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    parsed = raw;
  } else if (typeof raw === 'string') {
    const cleaned = raw.trim().replace(',', '.');
    const n = Number(cleaned);
    if (Number.isFinite(n)) parsed = n;
  }
  if (parsed === null || parsed <= 0) return 1;
  const clamped = Math.min(999, Math.max(0.01, parsed));
  return Math.round(clamped * 100) / 100;
}

function normalizeUnit(raw: string | null | undefined, itemName: string): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (!cleaned || cleaned.length > 16) return null;
  // Tránh lặp đơn vị kiểu "2 gói × Gói thuốc" khi tên món đã bắt đầu bằng chính đơn vị đó
  const unitKey = normalizeNameKey(cleaned);
  const nameKey = normalizeNameKey(itemName);
  if (nameKey === unitKey || nameKey.startsWith(`${unitKey} `)) return null;
  return cleaned;
}

/** Định dạng số lượng gọn theo tiếng Việt (`2.1` -> `2,1`, `2` -> `2`). */
export function formatReceiptQuantity(qty: number): string {
  return Number.isInteger(qty) ? String(qty) : String(qty).replace('.', ',');
}

/** Chuẩn hóa danh sách từng món trên hóa đơn (hỗ trợ số lượng thập phân như 2,1 Kg và đơn vị tính). */
export function sanitizeReceiptItems(rawItems: readonly RawReceiptItem[] | null | undefined): ReceiptLineItem[] {
  if (!Array.isArray(rawItems) || rawItems.length === 0) return [];
  const out: ReceiptLineItem[] = [];
  for (const item of rawItems.slice(0, MAX_LINE_ITEMS)) {
    const name = normalizeMerchantName(item?.name);
    if (!name) continue;

    const quantity = parseQuantity(item?.quantity);
    const unit = normalizeUnit(item?.unit, name);
    const lineTotalVnd = parseReceiptAmountVnd(item?.lineTotalVnd);
    out.push({ name, quantity, unit, lineTotalVnd });
  }
  return out;
}

/**
 * Ghép tên cửa hàng + tóm tắt các món thành chuỗi ghi chú gọn ≤ 200 ký tự để lưu vào `transactions.note`.
 * Ví dụ: "Highlands Coffee · 2x Phin Sữa Đá, Bánh mì" hoặc "Nhà hàng Tuấn Năm · 2,1 Kg Ghẹ hấp".
 */
export function buildReceiptNote(merchantName: string | null, items: readonly ReceiptLineItem[]): string | null {
  if (items.length === 0) return merchantName;
  const prefix = merchantName ? `${merchantName} · ` : '';
  const labels = items.map((it) => {
    const q = formatReceiptQuantity(it.quantity);
    if (it.unit && it.quantity !== 1) return `${q} ${it.unit} ${it.name}`;
    if (it.quantity !== 1) return `${q}x ${it.name}`;
    return it.name;
  });

  let acc = prefix;
  let included = 0;
  for (let i = 0; i < labels.length; i++) {
    const sep = included === 0 ? '' : ', ';
    const remaining = labels.length - (i + 1);
    const suffix = remaining > 0 ? ` (+${remaining} món)` : '';
    const candidate = `${acc}${sep}${labels[i]}${suffix}`;
    if ([...candidate].length <= NOTE_MAX_LEN) {
      acc = `${acc}${sep}${labels[i]}`;
      included += 1;
    } else {
      break;
    }
  }

  if (included === 0) return normalizeMerchantName(prefix ? merchantName : labels[0]);
  const leftover = labels.length - included;
  const finalStr = leftover > 0 ? `${acc} (+${leftover} món)` : acc;
  return normalizeMerchantName(finalStr);
}

/**
 * Quyết định xem kết quả quét Tầng 1 (`fast`) có dấu hiệu hóa đơn khó cần gợi ý/leo thang lên Tầng 2 (`deep`) không.
 * Không làm phiền người dùng khi hóa đơn chỉ thiếu mỗi ngày (phổ biến ở quán ăn VN) mà số tiền & dòng món đã khớp.
 */
export function shouldSuggestDeepScan(
  draft: Pick<
    ReceiptDraft,
    'ocrTier' | 'usedOfflineFallback' | 'itemsMismatch' | 'amount' | 'confidence' | 'lowConfidenceFields'
  >,
): boolean {
  if (draft.ocrTier === 'deep' || draft.usedOfflineFallback) return false;
  if (draft.itemsMismatch) return true;
  if (draft.amount === null) return true;
  if (draft.confidence < LOW_CONFIDENCE_THRESHOLD) return true;
  const nonDateLowConf = draft.lowConfidenceFields.filter((f) => f !== 'occurredOn');
  return nonDateLowConf.length >= 2;
}

function receiptReconciliationDiff(draft: ReceiptDraft): number | null {
  if (draft.itemsTotalVnd === null || draft.amount === null) return null;
  const adjusted =
    draft.itemsTotalVnd - (draft.discountVnd ?? 0) + (draft.taxIncludedInItems ? 0 : (draft.taxOrFeeVnd ?? 0));
  return Math.abs(adjusted - draft.amount);
}

/**
 * So sánh 2 bản nháp OCR khi tự động leo thang 2 tầng (`autoEscalate`):
 * Bảo vệ không làm mất số tiền đã đọc được, ưu tiên bản khớp tổng dòng hoặc sai số cộng dồn nhỏ hơn.
 */
export function isBetterReceiptDraft(candidate: ReceiptDraft, baseline: ReceiptDraft): boolean {
  if (baseline.amount !== null && candidate.amount === null) return false;
  if (baseline.amount === null && candidate.amount !== null) return true;
  if (baseline.itemsMismatch && !candidate.itemsMismatch) return true;
  if (!baseline.itemsMismatch && candidate.itemsMismatch) return false;
  if (baseline.itemsMismatch && candidate.itemsMismatch) {
    const baseDiff = receiptReconciliationDiff(baseline);
    const candDiff = receiptReconciliationDiff(candidate);
    if (baseDiff !== null && candDiff !== null && candDiff !== baseDiff) {
      return candDiff < baseDiff;
    }
  }
  if (candidate.lowConfidenceFields.length !== baseline.lowConfidenceFields.length) {
    return candidate.lowConfidenceFields.length < baseline.lowConfidenceFields.length;
  }
  return candidate.confidence >= baseline.confidence;
}

/**
 * Hậu kiểm toàn bộ kết quả OCR theo luật nghiệp vụ:
 * - Chuẩn hóa tiền, ngày, danh mục thật trong DB, nơi mua, mã tham chiếu và từng món (line-items).
 * - Gắn cờ `lowConfidenceFields` cho mọi ô trống hoặc confidence < 0.75 để UI bôi viền cam.
 * - Tính `needsDeepScan` để gợi ý hoặc tự động leo thang lên Tầng 2 (`deep`) khi hóa đơn khó.
 */
export function sanitizeReceiptDraft(params: {
  raw: RawReceiptExtraction;
  categories: readonly CaptureCategoryOption[];
  today: IsoDate;
  imageUri: string;
  engine: CaptureEngineKind;
  usedOfflineFallback: boolean;
  ocrTier?: CaptureOcrTier;
}): ReceiptDraft {
  const { raw, categories, today, imageUri, engine, usedOfflineFallback } = params;
  const ocrTier: CaptureOcrTier = params.ocrTier === 'deep' ? 'deep' : 'fast';
  const kind: CategoryKind = raw.kind === 'income' ? 'income' : 'expense';
  const source: 'receipt_image' | 'screenshot_image' =
    raw.source === 'screenshot_image' ? 'screenshot_image' : 'receipt_image';

  const amount = parseReceiptAmountVnd(raw.amountVnd);
  const parsedDate = normalizeReceiptDate(raw.occurredOn, today);
  const occurredOn: IsoDate = parsedDate ?? today;
  const dateDefaultedToToday = parsedDate === null;
  const merchantName = normalizeMerchantName(raw.merchantName);
  const resolvedCat = resolveReceiptCategoryId(raw.categoryId, kind, categories);
  const bankRefCode = normalizeMerchantName(raw.bankRefCode);
  const rawText = raw.rawText ? raw.rawText.trim() || null : null;
  const items = sanitizeReceiptItems(raw.items);
  const discountVnd = parseReceiptAdjustmentVnd(raw.discountVnd);
  const taxOrFeeVnd = parseReceiptAdjustmentVnd(raw.taxOrFeeVnd);
  const suggestedNote = buildReceiptNote(merchantName, items);

  const pricedSum = items.reduce((sum, it) => sum + (it.lineTotalVnd ?? 0), 0);
  const hasPricedItem = items.some((it) => it.lineTotalVnd !== null);
  const itemsTotalVnd = hasPricedItem && pricedSum <= MAX_RECEIPT_AMOUNT_VND ? vnd(pricedSum) : null;

  // Đối chiếu 2 quy ước kế toán hóa đơn VN:
  // 1) Dòng hàng chưa gồm VAT: Tạm tính - Giảm giá + Thuế/Phụ phí = Tổng thanh toán
  // 2) Dòng hàng đã gồm VAT (cột "Thành tiền" sau thuế trên hóa đơn GTGT): Tổng dòng - Giảm giá = Tổng thanh toán
  let taxIncludedInItems = false;
  let itemsMismatch = false;
  if (itemsTotalVnd !== null && amount !== null) {
    const exclusiveTotal = itemsTotalVnd - (discountVnd ?? 0) + (taxOrFeeVnd ?? 0);
    const inclusiveTotal = itemsTotalVnd - (discountVnd ?? 0);
    const exclusiveMatches = Math.abs(exclusiveTotal - amount) <= ITEMS_MISMATCH_TOLERANCE_VND;
    const inclusiveMatches =
      taxOrFeeVnd !== null && Math.abs(inclusiveTotal - amount) <= ITEMS_MISMATCH_TOLERANCE_VND;
    if (!exclusiveMatches && inclusiveMatches) {
      taxIncludedInItems = true;
      itemsMismatch = false;
    } else {
      itemsMismatch = !exclusiveMatches;
    }
  }

  const overallConf = clampConfidence(raw.confidence, usedOfflineFallback ? 0.6 : 0.85);
  const fc = raw.fieldConfidence ?? {};
  const amountConf = clampConfidence(fc.amount, overallConf);
  const dateConf = clampConfidence(fc.occurredOn, overallConf);
  const merchantConf = clampConfidence(fc.merchantName, overallConf);
  const categoryConf = clampConfidence(fc.categoryId, overallConf);

  const lowConfidenceFields: CaptureFieldKey[] = [];
  if (amount === null || amountConf < LOW_CONFIDENCE_THRESHOLD) lowConfidenceFields.push('amount');
  if (dateDefaultedToToday || dateConf < LOW_CONFIDENCE_THRESHOLD) lowConfidenceFields.push('occurredOn');
  if (!resolvedCat.matchedDirectly || resolvedCat.categoryId === null || categoryConf < LOW_CONFIDENCE_THRESHOLD) {
    lowConfidenceFields.push('categoryId');
  }
  if (suggestedNote === null || merchantConf < LOW_CONFIDENCE_THRESHOLD) lowConfidenceFields.push('note');

  const needsDeepScan = shouldSuggestDeepScan({
    ocrTier,
    usedOfflineFallback,
    itemsMismatch,
    amount,
    confidence: overallConf,
    lowConfidenceFields,
  });

  return {
    source,
    engine,
    ocrTier,
    needsDeepScan,
    kind,
    amount,
    occurredOn,
    dateDefaultedToToday,
    merchantName,
    suggestedNote,
    categoryId: resolvedCat.categoryId,
    bankRefCode,
    rawText,
    items,
    itemsTotalVnd,
    discountVnd,
    taxOrFeeVnd,
    taxIncludedInItems,
    itemsMismatch,
    imageUri,
    confidence: overallConf,
    lowConfidenceFields,
    usedOfflineFallback,
  };
}

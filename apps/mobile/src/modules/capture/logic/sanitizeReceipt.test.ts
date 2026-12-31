import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { IsoDate } from '@/core/types';
import type { CaptureCategoryOption } from '../types';
import {
  buildReceiptNote,
  isBetterReceiptDraft,
  isReceiptImageLargeEnough,
  normalizeReceiptDate,
  parseReceiptAmountVnd,
  resolveReceiptCategoryId,
  sanitizeReceiptDraft,
  sanitizeReceiptItems,
  shouldSuggestDeepScan,
} from './sanitizeReceipt';

const TODAY = '2026-12-30' as IsoDate;
const CATEGORIES: CaptureCategoryOption[] = [
  { id: 'cat_food', code: 'food', name: 'Ăn uống', kind: 'expense' },
  { id: 'cat_transport', code: 'transport', name: 'Di chuyển', kind: 'expense' },
  { id: 'cat_other_expense', code: 'other_expense', name: 'Khác', kind: 'expense' },
  { id: 'cat_salary', code: 'salary', name: 'Lương', kind: 'income' },
  { id: 'cat_other_income', code: 'other_income', name: 'Khác', kind: 'income' },
];

test('CAPTURE-SAN-01: tiền lọc kích thước ảnh nhỏ hơn 300px bị từ chối', () => {
  assert.equal(isReceiptImageLargeEnough({ width: 299, height: 800 }), false);
  assert.equal(isReceiptImageLargeEnough({ width: 800, height: 299 }), false);
  assert.equal(isReceiptImageLargeEnough({ width: 300, height: 300 }), true);
});

test('CAPTURE-SAN-02: chuẩn hóa mọi định dạng tiền Việt và chặn số tài khoản 10-13 chữ số', () => {
  assert.equal(parseReceiptAmountVnd(55_000), 55_000);
  assert.equal(parseReceiptAmountVnd(55_000.0), 55_000);
  assert.equal(parseReceiptAmountVnd('50.000đ'), 50_000);
  assert.equal(parseReceiptAmountVnd('50,000 VND'), 50_000);
  assert.equal(parseReceiptAmountVnd('250.000,00'), 250_000);
  assert.equal(parseReceiptAmountVnd('50k'), 50_000);
  assert.equal(parseReceiptAmountVnd('1.5tr'), 1_500_000);
  assert.equal(parseReceiptAmountVnd(500), null); // dưới 1.000đ
  assert.equal(parseReceiptAmountVnd('012345678901'), null); // số tài khoản 12 số
  assert.equal(parseReceiptAmountVnd(1_500_000_000), null); // vượt 1 tỷ
});

test('CAPTURE-SAN-03: chuẩn hóa ngày ISO và dd/MM/yyyy, chặn ngày tương lai hoặc quá cũ', () => {
  assert.equal(normalizeReceiptDate('2026-12-30', TODAY), '2026-12-30');
  assert.equal(normalizeReceiptDate('2026-12-29T14:35:00+07:00', TODAY), '2026-12-29');
  assert.equal(normalizeReceiptDate('29/12/2026 09:10', TODAY), '2026-12-29');
  assert.equal(normalizeReceiptDate('05-12-2026', TODAY), '2026-12-05');
  assert.equal(normalizeReceiptDate('2026-12-31', TODAY), null); // tương lai
  assert.equal(normalizeReceiptDate('1999-12-31', TODAY), null); // trước 2000
  assert.equal(normalizeReceiptDate('31/02/2026', TODAY), null); // ngày không tồn tại
});

test('CAPTURE-SAN-04: ánh xạ danh mục theo id, code, tên và fallback về Khác cùng kind', () => {
  assert.deepEqual(resolveReceiptCategoryId('cat_food', 'expense', CATEGORIES), {
    categoryId: 'cat_food',
    matchedDirectly: true,
  });
  assert.deepEqual(resolveReceiptCategoryId('transport', 'expense', CATEGORIES), {
    categoryId: 'cat_transport',
    matchedDirectly: true,
  });
  assert.deepEqual(resolveReceiptCategoryId('ăn uống', 'expense', CATEGORIES), {
    categoryId: 'cat_food',
    matchedDirectly: true,
  });
  // Danh mục income không được chọn cho khoản chi -> rơi về cat_other_expense
  assert.deepEqual(resolveReceiptCategoryId('cat_salary', 'expense', CATEGORIES), {
    categoryId: 'cat_other_expense',
    matchedDirectly: false,
  });
});

test('CAPTURE-SAN-05: sanitizeReceiptDraft giữ sạch bản chuẩn và gắn cờ đúng các ô độ tin cậy thấp', () => {
  const clean = sanitizeReceiptDraft({
    raw: {
      source: 'receipt_image',
      kind: 'expense',
      amountVnd: '65.000đ',
      occurredOn: '30/12/2026',
      merchantName: 'Highlands Coffee',
      categoryId: 'cat_food',
      confidence: 0.94,
      fieldConfidence: { amount: 0.98, occurredOn: 0.92, merchantName: 0.9, categoryId: 0.88 },
    },
    categories: CATEGORIES,
    today: TODAY,
    imageUri: 'file:///receipt.jpg',
    engine: 'gemini',
    usedOfflineFallback: false,
  });
  assert.equal(clean.amount, 65_000);
  assert.equal(clean.occurredOn, '2026-12-30');
  assert.equal(clean.categoryId, 'cat_food');
  assert.equal(clean.merchantName, 'Highlands Coffee');
  assert.deepEqual(clean.lowConfidenceFields, []);

  const noisy = sanitizeReceiptDraft({
    raw: {
      source: 'screenshot_image',
      kind: 'expense',
      amountVnd: '999999999999', // bị loại -> amount null
      occurredOn: '2027-01-05', // tương lai -> null
      merchantName: 'Quán lạ',
      categoryId: 'unknown_cat',
      confidence: 0.85,
      fieldConfidence: { merchantName: 0.6 },
    },
    categories: CATEGORIES,
    today: TODAY,
    imageUri: 'file:///bank.jpg',
    engine: 'gemini',
    usedOfflineFallback: false,
  });
  assert.equal(noisy.amount, null);
  assert.equal(noisy.occurredOn, TODAY); // thiếu/lỗi ngày tự gán mặc định ngày hiện tại
  assert.equal(noisy.dateDefaultedToToday, true);
  assert.equal(noisy.categoryId, 'cat_other_expense');
  assert.deepEqual(noisy.lowConfidenceFields, ['amount', 'occurredOn', 'categoryId', 'note']);
});

test('CAPTURE-SAN-06: chuẩn hóa từng món (line-items), đối chiếu tổng tiền và tóm tắt ghi chú ≤ 200 ký tự', () => {
  const items = sanitizeReceiptItems([
    { name: '  Phin Sữa Đá  ', quantity: 2, lineTotalVnd: '78.000đ' },
    { name: 'Bánh mì thịt', quantity: 1, lineTotalVnd: 25_000 },
    { name: '   ', quantity: 1, lineTotalVnd: 10_000 }, // bỏ dòng rỗng
  ]);
  assert.deepEqual(items, [
    { name: 'Phin Sữa Đá', quantity: 2, unit: null, lineTotalVnd: 78_000 },
    { name: 'Bánh mì thịt', quantity: 1, unit: null, lineTotalVnd: 25_000 },
  ]);
  assert.equal(buildReceiptNote('Highlands Coffee', items), 'Highlands Coffee · 2x Phin Sữa Đá, Bánh mì thịt');

  // Hóa đơn rất nhiều món phải cắt gọn bằng (+N món) và không vượt 200 ký tự
  const many = Array.from({ length: 20 }, (_, i) => ({
    name: `Sản phẩm siêu thị số ${i + 1}`,
    quantity: 1,
    unit: null,
    lineTotalVnd: 15_000 as never,
  }));
  const compact = buildReceiptNote('WinMart', many)!;
  assert.equal([...compact].length <= 200, true);
  assert.match(compact, /\(\+\d+ món\)$/);

  // Tổng các món lệch tổng thanh toán > 1.000đ -> itemsMismatch = true
  const draft = sanitizeReceiptDraft({
    raw: {
      source: 'receipt_image',
      kind: 'expense',
      amountVnd: 113_000, // +10k VAT
      occurredOn: '2026-12-30',
      merchantName: 'Highlands Coffee',
      categoryId: 'cat_food',
      items: [
        { name: 'Phin Sữa Đá', quantity: 2, lineTotalVnd: 78_000 },
        { name: 'Bánh mì thịt', quantity: 1, lineTotalVnd: 25_000 },
      ],
      confidence: 0.94,
    },
    categories: CATEGORIES,
    today: TODAY,
    imageUri: 'file:///receipt.jpg',
    engine: 'gemini',
    usedOfflineFallback: false,
  });
  assert.equal(draft.items.length, 2);
  assert.equal(draft.itemsTotalVnd, 103_000);
  assert.equal(draft.itemsMismatch, true);
  assert.equal(draft.suggestedNote, 'Highlands Coffee · 2x Phin Sữa Đá, Bánh mì thịt');
});

test('CAPTURE-SAN-07: hóa đơn có giảm giá (494k - 50k = 444k) khớp hoàn toàn không báo lệch, thiếu ngày tự gán hôm nay', () => {
  const draft = sanitizeReceiptDraft({
    raw: {
      source: 'receipt_image',
      kind: 'expense',
      amountVnd: 444_000,
      occurredOn: null,
      merchantName: 'Bàn A1',
      categoryId: 'cat_food',
      discountVnd: 50_000,
      taxOrFeeVnd: null,
      items: [
        { name: 'Ngô chiên', quantity: 1, lineTotalVnd: 35_000 },
        { name: 'Hàu nướng', quantity: 5, lineTotalVnd: 30_000 },
        { name: 'Các món khác', quantity: 1, lineTotalVnd: 429_000 },
      ],
      confidence: 0.92,
      fieldConfidence: { amount: 0.95, occurredOn: 0, merchantName: 0.88, categoryId: 0.95 },
    },
    categories: CATEGORIES,
    today: TODAY,
    imageUri: 'file:///handwritten.jpg',
    engine: 'gemini',
    usedOfflineFallback: false,
  });

  assert.equal(draft.occurredOn, TODAY);
  assert.equal(draft.dateDefaultedToToday, true);
  assert.equal(draft.itemsTotalVnd, 494_000);
  assert.equal(draft.discountVnd, 50_000);
  assert.equal(draft.taxOrFeeVnd, null);
  assert.equal(draft.itemsMismatch, false);
  assert.deepEqual(draft.lowConfidenceFields, ['occurredOn']);
});

test('CAPTURE-SAN-08: hóa đơn GTGT giữ nguyên số lượng thập phân (2,1 Kg) và không cộng trùng VAT 2 lần', () => {
  // Trường hợp A: AI lấy cột Thành tiền SAU thuế (6.407.500đ) kèm taxOrFeeVnd = 582.500đ
  const postTax = sanitizeReceiptDraft({
    raw: {
      source: 'receipt_image',
      kind: 'expense',
      amountVnd: 6_407_500,
      occurredOn: '2023-06-25',
      merchantName: 'NHÀ HÀNG TUẤN NĂM',
      categoryId: 'cat_food',
      taxOrFeeVnd: 582_500,
      items: [
        { name: 'Ghẹ hấp', quantity: '2,1', unit: 'Kg', lineTotalVnd: 2_425_500 },
        { name: 'Mực hấp', quantity: 2, unit: 'Đĩa', lineTotalVnd: 660_000 },
        { name: 'Ngao biển hấp', quantity: 2.2, unit: 'Kg', lineTotalVnd: 605_000 },
        { name: 'Tôm nướng', quantity: 2.6, unit: 'Kg', lineTotalVnd: 2_717_000 },
      ],
      confidence: 0.96,
    },
    categories: CATEGORIES,
    today: TODAY,
    imageUri: 'file:///vat.jpg',
    engine: 'gemini',
    usedOfflineFallback: false,
  });
  assert.equal(postTax.items[0].quantity, 2.1);
  assert.equal(postTax.items[0].unit, 'Kg');
  assert.equal(postTax.items[3].quantity, 2.6);
  assert.equal(postTax.taxIncludedInItems, true);
  assert.equal(postTax.itemsMismatch, false);
  assert.equal(
    postTax.suggestedNote,
    'NHÀ HÀNG TUẤN NĂM · 2,1 Kg Ghẹ hấp, 2 Đĩa Mực hấp, 2,2 Kg Ngao biển hấp, 2,6 Kg Tôm nướng',
  );

  // Trường hợp B: AI lấy cột Thành tiền TRƯỚC thuế (5.825.000đ) + VAT 582.500đ = 6.407.500đ
  const preTax = sanitizeReceiptDraft({
    raw: {
      source: 'receipt_image',
      kind: 'expense',
      amountVnd: 6_407_500,
      occurredOn: '2023-06-25',
      merchantName: 'NHÀ HÀNG TUẤN NĂM',
      categoryId: 'cat_food',
      taxOrFeeVnd: 582_500,
      items: [
        { name: 'Ghẹ hấp', quantity: 2.1, unit: 'Kg', lineTotalVnd: 2_205_000 },
        { name: 'Mực hấp', quantity: 2, unit: 'Đĩa', lineTotalVnd: 600_000 },
        { name: 'Ngao biển hấp', quantity: 2.2, unit: 'Kg', lineTotalVnd: 550_000 },
        { name: 'Tôm nướng', quantity: 2.6, unit: 'Kg', lineTotalVnd: 2_470_000 },
      ],
      confidence: 0.96,
    },
    categories: CATEGORIES,
    today: TODAY,
    imageUri: 'file:///vat.jpg',
    engine: 'gemini',
    usedOfflineFallback: false,
  });
  assert.equal(preTax.itemsTotalVnd, 5_825_000);
  assert.equal(preTax.taxIncludedInItems, false);
  assert.equal(preTax.itemsMismatch, false);
});

test('CAPTURE-SAN-09: leo thang 2 tầng chỉ gợi ý khi có dấu hiệu bill khó và so sánh ưu tiên sai số nhỏ hơn', () => {
  // Hóa đơn chỉ thiếu ngày (rất phổ biến ở quán ăn VN) nhưng tổng khớp -> KHÔNG làm phiền gợi ý quét kỹ
  const onlyMissingDate = sanitizeReceiptDraft({
    raw: {
      source: 'receipt_image',
      kind: 'expense',
      amountVnd: 444_000,
      occurredOn: null,
      merchantName: 'Bàn A1',
      categoryId: 'cat_food',
      discountVnd: 50_000,
      items: [{ name: 'Tất cả món', quantity: 1, lineTotalVnd: 494_000 }],
      confidence: 0.92,
      fieldConfidence: { amount: 0.95, occurredOn: 0, merchantName: 0.9, categoryId: 0.95 },
    },
    categories: CATEGORIES,
    today: TODAY,
    imageUri: 'file:///a1.jpg',
    engine: 'gemini',
    usedOfflineFallback: false,
  });
  assert.equal(onlyMissingDate.needsDeepScan, false);
  assert.equal(shouldSuggestDeepScan(onlyMissingDate), false);

  // Hóa đơn bị lệch tổng dòng lớn (như giấy than mờ) -> gợi ý Quét kỹ hơn
  const tier1Mismatch = sanitizeReceiptDraft({
    raw: {
      source: 'receipt_image',
      kind: 'expense',
      amountVnd: 2_952_000,
      occurredOn: null,
      merchantName: 'ỐNG SAO',
      categoryId: 'cat_food',
      items: [
        { name: 'Món A', quantity: 2, lineTotalVnd: 1_400_000 },
        { name: 'Món B', quantity: 1, lineTotalVnd: 3_117_000 },
      ],
      confidence: 0.85,
    },
    categories: CATEGORIES,
    today: TODAY,
    imageUri: 'file:///ongsao.jpg',
    engine: 'gemini',
    usedOfflineFallback: false,
    ocrTier: 'fast',
  });
  assert.equal(tier1Mismatch.itemsMismatch, true);
  assert.equal(tier1Mismatch.needsDeepScan, true);

  // Bản Tầng 2 vẫn lệch nhẹ (232k) nhưng sai số nhỏ hơn hẳn Tầng 1 (1.565M) -> chọn bản Tầng 2, không gợi ý lặp
  const tier2Closer = sanitizeReceiptDraft({
    raw: {
      source: 'receipt_image',
      kind: 'expense',
      amountVnd: 2_952_000,
      occurredOn: null,
      merchantName: 'Ông Sao',
      categoryId: 'cat_food',
      items: [
        { name: 'Món A', quantity: 2, lineTotalVnd: 400_000 },
        { name: 'Món B', quantity: 1, lineTotalVnd: 2_320_000 },
      ],
      confidence: 0.78,
    },
    categories: CATEGORIES,
    today: TODAY,
    imageUri: 'file:///ongsao.jpg',
    engine: 'gemini',
    usedOfflineFallback: false,
    ocrTier: 'deep',
  });
  assert.equal(tier2Closer.needsDeepScan, false);
  assert.equal(isBetterReceiptDraft(tier2Closer, tier1Mismatch), true);

  // Bản Tầng 2 làm mất amount -> từ chối, giữ Tầng 1
  const tier2LostAmount = sanitizeReceiptDraft({
    raw: {
      source: 'receipt_image',
      kind: 'expense',
      amountVnd: null,
      merchantName: 'Ông Sao',
      categoryId: 'cat_food',
      confidence: 0.9,
    },
    categories: CATEGORIES,
    today: TODAY,
    imageUri: 'file:///ongsao.jpg',
    engine: 'gemini',
    usedOfflineFallback: false,
    ocrTier: 'deep',
  });
  assert.equal(isBetterReceiptDraft(tier2LostAmount, tier1Mismatch), false);
});

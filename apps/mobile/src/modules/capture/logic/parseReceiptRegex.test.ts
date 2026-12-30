import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { IsoDate } from '@/core/types';
import type { CaptureCategoryOption } from '../types';
import { parseReceiptRawText } from './parseReceiptRegex';
import { sanitizeReceiptDraft } from './sanitizeReceipt';

const CATEGORIES: CaptureCategoryOption[] = [
  { id: 'cat_food', code: 'food', name: 'Ăn uống', kind: 'expense' },
  { id: 'cat_groceries', code: 'groceries', name: 'Đi chợ / Siêu thị', kind: 'expense' },
  { id: 'cat_transport', code: 'transport', name: 'Di chuyển', kind: 'expense' },
  { id: 'cat_bills', code: 'bills', name: 'Hóa đơn', kind: 'expense' },
  { id: 'cat_other_exp', code: 'other_expense', name: 'Khác', kind: 'expense' },
  { id: 'cat_salary', code: 'salary', name: 'Lương', kind: 'income' },
  { id: 'cat_other_inc', code: 'other_income', name: 'Thu nhập khác', kind: 'income' },
];

const TODAY = '2026-12-30' as IsoDate;

test('CAPTURE-REGEX-01: hóa đơn nhiệt Highlands Coffee mất dấu tiếng Việt -> đúng tổng tiền, bỏ tiền khách đưa/thối, tách được món', () => {
  const text = [
    'HIGHLANDS COFFEE',
    '123 Nguyen Hue, Quan 1, TP HCM',
    'MST: 0309998888 - Hotline: 19001755',
    'HOA DON BAN HANG',
    'Ngay: 29/12/2026 08:45',
    'Phin Sua Da  2  29.000  58.000',
    'Banh Mi Que  1  19.000  19.000',
    'Tong cong: 77.000 d',
    'Tien khach dua: 100.000 d',
    'Tien thoi: 23.000 d',
    'Cam on quy khach!',
  ].join('\n');

  const raw = parseReceiptRawText({ rawText: text, categories: CATEGORIES, today: TODAY });
  assert.equal(raw.source, 'receipt_image');
  assert.equal(raw.kind, 'expense');
  assert.equal(raw.amountVnd, 77_000);
  assert.equal(raw.occurredOn, '2026-12-29');
  assert.equal(raw.merchantName, 'HIGHLANDS COFFEE');
  assert.equal(raw.categoryId, 'cat_food');
  assert.equal(raw.items?.length, 2);
  assert.deepEqual(raw.items?.[0], { name: 'Phin Sua Da', quantity: 2, lineTotalVnd: 58_000 });
  assert.deepEqual(raw.items?.[1], { name: 'Banh Mi Que', quantity: 1, lineTotalVnd: 19_000 });

  const draft = sanitizeReceiptDraft({
    raw,
    categories: CATEGORIES,
    today: TODAY,
    imageUri: 'file:///hc.jpg',
    engine: 'mlkit_regex',
    usedOfflineFallback: true,
  });
  assert.equal(draft.amount, 77_000);
  assert.equal(draft.itemsTotalVnd, 77_000);
  assert.equal(draft.itemsMismatch, false);
});

test('CAPTURE-REGEX-02: hóa đơn siêu thị có nhãn tổng nằm ở dòng trước số tiền ở dòng sau', () => {
  const text = [
    'HOA DON BAN LE',
    'WINMART+ 45 LE LOI',
    'Ngay 28-12-26 17:10',
    '1. Sua tuoi Vinamilk  35,000',
    '2. Trung ga 10 qua  32,000',
    'TONG THANH TOAN',
    '67,000 VND',
    'So HD: 9988776655',
  ].join('\n');

  const raw = parseReceiptRawText({ rawText: text, categories: CATEGORIES, today: TODAY });
  assert.equal(raw.amountVnd, 67_000);
  assert.equal(raw.occurredOn, '2026-12-28');
  assert.equal(raw.merchantName, 'WINMART+ 45 LE LOI');
  assert.equal(raw.categoryId, 'cat_groceries');
  assert.equal(raw.items?.length, 2);
});

test('CAPTURE-REGEX-03: ảnh chụp màn hình Vietcombank chuyển khoản đi tách đúng số tiền, ngày, mã FT và nội dung', () => {
  const text = [
    'VCB Digibank',
    'Chuyển tiền thành công',
    '150,000 VND',
    'Thời gian: 14:22 - 30/12/2026',
    'Tài khoản nguồn: 0123456789',
    'Tên người thụ hưởng: NGUYEN VAN A',
    'Mã giao dịch: FT263640123456',
    'Nội dung: Tien xang Grab',
  ].join('\n');

  const raw = parseReceiptRawText({ rawText: text, categories: CATEGORIES, today: TODAY });
  assert.equal(raw.source, 'screenshot_image');
  assert.equal(raw.kind, 'expense');
  assert.equal(raw.amountVnd, 150_000);
  assert.equal(raw.occurredOn, '2026-12-30');
  assert.equal(raw.bankRefCode, 'FT263640123456');
  assert.equal(raw.categoryId, 'cat_transport');
  assert.equal(raw.items?.length, 0);
});

test('CAPTURE-REGEX-04: ảnh chụp màn hình nhận lương (+15.000.000đ) nhận diện đúng kind = income', () => {
  const text = [
    'Techcombank',
    'Nhận tiền thành công',
    '+15.000.000 đ',
    'Ngày giao dịch: 25/12/2026',
    'Mã tham chiếu: GD20261225001',
    'Nội dung chuyển tiền: Cong ty tra luong thang 12',
  ].join('\n');

  const raw = parseReceiptRawText({ rawText: text, categories: CATEGORIES, today: TODAY });
  assert.equal(raw.source, 'screenshot_image');
  assert.equal(raw.kind, 'income');
  assert.equal(raw.amountVnd, 15_000_000);
  assert.equal(raw.occurredOn, '2026-12-25');
  assert.equal(raw.categoryId, 'cat_salary');
  assert.equal(raw.bankRefCode, 'GD20261225001');
});

test('CAPTURE-REGEX-05: không nhầm số tài khoản / SĐT / mã số thuế thành số tiền và chặn ngày tương lai', () => {
  const text = [
    'TIEM SUA XE MINH',
    'SDT: 0909123456',
    'STK: 1903456789012',
    'Ngay: 05/01/2027',
    'So tien: 85.000d',
  ].join('\n');

  const raw = parseReceiptRawText({ rawText: text, categories: CATEGORIES, today: TODAY });
  assert.equal(raw.amountVnd, 85_000);
  assert.equal(raw.occurredOn, null); // 2027-01-05 > today bị chặn
  assert.equal(raw.categoryId, 'cat_transport');
});

test('CAPTURE-REGEX-06: đọc được ngày viết dạng "ngày 28 tháng 12" dùng năm của today', () => {
  const text = [
    'EVN TP HCM',
    'Hoa don tien dien ngay 28 thang 12',
    'Tong thanh toan: 420.000 VND',
  ].join('\n');

  const raw = parseReceiptRawText({ rawText: text, categories: CATEGORIES, today: TODAY });
  assert.equal(raw.occurredOn, '2026-12-28');
  assert.equal(raw.amountVnd, 420_000);
  assert.equal(raw.categoryId, 'cat_bills');
});

test('CAPTURE-REGEX-07: tách được dòng giảm giá 10% (50.000đ) và tổng còn lại (444.000đ) trên hóa đơn nhà hàng', () => {
  const text = [
    'QUAN AN HAI SAN',
    'Ngo chien  35.000',
    'Mi xao bo  60.000',
    'Tong: 494.000 d',
    'Giam 10%: 50.000 d',
    'Con lai: 444.000 d',
  ].join('\n');

  const raw = parseReceiptRawText({ rawText: text, categories: CATEGORIES, today: TODAY });
  assert.equal(raw.amountVnd, 444_000);
  assert.equal(raw.discountVnd, 50_000);
});

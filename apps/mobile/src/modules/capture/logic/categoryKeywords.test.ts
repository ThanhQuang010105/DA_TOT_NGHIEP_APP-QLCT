import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { CaptureCategoryOption } from '../types';
import { inferCategoryIdFromText, stripVietnameseDiacritics } from './categoryKeywords';

const CATEGORIES: CaptureCategoryOption[] = [
  { id: 'cat_food', code: 'food', name: 'Ăn uống', kind: 'expense' },
  { id: 'cat_groceries', code: 'groceries', name: 'Đi chợ / Siêu thị', kind: 'expense' },
  { id: 'cat_transport', code: 'transport', name: 'Di chuyển', kind: 'expense' },
  { id: 'cat_bills', code: 'bills', name: 'Hóa đơn', kind: 'expense' },
  { id: 'cat_health', code: 'health', name: 'Sức khỏe', kind: 'expense' },
  { id: 'cat_shopping', code: 'shopping', name: 'Mua sắm', kind: 'expense' },
  { id: 'cat_other_exp', code: 'other_expense', name: 'Khác', kind: 'expense' },
  { id: 'cat_salary', code: 'salary', name: 'Lương', kind: 'income' },
  { id: 'cat_bonus', code: 'bonus', name: 'Thưởng', kind: 'income' },
  { id: 'cat_other_inc', code: 'other_income', name: 'Thu nhập khác', kind: 'income' },
];

test('CAPTURE-KW-01: stripVietnameseDiacritics bỏ sạch dấu thanh, mũ và chữ đ/Đ', () => {
  assert.equal(stripVietnameseDiacritics('  Đổ Xăng   Điện Lực   Phở Bò  '), 'do xang dien luc pho bo');
});

test('CAPTURE-KW-02: ánh xạ đúng các thương hiệu ăn uống, siêu thị, di chuyển, hóa đơn và nhà thuốc kể cả khi OCR mất dấu', () => {
  assert.equal(inferCategoryIdFromText('HIGHLANDS COFFEE PHIN SUA DA', 'expense', CATEGORIES).categoryId, 'cat_food');
  assert.equal(inferCategoryIdFromText('SIEU THI WINMART+ HA NOI', 'expense', CATEGORIES).categoryId, 'cat_groceries');
  assert.equal(inferCategoryIdFromText('PETROLIMEX XANG RON95', 'expense', CATEGORIES).categoryId, 'cat_transport');
  assert.equal(inferCategoryIdFromText('Thanh toan hoa don EVN tien dien', 'expense', CATEGORIES).categoryId, 'cat_bills');
  assert.equal(inferCategoryIdFromText('NHA THUOC LONG CHAU', 'expense', CATEGORIES).categoryId, 'cat_health');
});

test('CAPTURE-KW-03: phân biệt đúng chiều thu nhập (lương/thưởng) và không khớp chéo sang danh mục chi', () => {
  assert.equal(inferCategoryIdFromText('CTY ABC TRA LUONG THANG 12', 'income', CATEGORIES).categoryId, 'cat_salary');
  assert.equal(inferCategoryIdFromText('Hoan tien cashback giao dich', 'income', CATEGORIES).categoryId, 'cat_bonus');
  assert.equal(inferCategoryIdFromText('HIGHLANDS COFFEE', 'income', CATEGORIES).categoryId, null);
});

test('CAPTURE-KW-04: hỗ trợ danh mục tự tạo trong DB có code = null qua tên tiếng Việt', () => {
  const customOnly: CaptureCategoryOption[] = [
    { id: 'u_1', code: null, name: 'Ăn uống hằng ngày', kind: 'expense' },
    { id: 'u_2', code: null, name: 'Đi lại xăng xe', kind: 'expense' },
  ];
  assert.equal(inferCategoryIdFromText('Phuc Long Tea', 'expense', customOnly).categoryId, 'u_1');
  assert.equal(inferCategoryIdFromText('GrabBike', 'expense', customOnly).categoryId, 'u_2');
});

test('CAPTURE-KW-05: cửa hàng lạ không khớp từ khóa trả null để sanitizer fallback về Khác và gắn viền cảnh báo', () => {
  const res = inferCategoryIdFromText('CONG TY TNHH XYZ ABC 123', 'expense', CATEGORIES);
  assert.equal(res.categoryId, null);
  assert.equal(res.matchedKeyword, null);
});

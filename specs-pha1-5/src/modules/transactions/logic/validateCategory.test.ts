import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canQuickChangeCategory, validateCategoryDraft } from './validateCategory';

test('TC-F02-V01: validateCategoryDraft chuẩn hóa tên, nameKey và màu chữ hoa', () => {
  const { errors, value } = validateCategoryDraft({ name: '  Cà   phê ', icon: 'coffee', color: '#f57c00' });
  assert.deepEqual(errors, {});
  assert.deepEqual(value, { name: 'Cà phê', nameKey: 'cà phê', icon: 'coffee', color: '#F57C00' });
});

test('TC-F02-V02: validateCategoryDraft báo lỗi tên trống hoặc vượt 30 ký tự', () => {
  const empty = validateCategoryDraft({ name: '   ', icon: 'coffee', color: '#F57C00' });
  assert.equal(empty.value, null);
  assert.equal(empty.errors.name?.code, 'CATEGORY_NAME_REQUIRED');

  const tooLong = validateCategoryDraft({ name: 'a'.repeat(31), icon: 'coffee', color: '#F57C00' });
  assert.equal(tooLong.value, null);
  assert.equal(tooLong.errors.name?.code, 'CATEGORY_NAME_TOO_LONG');
});

test('TC-F02-V03: validateCategoryDraft báo đồng thời lỗi biểu tượng và màu ngoài bảng chuẩn', () => {
  const { errors, value } = validateCategoryDraft({ name: 'Cà phê', icon: 'rocket', color: '#123456' });
  assert.equal(value, null);
  assert.equal(errors.icon?.code, 'CATEGORY_ICON_INVALID');
  assert.equal(errors.color?.code, 'CATEGORY_COLOR_INVALID');
});

test('TC-F02-V04: canQuickChangeCategory chỉ cho phép expense và income, chặn transfer (AC-F02-11)', () => {
  assert.equal(canQuickChangeCategory('expense'), true);
  assert.equal(canQuickChangeCategory('income'), true);
  assert.equal(canQuickChangeCategory('transfer_out'), false);
  assert.equal(canQuickChangeCategory('transfer_in'), false);
});

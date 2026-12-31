import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  canSubmitTransactionDraft,
  checkExpenseBalanceForForm,
  liveDateMessage,
  normalizeNote,
  normalizeTagList,
  validateTransactionDraft,
} from './validateDraft';
import type { CreateTransactionInput, ValidationContext } from '../types';
import type { IsoDate } from '@/core/types';

type Draft = Omit<CreateTransactionInput, 'id'>;
const baseDraft = (): Draft => ({
  kind: 'expense', amount: 50000, categoryId: 'cat_food', walletId: 'w1',
  occurredOn: '2026-11-26', note: null, tagNames: [],
});
const baseCtx = (): ValidationContext => ({
  today: '2026-11-26' as IsoDate,
  category: { kind: 'expense', archived: false },
  wallet: { archived: false },
});
const codes = (d: Partial<Draft>, c: Partial<ValidationContext> = {}) => {
  const r = validateTransactionDraft({ ...baseDraft(), ...d }, { ...baseCtx(), ...c });
  return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.code]));
};

test('TC-F01-29: không đổi → {}', () => assert.deepEqual(codes({}), {}));
test('TC-F01-30: amount null', () => assert.deepEqual(codes({ amount: null }), { amount: 'AMOUNT_REQUIRED' }));
test('TC-F01-31: amount 0', () => assert.deepEqual(codes({ amount: 0 }), { amount: 'AMOUNT_NOT_POSITIVE' }));
test('TC-F01-32: amount 100000000000', () =>
  assert.deepEqual(codes({ amount: 100000000000 }), { amount: 'AMOUNT_TOO_LARGE' }));
test('TC-F01-33: categoryId null', () => assert.deepEqual(codes({ categoryId: null }), { categoryId: 'CATEGORY_REQUIRED' }));
test('TC-F01-34: hạng mục khác loại', () =>
  assert.deepEqual(codes({}, { category: { kind: 'income', archived: false } }), { categoryId: 'CATEGORY_KIND_MISMATCH' }));
test('TC-F01-35: hạng mục đã lưu trữ', () =>
  assert.deepEqual(codes({}, { category: { kind: 'expense', archived: true } }), { categoryId: 'CATEGORY_ARCHIVED' }));
test('TC-F01-36: hạng mục đã lưu trữ nhưng giữ nguyên khi sửa', () =>
  assert.deepEqual(
    codes({}, { category: { kind: 'expense', archived: true }, existing: { categoryId: 'cat_food', walletId: 'w1' } }),
    {},
  ));
test('TC-F01-37: hạng mục không tìm thấy', () =>
  assert.deepEqual(codes({}, { category: null }), { categoryId: 'CATEGORY_NOT_FOUND' }));
test('TC-F01-38: ví đã lưu trữ', () =>
  assert.deepEqual(codes({}, { wallet: { archived: true } }), { walletId: 'WALLET_ARCHIVED' }));
test('TC-F01-39: ví đã lưu trữ nhưng giữ nguyên khi sửa', () =>
  assert.deepEqual(codes({}, { wallet: { archived: true }, existing: { categoryId: 'cat_food', walletId: 'w1' } }), {}));
test('TC-F01-40: ví không tìm thấy', () => assert.deepEqual(codes({}, { wallet: null }), { walletId: 'WALLET_NOT_FOUND' }));
test('TC-F01-41: walletId null', () => assert.deepEqual(codes({ walletId: null }), { walletId: 'WALLET_REQUIRED' }));
test('TC-F01-42: ngày tương lai', () =>
  assert.deepEqual(codes({ occurredOn: '2026-11-27' }), { occurredOn: 'DATE_IN_FUTURE' }));
test('TC-F01-43: ngày không có thật', () =>
  assert.deepEqual(codes({ occurredOn: '2026-02-30' }), { occurredOn: 'DATE_INVALID' }));
test('TC-F01-44: ghi chú 201 ký tự', () =>
  assert.deepEqual(codes({ note: 'a'.repeat(201) }), { note: 'NOTE_TOO_LONG' }));
test('TC-F01-45: khoảng trắng + 200 ký tự + khoảng trắng hợp lệ', () =>
  assert.deepEqual(codes({ note: ' ' + 'a'.repeat(200) + ' ' }), {}));
test('TC-F01-46: 6 thẻ khác nhau', () =>
  assert.deepEqual(codes({ tagNames: ['a', 'b', 'c', 'd', 'e', 'f'] }), { tagNames: 'TAG_TOO_MANY' }));
test('TC-F01-47: thẻ trùng tính một → còn 3', () => {
  assert.deepEqual(codes({ tagNames: ['a', 'A', 'a', 'b', 'c', '#c'] }), {});
  assert.deepEqual(normalizeTagList(['a', 'A', 'a', 'b', 'c', '#c']).map((x) => x.name), ['a', 'b', 'c']);
});
test('TC-F01-48: bốn trường cùng lỗi', () =>
  assert.deepEqual(codes({ amount: 0, categoryId: null, walletId: null, occurredOn: 'x' }), {
    amount: 'AMOUNT_NOT_POSITIVE',
    categoryId: 'CATEGORY_REQUIRED',
    walletId: 'WALLET_REQUIRED',
    occurredOn: 'DATE_INVALID',
  }));

test('F01-EXTRA-01: thông báo tiếng Việt đi kèm mã lỗi', () => {
  const r = validateTransactionDraft({ ...baseDraft(), amount: null, categoryId: null }, baseCtx());
  assert.equal(r.amount?.message, 'Vui lòng nhập số tiền.');
  assert.equal(r.categoryId?.message, 'Vui lòng chọn danh mục.');
});
test('F01-EXTRA-02: tên thẻ sai được báo bằng mã TAG_NAME_*; ví dụ BR-F01-07 giữ cách viết đầu tiên', () => {
  assert.deepEqual(codes({ tagNames: ['a,b'] }), { tagNames: 'TAG_NAME_INVALID' });
  assert.deepEqual(codes({ tagNames: ['#'] }), { tagNames: 'TAG_NAME_REQUIRED' });
  assert.deepEqual(
    normalizeTagList(['Đi chơi', 'đi chơi', '#Du lịch']).map((x) => x.name),
    ['Đi chơi', 'Du lịch'],
  );
});
test('F01-EXTRA-03: normalizeNote cắt đầu cuối, rỗng thành null', () => {
  assert.equal(normalizeNote('  ăn phở  '), 'ăn phở');
  assert.equal(normalizeNote('   '), null);
  assert.equal(normalizeNote(null), null);
});

test('A1-01: canSubmitTransactionDraft trả true khi đủ trường bắt buộc và số tiền > 0', () => {
  const d = baseDraft();
  assert.equal(canSubmitTransactionDraft(d, '2026-11-26' as IsoDate), true);
});

test('F01-BAL-01: chi vượt quá số dư ví hiện tại khi thêm mới báo insufficient và tính đúng số tiền thiếu', () => {
  const r = checkExpenseBalanceForForm({
    kind: 'expense',
    amount: 444_000,
    walletId: 'w1',
    walletBalance: 300_000,
    editing: false,
  });
  assert.deepEqual(r, { insufficient: true, available: 300_000, shortfall: 144_000 });
});

test('F01-BAL-02: chi bằng đúng số dư (về 0đ) hoặc ghi thu nhập luôn hợp lệ', () => {
  assert.equal(
    checkExpenseBalanceForForm({ kind: 'expense', amount: 300_000, walletId: 'w1', walletBalance: 300_000, editing: false }).insufficient,
    false,
  );
  assert.equal(
    checkExpenseBalanceForForm({ kind: 'income', amount: 1_000_000, walletId: 'w1', walletBalance: 0, editing: false }).insufficient,
    false,
  );
});

test('F01-BAL-03: sửa giao dịch chi trên cùng ví cộng hoàn số tiền gốc trước khi kiểm tra số dư', () => {
  // Ví gốc 500k, đã chi 200k -> còn 300k. Sửa 200k lên 450k vẫn đủ (available = 500k)
  const okEdit = checkExpenseBalanceForForm({
    kind: 'expense',
    amount: 450_000,
    walletId: 'w1',
    walletBalance: 300_000,
    editing: true,
    initialKind: 'expense',
    initialWalletId: 'w1',
    initialAmount: 200_000,
  });
  assert.deepEqual(okEdit, { insufficient: false, available: 500_000, shortfall: 0 });

  // Sửa lên 550k -> vượt 50k -> bị chặn
  const overEdit = checkExpenseBalanceForForm({
    kind: 'expense',
    amount: 550_000,
    walletId: 'w1',
    walletBalance: 300_000,
    editing: true,
    initialKind: 'expense',
    initialWalletId: 'w1',
    initialAmount: 200_000,
  });
  assert.deepEqual(overEdit, { insufficient: true, available: 500_000, shortfall: 50_000 });
});

test('F01-BAL-04: sửa giao dịch chi và đổi sang ví khác kiểm tra trực tiếp số dư ví mới', () => {
  const switched = checkExpenseBalanceForForm({
    kind: 'expense',
    amount: 200_000,
    walletId: 'w2',
    walletBalance: 100_000,
    editing: true,
    initialKind: 'expense',
    initialWalletId: 'w1',
    initialAmount: 200_000,
  });
  assert.deepEqual(switched, { insufficient: true, available: 100_000, shortfall: 100_000 });
});

test('A1-02: canSubmitTransactionDraft trả false khi số tiền null, 0, âm hoặc vượt giới hạn', () => {
  const today = '2026-11-26' as IsoDate;
  assert.equal(canSubmitTransactionDraft({ ...baseDraft(), amount: null }, today), false);
  assert.equal(canSubmitTransactionDraft({ ...baseDraft(), amount: 0 }, today), false);
  assert.equal(canSubmitTransactionDraft({ ...baseDraft(), amount: -1000 }, today), false);
  assert.equal(canSubmitTransactionDraft({ ...baseDraft(), amount: 100_000_000_000 }, today), false);
});

test('A1-03: canSubmitTransactionDraft trả false khi thiếu danh mục hoặc nguồn tiền', () => {
  const today = '2026-11-26' as IsoDate;
  assert.equal(canSubmitTransactionDraft({ ...baseDraft(), categoryId: null }, today), false);
  assert.equal(canSubmitTransactionDraft({ ...baseDraft(), categoryId: '' }, today), false);
  assert.equal(canSubmitTransactionDraft({ ...baseDraft(), walletId: null }, today), false);
  assert.equal(canSubmitTransactionDraft({ ...baseDraft(), walletId: '' }, today), false);
});

test('A1-04: canSubmitTransactionDraft trả false khi ngày giao dịch không hợp lệ hoặc sau hôm nay', () => {
  const today = '2026-11-26' as IsoDate;
  assert.equal(canSubmitTransactionDraft({ ...baseDraft(), occurredOn: 'invalid' }, today), false);
  assert.equal(canSubmitTransactionDraft({ ...baseDraft(), occurredOn: '2026-11-27' }, today), false);
  assert.equal(canSubmitTransactionDraft({ ...baseDraft(), occurredOn: '1999-12-31' }, today), false);
});

test('F01-EXTRA-DATE: liveDateMessage báo ngay lỗi ngày khi đã gõ đủ, im lặng khi đang gõ dở hoặc đúng', () => {
  const today = '2026-11-26' as IsoDate;
  assert.equal(liveDateMessage('12/1', today), undefined);
  assert.equal(liveDateMessage('2026-11-26', today), undefined);
  assert.equal(liveDateMessage('31/02/2026', today), 'Ngày không hợp lệ.');
  assert.equal(liveDateMessage('2026-11-27', today), 'Ngày không được sau hôm nay.');
  assert.equal(liveDateMessage('1999-12-31', today), 'Ngày không được trước 01/01/2000.');
});

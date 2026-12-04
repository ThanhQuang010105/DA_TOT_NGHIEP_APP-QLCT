import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCategoryService } from './categoryService';
import { FIXED_NOW, FakeCategoryRepo, fixedClock, makeCategory } from '@/test-support/fakes';
import type { AppError, Result } from '@/core/types';
import type { CreateCategoryInput, NewCategory } from '../types';

const expenseNames: [string, string, string | null][] = [
  ['cat_food', 'Ăn uống', 'food'],
  ['cat_transport', 'Di chuyển', 'transport'],
  ['cat_housing', 'Nhà ở', 'housing'],
  ['cat_utilities', 'Hóa đơn & tiện ích', 'utilities'],
  ['cat_shopping', 'Mua sắm', 'shopping'],
  ['cat_entertainment', 'Giải trí', 'entertainment'],
  ['cat_health', 'Sức khỏe', 'health'],
  ['cat_education', 'Học tập', 'education'],
  ['cat_gifts', 'Quà tặng & hiếu hỉ', 'gifts'],
  ['cat_other_expense', 'Khác', 'other_expense'],
];
function base(extra: NewCategory[] = []): NewCategory[] {
  return [
    ...expenseNames.map(([id, name, code], i) =>
      makeCategory({ id, name, code, nameKey: name.toLowerCase(), kind: 'expense', sortOrder: i + 1 }),
    ),
    makeCategory({ id: 'cat_salary', name: 'Lương', code: 'salary', nameKey: 'lương', kind: 'income', sortOrder: 1 }),
    makeCategory({ id: 'cat_other_income', name: 'Khác', code: 'other_income', nameKey: 'khác', kind: 'income', sortOrder: 2 }),
    ...extra,
  ];
}
function setup(extra: NewCategory[] = []) {
  const repo = new FakeCategoryRepo(base(extra));
  return { repo, svc: createCategoryService({ repo, clock: fixedClock }) };
}
const errOf = <T,>(r: Result<T>): AppError => {
  assert.equal(r.ok, false);
  return (r as { ok: false; error: AppError }).error;
};
const valOf = <T,>(r: Result<T>): T => {
  assert.equal(r.ok, true, JSON.stringify(r));
  return (r as { ok: true; value: T }).value;
};
const input = (p: Partial<CreateCategoryInput> = {}): CreateCategoryInput => ({
  id: 'c_new', kind: 'expense', name: '  Cà   phê ', icon: 'coffee', color: '#f57c00', ...p,
});
const upd = { name: 'Ăn uống', icon: 'utensils', color: '#F57C00' };
const old = (over: Partial<NewCategory> = {}) =>
  makeCategory({ id: 'cat_old', name: 'Cũ', kind: 'expense', sortOrder: 11, archivedAt: FIXED_NOW, ...over });

test('TC-F02-24: create chuẩn hóa tên, màu; sort_order = 11; dấu thời gian = đồng hồ', async () => {
  const { svc, repo } = setup();
  const c = valOf(await svc.create(input()));
  assert.equal(c.name, 'Cà phê');
  assert.equal(c.color, '#F57C00');
  assert.equal(c.isDefault, false);
  assert.equal(c.code, null);
  assert.equal(c.sortOrder, 11);
  assert.equal(c.archivedAt, null);
  assert.equal(c.createdAt, FIXED_NOW);
  assert.equal(c.updatedAt, FIXED_NOW);
  assert.equal(repo.insertCalls[0].nameKey, 'cà phê');
});
test('TC-F02-25: create chi "ĂN  UỐNG" → CATEGORY_NAME_TAKEN, insert không gọi', async () => {
  const { svc, repo } = setup();
  const e = errOf(await svc.create(input({ name: 'ĂN  UỐNG' })));
  assert.equal(e.code, 'VALIDATION_FAILED');
  assert.equal(e.fields?.name.code, 'CATEGORY_NAME_TAKEN');
  assert.equal(e.fields?.name.message, 'Đã có danh mục tên này.');
  assert.equal(repo.insertCalls.length, 0);
});
test('TC-F02-26: create thu "Ăn uống" → ok (khác loại)', async () => {
  const { svc } = setup();
  assert.equal((await svc.create(input({ kind: 'income', name: 'Ăn uống' }))).ok, true);
});
test('TC-F02-27: create name rỗng', async () => {
  const { svc } = setup();
  assert.equal(errOf(await svc.create(input({ name: '' }))).fields?.name.code, 'CATEGORY_NAME_REQUIRED');
});
test('TC-F02-28: icon và color sai cùng lúc', async () => {
  const { svc } = setup();
  const e = errOf(await svc.create(input({ icon: 'rocket', color: '#123456' })));
  assert.equal(e.fields?.icon.code, 'CATEGORY_ICON_INVALID');
  assert.equal(e.fields?.color.code, 'CATEGORY_COLOR_INVALID');
});
test('TC-F02-29: create khi đã có 50 hạng mục → CATEGORY_LIMIT', async () => {
  const { svc, repo } = setup();
  repo.countActiveOverride = 50;
  const e = errOf(await svc.create(input()));
  assert.equal(e.code, 'CATEGORY_LIMIT');
  assert.equal(e.message, 'Mỗi loại tối đa 50 danh mục. Hãy lưu trữ bớt danh mục không dùng.');
});
test("TC-F02-30: repo insert trả 'duplicate' → ok với bản đã có", async () => {
  const { svc, repo } = setup();
  repo.forceDuplicate = true;
  assert.equal(valOf(await svc.create(input())).id, 'c_new');
  // bấm lưu hai lần thật: id đã có thì không báo trùng tên với chính nó
  const { svc: svc2 } = setup();
  valOf(await svc2.create(input()));
  assert.equal((await svc2.create(input())).ok, true);
});
test("TC-F02-31: update 'ăn uống' (trùng chính nó) → ok", async () => {
  const { svc } = setup();
  assert.equal((await svc.update('cat_food', { ...upd, name: 'ăn uống' })).ok, true);
});
test('TC-F02-32: update trùng tên hạng mục khác → CATEGORY_NAME_TAKEN', async () => {
  const { svc } = setup();
  assert.equal(errOf(await svc.update('cat_food', { ...upd, name: 'Di chuyển' })).fields?.name.code, 'CATEGORY_NAME_TAKEN');
});
test('TC-F02-33: update hạng mục đã lưu trữ → CATEGORY_ARCHIVED_READONLY', async () => {
  const { svc } = setup([old()]);
  const e = errOf(await svc.update('cat_old', upd));
  assert.equal(e.code, 'CATEGORY_ARCHIVED_READONLY');
  assert.equal(e.message, 'Hãy khôi phục danh mục trước khi sửa.');
});
test('TC-F02-34: update id không có → CATEGORY_NOT_FOUND', async () => {
  const { svc } = setup();
  assert.equal(errOf(await svc.update('khong_co', upd)).code, 'CATEGORY_NOT_FOUND');
});
test('TC-F02-35: archive cat_entertainment', async () => {
  const { svc } = setup();
  assert.equal(valOf(await svc.archive('cat_entertainment')).archivedAt, FIXED_NOW);
});
test('TC-F02-36: archive hạng mục Khác (chi và thu) → CATEGORY_PROTECTED', async () => {
  const { svc } = setup();
  for (const id of ['cat_other_expense', 'cat_other_income']) {
    const e = errOf(await svc.archive(id));
    assert.equal(e.code, 'CATEGORY_PROTECTED');
    assert.equal(e.message, 'Không thể lưu trữ danh mục này.');
  }
});
test('TC-F02-37: archive hạng mục đã lưu trữ → ok, archived_at giữ giá trị cũ', async () => {
  const { svc } = setup([old({ archivedAt: '2026-01-01T00:00:00.000Z' as never })]);
  assert.equal(valOf(await svc.archive('cat_old')).archivedAt, '2026-01-01T00:00:00.000Z');
});
test('TC-F02-38: restore khi có hạng mục đang dùng trùng name_key → CATEGORY_RESTORE_CONFLICT', async () => {
  const { svc } = setup([old({ name: 'Giải trí', nameKey: 'giải trí' })]);
  assert.equal(errOf(await svc.restore('cat_old')).code, 'CATEGORY_RESTORE_CONFLICT');
});
test('TC-F02-39: restore bình thường → archived_at = null', async () => {
  const { svc } = setup([old()]);
  assert.equal(valOf(await svc.restore('cat_old')).archivedAt, null);
});
test('TC-F02-40: list expense, mặc định và includeArchived', async () => {
  const { svc } = setup([old()]);
  const active = await svc.list('expense');
  assert.deepEqual(active.map((c) => c.id), expenseNames.map(([id]) => id));
  assert.equal(active.length, 10);
  const all = await svc.list('expense', { includeArchived: true });
  assert.equal(all.length, 11);
  assert.equal(all[10].id, 'cat_old');
});

test('F02-EXTRA-01: get trả hạng mục hoặc CATEGORY_NOT_FOUND', async () => {
  const { svc } = setup();
  assert.equal(valOf(await svc.get('cat_food')).name, 'Ăn uống');
  const e = errOf(await svc.get('khong_co'));
  assert.equal(e.code, 'CATEGORY_NOT_FOUND');
  assert.equal(e.message, 'Danh mục không còn tồn tại.');
});
test('F02-EXTRA-02: đổi tên hạng mục mặc định "Khác" được phép nhưng vẫn không lưu trữ được (bảo vệ theo code)', async () => {
  const { svc } = setup();
  assert.equal((await svc.update('cat_other_expense', { ...upd, name: 'Linh tinh' })).ok, true);
  assert.equal(errOf(await svc.archive('cat_other_expense')).code, 'CATEGORY_PROTECTED');
});
test('F02-EXTRA-03: khôi phục khi đã đủ 50 hạng mục vẫn được (giới hạn chỉ chặn thêm mới)', async () => {
  const { svc, repo } = setup([old()]);
  repo.countActiveOverride = 50;
  assert.equal((await svc.restore('cat_old')).ok, true);
});

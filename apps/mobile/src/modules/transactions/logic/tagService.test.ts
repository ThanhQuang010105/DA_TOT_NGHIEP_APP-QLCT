import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTagService } from './tagService';
import { FIXED_NOW, FakeTagRepo, clockAt, type FakeTagRow } from '@/test-support/fakes';
import type { AppError, Result } from '@/core/types';

const tag = (id: string, name: string, usageCount: number): FakeTagRow => ({
  id, name, nameKey: name.toLowerCase(), createdAt: FIXED_NOW, usageCount,
});
const setup = (extra: FakeTagRow[] = []) => {
  const repo = new FakeTagRepo([tag('g_choi', 'đi chơi', 3), tag('g_lam', 'đi làm', 1), tag('g_dl', 'du lịch', 1), ...extra]);
  return { repo, svc: createTagService({ repo }) };
};
const errOf = <T,>(r: Result<T>): AppError => {
  assert.equal(r.ok, false);
  return (r as { ok: false; error: AppError }).error;
};
const valOf = <T,>(r: Result<T>): T => {
  assert.equal(r.ok, true, JSON.stringify(r));
  return (r as { ok: true; value: T }).value;
};
const names = (l: { name: string }[]) => l.map((t) => t.name);

test('TC-F02-41: list theo thứ tự tiếng Việt, không theo thứ tự SQL', async () => {
  const { svc } = setup();
  assert.deepEqual(names(await svc.list()), ['du lịch', 'đi chơi', 'đi làm']);
});
test("TC-F02-42: search('đi') → đi chơi (3), đi làm (1)", async () => {
  const { svc } = setup();
  const r = await svc.search('đi');
  assert.deepEqual(r.map((t) => [t.name, t.usageCount]), [['đi chơi', 3], ['đi làm', 1]]);
});
test("TC-F02-43: search('') → tối đa 8, đi chơi trước, rồi du lịch và đi làm", async () => {
  const many = Array.from({ length: 10 }, (_, i) => tag(`x${i}`, `thẻ ${String.fromCharCode(97 + i)}`, 0));
  const { svc } = setup(many);
  const r = await svc.search('');
  assert.equal(r.length, 8);
  assert.deepEqual(names(r).slice(0, 3), ['đi chơi', 'du lịch', 'đi làm']);
  const { svc: small } = setup();
  assert.deepEqual(names(await small.search('')), ['đi chơi', 'du lịch', 'đi làm']);
});
test("TC-F02-44: search('đi', ['đi chơi']) → chỉ đi làm", async () => {
  const { svc } = setup();
  assert.deepEqual(names(await svc.search('đi', ['đi chơi'])), ['đi làm']);
});
test("TC-F02-45: search('  ĐI ') giống search('đi')", async () => {
  const { svc } = setup();
  assert.deepEqual(await svc.search('  ĐI '), await svc.search('đi'));
});
test("TC-F02-46: rename 'đi làm' thành 'Đi Chơi' → TAG_NAME_TAKEN", async () => {
  const { svc } = setup();
  const e = errOf(await svc.rename('g_lam', 'Đi Chơi'));
  assert.equal(e.code, 'TAG_NAME_TAKEN');
  assert.equal(e.message, 'Nhãn này đã tồn tại.');
});
test("TC-F02-47: rename 'đi chơi' thành 'Đi chơi' → ok", async () => {
  const { svc, repo } = setup();
  const t = valOf(await svc.rename('g_choi', 'Đi chơi'));
  assert.equal(t.name, 'Đi chơi');
  assert.equal(repo.rows.find((r) => r.id === 'g_choi')!.nameKey, 'đi chơi');
});
test("TC-F02-48: rename '#  ' → TAG_NAME_REQUIRED", async () => {
  const { svc } = setup();
  assert.equal(errOf(await svc.rename('g_choi', '#  ')).code, 'TAG_NAME_REQUIRED');
});
test('TC-F02-49: rename id không có → TAG_NOT_FOUND', async () => {
  const { svc } = setup();
  const e = errOf(await svc.rename('khong_co', 'x'));
  assert.equal(e.code, 'TAG_NOT_FOUND');
  assert.equal(e.message, 'Nhãn không còn tồn tại.');
});
test("TC-F02-50: remove 'đi chơi' → detachedFrom = 3, repo.remove gọi 1 lần", async () => {
  const { svc, repo } = setup();
  assert.deepEqual(valOf(await svc.remove('g_choi')), { detachedFrom: 3 });
  assert.deepEqual(repo.removeCalls, ['g_choi']);
});
test('TC-F02-51: remove id không có → TAG_NOT_FOUND', async () => {
  const { svc } = setup();
  assert.equal(errOf(await svc.remove('khong_co')).code, 'TAG_NOT_FOUND');
});
test('F02-EXTRA-04: rename tên quá dài và tên chứa dấu phẩy', async () => {
  const { svc } = setup();
  assert.equal(errOf(await svc.rename('g_choi', 'a'.repeat(21))).code, 'TAG_NAME_TOO_LONG');
  assert.equal(errOf(await svc.rename('g_choi', 'a,b')).code, 'TAG_NAME_INVALID');
});
test('F02-EXTRA-05: rename truyền updatedAt từ clock để đồng bộ LWW', async () => {
  const later = '2026-11-28T05:00:00.000Z';
  const repo = new FakeTagRepo([tag('g_choi', 'đi chơi', 2)]);
  const svc = createTagService({ repo, clock: clockAt(later) });
  valOf(await svc.rename('g_choi', 'Đi chơi'));
  assert.equal(repo.renameCalls.length, 1);
  assert.equal(repo.renameCalls[0].updatedAt, later);
});

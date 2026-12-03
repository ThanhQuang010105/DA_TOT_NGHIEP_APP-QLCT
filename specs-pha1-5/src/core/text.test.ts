import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  compareNamesVi,
  normalizeDisplayName,
  normalizeNameKey,
  normalizeTagName,
  validateCategoryName,
  validateTagName,
} from './text';

const a = (n: number) => 'a'.repeat(n);

test('TC-F02-01: normalizeDisplayName', () => assert.equal(normalizeDisplayName('  Ăn   uống  '), 'Ăn uống'));
test('TC-F02-02: normalizeNameKey', () => assert.equal(normalizeNameKey('  Ăn   Uống '), 'ăn uống'));
test('TC-F02-03: normalizeNameKey ĐI CHƠI', () => assert.equal(normalizeNameKey('ĐI CHƠI'), 'đi chơi'));
test('TC-F02-04: normalizeNameKey NFD bằng NFC', () => {
  const nfc = 'Ăn uống';
  const nfd = nfc.normalize('NFD');
  assert.notEqual(nfd, nfc); // đảm bảo test thật sự dùng dạng NFD
  assert.equal(normalizeNameKey(nfd), normalizeNameKey(nfc));
});
test('TC-F02-05: normalizeTagName "#đi chơi "', () => assert.equal(normalizeTagName('#đi chơi '), 'đi chơi'));
test('TC-F02-06: normalizeTagName "##  Du   lịch"', () => assert.equal(normalizeTagName('##  Du   lịch'), 'Du lịch'));
test('TC-F02-07: normalizeTagName "###"', () => assert.equal(normalizeTagName('###'), ''));
test('TC-F02-08: validateTagName "#"', () => assert.equal(validateTagName('#'), 'TAG_NAME_REQUIRED'));
test('TC-F02-09: validateTagName 21 ký tự', () => assert.equal(validateTagName(a(21)), 'TAG_NAME_TOO_LONG'));
test('TC-F02-10: validateTagName "a,b"', () => assert.equal(validateTagName('a,b'), 'TAG_NAME_INVALID'));
test('TC-F02-11: validateTagName "a#b"', () => assert.equal(validateTagName('a#b'), 'TAG_NAME_INVALID'));
test('TC-F02-12: validateTagName 20 ký tự', () => assert.equal(validateTagName(a(20)), null));
test('TC-F02-13: validateCategoryName ""', () => assert.equal(validateCategoryName(''), 'CATEGORY_NAME_REQUIRED'));
test('TC-F02-14: validateCategoryName "   "', () => assert.equal(validateCategoryName('   '), 'CATEGORY_NAME_REQUIRED'));
test('TC-F02-15: validateCategoryName 30 ký tự', () => assert.equal(validateCategoryName(a(30)), null));
test('TC-F02-16: validateCategoryName 31 ký tự', () => assert.equal(validateCategoryName(a(31)), 'CATEGORY_NAME_TOO_LONG'));
test('TC-F02-17: sắp xếp bằng compareNamesVi', () => {
  const sorted = ['Đi chơi', 'du lịch', 'Ăn vặt', 'Ăn uống'].sort(compareNamesVi);
  assert.deepEqual(sorted, ['Ăn uống', 'Ăn vặt', 'du lịch', 'Đi chơi']);
});

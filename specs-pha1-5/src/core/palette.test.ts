import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { COLOR_PALETTE, ICON_KEYS, isValidIconKey, normalizeColor } from './palette';

test("TC-F02-18: isValidIconKey('coffee')", () => assert.equal(isValidIconKey('coffee'), true));
test("TC-F02-19: isValidIconKey('rocket')", () => assert.equal(isValidIconKey('rocket'), false));
test("TC-F02-20: normalizeColor('#f57c00')", () => assert.equal(normalizeColor('#f57c00'), '#F57C00'));
test("TC-F02-21: normalizeColor('#123456')", () => assert.equal(normalizeColor('#123456'), null));
test('TC-F02-22: ICON_KEYS 27, COLOR_PALETTE 15', () => {
  assert.equal(ICON_KEYS.length, 27);
  assert.equal(COLOR_PALETTE.length, 15);
});

test('TC-F02-23: icon và màu của 16 hạng mục mặc định thuộc ICON_KEYS và COLOR_PALETTE', () => {
  const sql = readFileSync(join(__dirname, '../../docs/specs/migrations/0001_init.sql'), 'utf8');
  // ('cat_x', 'code', 'Tên', 'name_key', 'kind', 'icon', '#COLOR', 1, ...
  const re = /\('cat_\w+',\s*'[^']*',\s*'[^']*',\s*'[^']*',\s*'(?:expense|income)',\s*'([^']+)',\s*'(#[0-9A-Fa-f]{6})'/g;
  const rows = [...sql.matchAll(re)];
  assert.equal(rows.length, 16);
  const colors = COLOR_PALETTE.map((c) => c.toLowerCase());
  for (const [, icon, color] of rows) {
    assert.ok(isValidIconKey(icon), `icon ${icon}`);
    assert.ok(colors.includes(color.toLowerCase()), `màu ${color}`);
  }
});

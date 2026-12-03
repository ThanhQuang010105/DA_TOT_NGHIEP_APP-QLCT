import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkSources, extractImports, findModuleCycles, type SourceFile } from './boundaries';

const run = (path: string, content: string, extra: SourceFile[] = []) =>
  checkSources([{ path, content }, ...extra]);
const rules = (v: { rule: string }[]) => v.map((x) => x.rule.split(' ')[0]);

// --- Hợp lệ --------------------------------------------------------------

test('BOUNDARY-OK-01 import hợp lệ của từng tầng không báo lỗi', () => {
  const ok: SourceFile[] = [
    { path: 'src/core/money.ts', content: `import { x } from './types';` },
    { path: 'src/infra/db.ts', content: `import { Vnd } from '@/core/types'; import * as S from 'expo-sqlite';` },
    { path: 'src/modules/wallets/types.ts', content: `import type { Vnd } from '@/core/types';` },
    { path: 'src/modules/wallets/data/walletRepo.ts', content: `import type { WalletRepo } from '../types'; import { db } from '@/infra/db'; import { v } from '@/core/money';` },
    { path: 'src/modules/wallets/logic/walletService.ts', content: `import { createWalletRepo } from '../data/walletRepo'; import type { Wallet } from '../types'; import { v } from '@/core/money';` },
    { path: 'src/modules/wallets/ui/WalletList.tsx', content: `import React from 'react'; import { svc } from '../logic/walletService'; import { Button } from '@/shared/Button'; import { t } from '@/core/i18n/vi';` },
    { path: 'src/modules/wallets/index.ts', content: `export * from './types'; export { createWalletService } from './logic/walletService'; export { createWalletRepo } from './data/walletRepo';` },
    { path: 'src/modules/transactions/logic/txService.ts', content: `import type { WalletsApi } from '@/modules/wallets';` },
    { path: 'src/modules/transactions/ui/Form.tsx', content: `import { WalletPicker } from '@/modules/wallets';` },
    { path: 'src/config/composition.ts', content: `import { openDb } from '@/infra/db'; import { createWalletRepo } from '@/modules/wallets';` },
    { path: 'app/index.tsx', content: `import { WalletList } from '@/modules/wallets'; import { Button } from '@/shared/Button';` },
  ];
  assert.deepEqual(checkSources(ok), []);
});

// --- 8 luật --------------------------------------------------------------

test('BOUNDARY-R1 core import infra, module hoặc thư viện ngoài bị báo', () => {
  assert.deepEqual(rules(run('src/core/a.ts', `import { db } from '@/infra/db';`)), ['R1']);
  assert.deepEqual(rules(run('src/core/a.ts', `import x from '@/modules/wallets';`)), ['R1']);
  assert.deepEqual(rules(run('src/core/a.ts', `import x from 'lodash';`)), ['R1']);
});

test('BOUNDARY-R2 infra import module hoặc shared bị báo', () => {
  assert.deepEqual(rules(run('src/infra/a.ts', `import x from '@/modules/wallets';`)), ['R2']);
  assert.deepEqual(rules(run('src/infra/a.ts', `import x from '@/shared/Button';`)), ['R2']);
});

test('BOUNDARY-R3 ui import data hoặc infra bị báo; ui import module khác qua index thì được', () => {
  assert.deepEqual(rules(run('src/modules/wallets/ui/A.tsx', `import r from '../data/walletRepo';`)), ['R3']);
  assert.deepEqual(rules(run('src/modules/wallets/ui/A.tsx', `import d from '@/infra/db';`)), ['R3']);
});

test('BOUNDARY-R4 logic import ui, infra, React bị báo', () => {
  const p = 'src/modules/wallets/logic/s.ts';
  assert.deepEqual(rules(run(p, `import A from '../ui/A';`)), ['R4']);
  assert.deepEqual(rules(run(p, `import d from '@/infra/db';`)), ['R4']);
  assert.deepEqual(rules(run(p, `import React from 'react';`)), ['R4']);
  assert.deepEqual(rules(run(p, `import { useState } from 'react-native';`)), ['R4']);
});

test('BOUNDARY-R5 data import logic hoặc ui bị báo', () => {
  const p = 'src/modules/wallets/data/r.ts';
  assert.deepEqual(rules(run(p, `import s from '../logic/walletService';`)), ['R5']);
  assert.deepEqual(rules(run(p, `import A from '../ui/A';`)), ['R5']);
});

test('BOUNDARY-R6 import sâu vào module khác bị báo (alias và tương đối)', () => {
  const v1 = run('src/modules/transactions/logic/s.ts', `import x from '@/modules/wallets/logic/walletService';`);
  assert.ok(rules(v1).includes('R6'));
  const v2 = run('src/modules/transactions/logic/s.ts', `import x from '../../wallets/logic/walletService';`);
  assert.ok(rules(v2).includes('R6'));
  assert.ok(rules(v2).includes('R8'));
  const v3 = run('app/x.tsx', `import x from '@/modules/wallets/ui/List';`);
  assert.ok(rules(v3).includes('R6'));
});

test('BOUNDARY-R7 vòng phụ thuộc giữa module bị báo', () => {
  const v = checkSources([
    { path: 'src/modules/wallets/logic/a.ts', content: `import x from '@/modules/transactions';` },
    { path: 'src/modules/transactions/logic/b.ts', content: `import y from '@/modules/wallets';` },
  ]);
  assert.ok(rules(v).includes('R7'));
  assert.deepEqual(findModuleCycles(new Map([['a', new Set(['b'])], ['b', new Set(['c'])], ['c', new Set<string>()]])), []);
});

test('BOUNDARY-R8 import tương đối vượt ranh giới bị báo', () => {
  assert.ok(rules(run('src/modules/wallets/logic/s.ts', `import m from '../../../core/money';`)).includes('R8'));
  assert.ok(rules(run('src/infra/db.ts', `import m from '../core/types';`)).includes('R8'));
  assert.deepEqual(rules(run('src/modules/wallets/logic/s.ts', `import m from './helper';`)), []);
});

// --- Cấm đọc giờ / ngẫu nhiên ---------------------------------------------

test('BOUNDARY-T1 new Date(), Date.now(), Math.random() bị cấm ở core và logic', () => {
  assert.deepEqual(rules(run('src/core/date.ts', `const d = new Date(2026, 1, 1);`)), ['T1']);
  assert.deepEqual(rules(run('src/modules/budgets/logic/s.ts', `const t = Date.now();`)), ['T1']);
  assert.deepEqual(rules(run('src/modules/budgets/logic/s.ts', `const t = Math.random();`)), ['T1']);
});

test('BOUNDARY-T1 được phép ở infra, data, tệp test, chú thích và chuỗi', () => {
  assert.deepEqual(run('src/infra/clock.ts', `export const now = () => new Date();`), []);
  assert.deepEqual(run('src/modules/wallets/data/r.ts', `const t = Date.now();`), []);
  assert.deepEqual(run('src/core/date.test.ts', `import { test } from 'node:test'; const t = new Date();`), []);
  assert.deepEqual(run('src/core/date.ts', `// không dùng new Date() ở đây\n/* Date.now() */ const s = "new Date(";`), []);
  assert.deepEqual(run('src/core/date.ts', `const ms = Date.UTC(2026, 0, 1);`), []);
});

// --- Trình đọc import ------------------------------------------------------

test('BOUNDARY-PARSE đọc đủ các dạng import và bỏ qua chú thích', () => {
  const src = `
    import a from 'a';
    import type { B } from "b";
    import { c,
      d } from '@/core/c';
    import 'side-effect';
    export * from './e';
    export { f } from './f';
    const g = await import('g');
    const h = require('h');
    // import z from 'zzz';
    /* import y from 'yyy'; */
  `;
  assert.deepEqual(extractImports(src).sort(), ['./e', './f', '@/core/c', 'a', 'b', 'g', 'h', 'side-effect']);
});

test('BOUNDARY-TST-05 test-support chỉ test được import; test-support được import mã thật', () => {
  assert.deepEqual(run('src/infra/a.test.ts', `import { x } from '@/test-support/sqlite';`), []);
  assert.deepEqual(run('src/test-support/sqlite.ts', `import { r } from '@/infra/migrate'; import m from '@/modules/wallets';`), []);
  assert.deepEqual(rules(run('src/infra/a.ts', `import { x } from '@/test-support/sqlite';`)), ['REQ-TST-05']);
  assert.deepEqual(rules(run('app/a.tsx', `import { x } from '@/test-support/fakes';`)), ['REQ-TST-05']);
});

test('BOUNDARY-UI-ENTRY chỉ app/ và ui của module khác được import cổng @/modules/<tên>/ui', () => {
  assert.deepEqual(run('app/a.tsx', `import { X } from '@/modules/wallets/ui';`), []);
  assert.deepEqual(run('src/modules/budgets/ui/B.tsx', `import { X } from '@/modules/transactions/ui';`), []);
  assert.ok(rules(run('src/modules/budgets/logic/s.ts', `import { X } from '@/modules/transactions/ui';`)).includes('R6'));
  assert.ok(rules(run('src/modules/budgets/ui/B.tsx', `import { X } from '@/modules/transactions/ui/CategoryPicker';`)).includes('R6'));
  assert.deepEqual(run('src/config/c.ts', `import type { X } from '@/modules/wallets/ui';`), []);
  assert.ok(rules(run('src/infra/c.ts', `import { X } from '@/modules/wallets/ui';`)).length > 0);
});

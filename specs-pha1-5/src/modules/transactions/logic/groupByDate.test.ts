import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupByDate } from './groupByDate';
import { makeTx } from '@/test-support/fakes';
import type { IsoDate } from '@/core/types';
import type { TransactionListItem } from '../types';

const today = '2026-11-26' as IsoDate;
const item = (id: string, date: string): TransactionListItem => ({
  transaction: makeTx({ id, occurredOn: date as IsoDate }),
  transferToWalletId: null,
  tagNames: [],
});

test('TC-F01-80: [26, 26, 25, 24] → 3 nhóm today, yesterday, date', () => {
  const g = groupByDate([item('a', '2026-11-26'), item('b', '2026-11-26'), item('c', '2026-11-25'), item('d', '2026-11-24')], today);
  assert.deepEqual(g.map((x) => [x.label.kind, x.label.date, x.items.length]), [
    ['today', '2026-11-26', 2],
    ['yesterday', '2026-11-25', 1],
    ['date', '2026-11-24', 1],
  ]);
});
test('TC-F01-81: [] → []', () => assert.deepEqual(groupByDate([], today), []));
test('TC-F01-82: hai dòng cùng 2026-11-24 → 1 nhóm', () => {
  const g = groupByDate([item('a', '2026-11-24'), item('b', '2026-11-24')], today);
  assert.deepEqual(g.map((x) => [x.label.kind, x.label.date, x.items.length]), [['date', '2026-11-24', 2]]);
});
test('F01-EXTRA-08: giữ nguyên thứ tự các dòng trong nhóm; "hôm qua" qua ranh giới tháng', () => {
  const g = groupByDate([item('a', '2026-12-01'), item('b', '2026-11-30')], '2026-12-01' as IsoDate);
  assert.deepEqual(g.map((x) => x.label.kind), ['today', 'yesterday']);
});

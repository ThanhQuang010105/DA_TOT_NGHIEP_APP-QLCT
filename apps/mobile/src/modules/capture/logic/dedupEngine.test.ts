import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vnd, type IsoDate, type IsoTimestamp } from '@/core/types';
import {
  findBestDuplicateMatch,
  findLevel1TextDuplicate,
  planDuplicateMerge,
  scoreDuplicateCandidate,
  type DedupCandidate,
  type DedupIncoming,
} from './dedupEngine';

const makeCandidate = (patch: Partial<DedupCandidate> = {}): DedupCandidate => ({
  id: 'tx_1',
  kind: 'expense',
  amount: vnd(55_000),
  occurredOn: '2026-12-30' as IsoDate,
  note: 'VCB GD mua hang FT263640999',
  source: 'notification',
  createdAt: '2026-12-30T08:00:00.000Z' as IsoTimestamp,
  walletId: 'w_1',
  categoryId: 'cat_other',
  ...patch,
});

const makeIncoming = (patch: Partial<DedupIncoming> = {}): DedupIncoming => ({
  kind: 'expense',
  amount: vnd(55_000),
  occurredOn: '2026-12-30' as IsoDate,
  note: 'Highlands Coffee · Phin Sữa Đá',
  categoryId: 'cat_food',
  source: 'ocr',
  createdAt: '2026-12-30T08:05:00.000Z' as IsoTimestamp,
  ...patch,
});

test('CAPTURE-DEDUP-01: trùng bankRefCode chấm điểm tuyệt đối 1.00', () => {
  const existing = makeCandidate({ note: 'Thanh toan FT263640999' });
  const incoming = makeIncoming({ bankRefCode: 'FT263640999', createdAt: '2026-12-30T14:00:00.000Z' as IsoTimestamp });
  const match = scoreDuplicateCandidate(existing, incoming);
  assert.ok(match);
  assert.equal(match.score, 1.0);
  assert.equal(match.reason, 'bank_ref_exact');
});

test('CAPTURE-DEDUP-02: cùng số tiền trong cửa sổ <= 15 phút chấm điểm 0.90', () => {
  const match = scoreDuplicateCandidate(makeCandidate(), makeIncoming());
  assert.ok(match);
  assert.equal(match.score, 0.9);
  assert.equal(match.reason, 'same_amount_time_window');
});

test('CAPTURE-DEDUP-03: chụp hóa đơn giấy muộn 1 ngày (±24h) so với thông báo ngân hàng vẫn bắt trùng (>= 0.70)', () => {
  const existing = makeCandidate({ occurredOn: '2026-12-29' as IsoDate, createdAt: '2026-12-29T19:00:00.000Z' as IsoTimestamp });
  const incoming = makeIncoming({ occurredOn: '2026-12-30' as IsoDate, createdAt: '2026-12-30T09:00:00.000Z' as IsoTimestamp });
  const match = scoreDuplicateCandidate(existing, incoming);
  assert.ok(match);
  assert.equal(match.score, 0.74);
});

test('CAPTURE-DEDUP-04: khác số tiền, khác chiều thu/chi hoặc lệch quá 2 ngày không bị bắt nhầm', () => {
  assert.equal(scoreDuplicateCandidate(makeCandidate({ amount: vnd(60_000) }), makeIncoming()), null);
  assert.equal(scoreDuplicateCandidate(makeCandidate({ kind: 'income' }), makeIncoming()), null);
  assert.equal(scoreDuplicateCandidate(makeCandidate({ occurredOn: '2026-12-27' as IsoDate }), makeIncoming()), null);
});

test('CAPTURE-DEDUP-05: findBestDuplicateMatch chọn ứng viên điểm cao nhất trong nhiều giao dịch', () => {
  const weak = makeCandidate({ id: 'tx_old', occurredOn: '2026-12-29' as IsoDate, note: 'Chi tieu khac' });
  const strong = makeCandidate({ id: 'tx_exact', note: 'Highlands FT263640999' });
  const best = findBestDuplicateMatch([weak, strong], makeIncoming({ bankRefCode: 'FT263640999' }));
  assert.ok(best);
  assert.equal(best.existing.id, 'tx_exact');
  assert.equal(best.score, 1.0);
});

test('CAPTURE-DEDUP-06: planDuplicateMerge ưu tiên ngày/tiền từ Thông báo, lấy tên quán/món & danh mục cụ thể từ OCR', () => {
  const existing = makeCandidate({
    occurredOn: '2026-12-29' as IsoDate,
    note: 'VCB Tru tien FT263640999',
    categoryId: 'cat_other',
    source: 'notification',
  });
  const incoming = makeIncoming({
    occurredOn: '2026-12-30' as IsoDate,
    note: 'Highlands Coffee · Phin Sữa Đá',
    categoryId: 'cat_food',
    source: 'ocr',
  });

  const plan = planDuplicateMerge(existing, incoming, ['cat_other']);
  assert.equal(plan.amount, 55_000);
  assert.equal(plan.occurredOn, '2026-12-29'); // giữ ngày chuẩn của thông báo ngân hàng
  assert.equal(plan.categoryId, 'cat_food'); // nâng cấp từ 'cat_other' sang 'cat_food'
  assert.equal(plan.note, 'Highlands Coffee · Phin Sữa Đá (FT263640999)');
  assert.equal(plan.keepReceiptFromIncoming, true);
});

test('F08-DEDUP-01: findLevel1TextDuplicate bắt trùng cùng số tiền, cùng loại, lệch <= 1 ngày (ưu tiên đúng ngày)', () => {
  const c1 = makeCandidate({ id: 'd_prev', occurredOn: '2026-12-29' as IsoDate, amount: vnd(45_000), kind: 'expense' });
  const c2 = makeCandidate({ id: 'd_same', occurredOn: '2026-12-30' as IsoDate, amount: vnd(45_000), kind: 'expense' });
  const hit = findLevel1TextDuplicate([c1, c2], { kind: 'expense', amount: vnd(45_000), occurredOn: '2026-12-30' as IsoDate });
  assert.equal(hit?.id, 'd_same');
  assert.equal(
    findLevel1TextDuplicate([c1], { kind: 'income', amount: vnd(45_000), occurredOn: '2026-12-30' as IsoDate }),
    null,
  );
  assert.equal(
    findLevel1TextDuplicate([c1], { kind: 'expense', amount: vnd(45_000), occurredOn: '2026-12-31' as IsoDate }),
    null,
  );
});

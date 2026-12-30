import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractGroundedAmounts, isAmountGrounded } from './groundAmount';

test('F08-GROUND-01: nhận diện đầy đủ cách viết tắt tiền tệ Việt Nam', () => {
  assert.ok(isAmountGrounded(45_000, ['trưa nay ăn cơm tấm 45k']));
  assert.ok(isAmountGrounded(30_000, ['cà phê 30 nghìn với gửi xe 5 ngàn']));
  assert.ok(isAmountGrounded(5_000, ['cà phê 30 nghìn với gửi xe 5 ngàn']));
  assert.ok(isAmountGrounded(1_500_000, ['mua giày 1tr5']));
  assert.ok(isAmountGrounded(2_350_000, ['đóng học phí 2tr350']));
  assert.ok(isAmountGrounded(2_000_000, ['chuyển 2 củ từ VCB sang MoMo']));
  assert.ok(isAmountGrounded(2_500_000, ['trả tiền phòng 2 củ rưỡi']));
  assert.ok(isAmountGrounded(250_000, ['mua thuốc hết hai trăm rưỡi']));
  assert.ok(isAmountGrounded(500_000, ['ứng trước nửa triệu']));
  assert.ok(isAmountGrounded(150_000, ['TK ***789 -150,000VND ND: HIGHLANDS COFFEE']));
  assert.ok(isAmountGrounded(50_000, ['ăn hủ tiếu 50.000đ']));
  assert.ok(isAmountGrounded(45_500, ['xăng 45k5']));
});

test('F08-GROUND-02: từ chối số tiền LLM tự bịa hoặc không khớp chuỗi hỏi dở', () => {
  assert.equal(isAmountGrounded(55_000, ['trưa nay ăn cơm tấm 45k']), false);
  assert.equal(isAmountGrounded(450_000, ['trưa nay ăn cơm tấm 45k']), false);
  assert.equal(isAmountGrounded(0, ['0đ']), false);
  assert.equal(isAmountGrounded(-50_000, ['50k']), false);
  // Ngày và đuôi TK không được coi là số tiền hợp lệ
  const amounts = extractGroundedAmounts('TK ***1234 ngay 30/12/2026 luc 18:51 FT26364999999');
  assert.equal(amounts.includes(1234), false);
  assert.equal(amounts.includes(2026), false);
});

test('F08-GROUND-03: hỗ trợ đối chiếu trên chuỗi lượt hỏi bổ sung (multi-turn)', () => {
  assert.ok(isAmountGrounded(45_000, ['trưa nay ăn cơm tấm', '45k']));
  assert.equal(isAmountGrounded(60_000, ['trưa nay ăn cơm tấm', '45k']), false);
});

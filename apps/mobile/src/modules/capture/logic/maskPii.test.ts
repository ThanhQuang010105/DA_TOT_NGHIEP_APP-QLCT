import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maskSensitiveText } from './maskPii';

test('F08-PII-01: SMS Vietcombank che số tài khoản, xóa số dư và SĐT nhưng giữ số tiền, ngày và nội dung', () => {
  const raw = 'SD TK 0071001234567 -150,000VND luc 30/12/2026 18:51. SD: 12,345,678VND. ND: HIGHLANDS COFFEE LH 0901234567';
  const res = maskSensitiveText(raw);
  assert.equal(res.hadRedactions, true);
  assert.ok(!res.masked.includes('0071001234567'));
  assert.ok(res.masked.includes('***4567'));
  assert.ok(!res.masked.includes('12,345,678'));
  assert.ok(!res.masked.includes('0901234567'));
  assert.ok(res.masked.includes('-150,000VND'));
  assert.ok(res.masked.includes('30/12/2026'));
  assert.ok(res.masked.includes('HIGHLANDS COFFEE'));
});

test('F08-PII-02: SMS Techcombank/MB/BIDV/TPBank che STK và số dư khả dụng, giữ mã FT', () => {
  const samples = [
    'TCB: TK 19036543219876 -250,000VND. So du: 5,200,000VND. ND: GRABFOOD FT26364123456',
    'MBBank: STK 0987654321001 +8,000,000VND. SD hien tai: 15,000,000VND. ND: LUONG THANG 12',
    'BIDV: Tai khoan 31410001234567 -500.000đ. Balance: 3.100.000đ. ND: TIEN DIEN',
    'TPBank: Card 4111222233334444 -120,000VND. Avail bal: 2,000,000VND. ND: SHOPEE',
  ];
  for (const sms of samples) {
    const res = maskSensitiveText(sms);
    assert.equal(res.hadRedactions, true, sms);
    assert.ok(res.maskedAccounts >= 1, sms);
    assert.ok(res.strippedBalances >= 1, sms);
    assert.ok(!/\d{10,16}/.test(res.masked.replace(/FT\d+/g, '')), `still leaked digits in: ${res.masked}`);
  }
  const tcb = maskSensitiveText(samples[0]);
  assert.ok(tcb.masked.includes('***9876'));
  assert.ok(tcb.masked.includes('-250,000VND'));
  assert.ok(tcb.masked.includes('FT26364123456'));
});

test('F08-PII-03: SMS MoMo xóa SĐT định dạng +84 và giữ nguyên số tiền', () => {
  const raw = 'MoMo: Thanh toan -45,000d tai COM TAM. SD: 320,000d. Hotline +84 912 345 678';
  const res = maskSensitiveText(raw);
  assert.ok(res.strippedBalances >= 1);
  assert.ok(res.strippedPhones >= 1);
  assert.ok(!res.masked.includes('320,000'));
  assert.ok(!res.masked.includes('912 345 678'));
  assert.ok(res.masked.includes('-45,000d'));
});

test('F08-PII-04: câu chat tự nhiên không chứa PII được giữ nguyên, không đổi "45k" hay "TK ***789"', () => {
  const chat = 'trưa nay ăn cơm tấm 45k';
  const r1 = maskSensitiveText(chat);
  assert.equal(r1.hadRedactions, false);
  assert.equal(r1.masked, chat);

  const shortSms = 'TK ***789 -150,000VND ND: HIGHLANDS COFFEE';
  const r2 = maskSensitiveText(shortSms);
  assert.equal(r2.hadRedactions, false);
  assert.ok(r2.masked.includes('***789'));
  assert.ok(r2.masked.includes('-150,000VND'));
});

# `parse-text-transaction` Edge Function

Supabase Edge Function phân tích văn bản tiếng Việt tự nhiên (M2) và SMS/email ngân hàng đã che PII (M3) thành danh sách giao dịch nháp có cấu trúc cho tính năng **F08 — Nhập giao dịch bằng văn bản**.

## Biến môi trường (Supabase Secrets)

- `GEMINI_API_KEY` *(bắt buộc)*: khóa API Google Gemini. Không bao giờ nhúng vào client mobile.
- `GEMINI_TEXT_MODEL` *(tùy chọn)*: ghi đè model Gemini (mặc định dùng `GEMINI_MODEL` hoặc `gemini-3.5-flash-lite`).
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`: Supabase tự cấp sẵn trong runtime Edge Function.

## Migration phụ thuộc

Áp dụng migration `supabase/migrations/0005_ai_daily_quota.sql` trước khi triển khai hàm để bật bảng `public.ai_daily_usage` và RPC nguyên tử `public.consume_ai_daily_quota(100)`.

## Triển khai

```bash
supabase db push
supabase secrets set GEMINI_API_KEY=AIza...
supabase functions deploy parse-text-transaction --project-ref xotvsoaarzmwenmkrnje
```

## Hợp đồng Request / Response

### Request (`POST`, yêu cầu `Authorization: Bearer <Supabase JWT>`)

```json
{
  "maskedText": "TK ***1234 -150,000VND ND: HIGHLANDS COFFEE",
  "clarificationTurns": [],
  "wallets": [{ "id": "w_cash", "name": "Tiền mặt", "type": "cash" }],
  "categories": [{ "id": "cat_food", "code": "food_drink", "name": "Ăn uống", "kind": "expense" }],
  "today": "2026-12-30"
}
```

- `maskedText`: 1..1.000 ký tự Unicode, đã che PII tại thiết bị.
- `clarificationTurns`: tối đa 6 phần tử (3 lượt hỏi bổ sung cho giao dịch đang dở).
- **Không gửi** lịch sử giao dịch DB lên Edge Function.

### Response mã lỗi

| HTTP Status | `error` | Ý nghĩa |
|---|---|---|
| `200` | — | Trả `{ raw, model, remainingQuota }` |
| `400` | `INVALID_JSON` / `INVALID_TEXT_LENGTH` / `INVALID_CLARIFICATION_TURNS` | Dữ liệu đầu vào sai định dạng hoặc vượt giới hạn |
| `401` | `UNAUTHORIZED` / `INVALID_JWT` | Thiếu hoặc sai Supabase JWT |
| `405` | `METHOD_NOT_ALLOWED` | Không phải `POST` |
| `429` | `TEXT_DAILY_QUOTA_EXCEEDED` | Hết hạn mức 100 lượt/người dùng/ngày (UTC+7) |
| `502` | `TEXT_UPSTREAM_ERROR` / `TEXT_INVALID_RESPONSE` | Lỗi gọi Gemini hoặc JSON không hợp lệ |
| `503` | `TEXT_API_KEY_MISSING` / `TEXT_QUOTA_UNAVAILABLE` / `TEXT_UPSTREAM_BUSY` | Thiếu secret, lỗi RPC quota hoặc Gemini quá tải (client tự fallback regex) |

## Chính sách Logging (Zero-content)

Hàm **không ghi** `maskedText`, `clarificationTurns`, nội dung SMS hay payload JSON trả về từ Gemini vào log. Log chỉ chứa metadata vận hành: `fn`, `httpStatus`, `code`, `latencyMs`, `itemCount`.

# Supabase Edge Function: `parse-receipt`

Proxy phía server gọi **Gemini 3.5 Flash-Lite** (`gemini-3.5-flash-lite`) cho tính năng quét hóa đơn & ảnh chuyển khoản, giúp:
- **Ẩn hoàn toàn `GEMINI_API_KEY`** khỏi file `.apk` mobile.
- **Xác thực người dùng** qua Supabase Auth JWT (`Authorization: Bearer <access_token>`) trước khi gọi AI.
- Không truyền các tham số cũ (`temperature`, `top_p`, `top_k`, `candidate_count`) và khóa cứng JSON đầu ra bằng `responseJsonSchema`.

## Các bước triển khai (1 lần duy nhất)

1. Đăng nhập Supabase CLI và gắn project:
   ```bash
   npx supabase login
   npx supabase link --project-ref xotvsoaarzmwenmkrnje
   ```
2. Lưu API key vào Secret của Supabase (không commit lên Git):
   ```bash
   npx supabase secrets set GEMINI_API_KEY=AIza... --project-ref xotvsoaarzmwenmkrnje
   ```
   *(Tùy chọn đổi model 2 tầng: `npx supabase secrets set GEMINI_MODEL=gemini-3.5-flash-lite GEMINI_DEEP_MODEL=gemini-3.6-flash`)*
3. Triển khai Edge Function:
   ```bash
   npx supabase functions deploy parse-receipt --project-ref xotvsoaarzmwenmkrnje
   ```
4. Cấu hình trên app mobile (`apps/mobile/.env`):
   ```env
   EXPO_PUBLIC_RECEIPT_OCR_URL=https://xotvsoaarzmwenmkrnje.supabase.co/functions/v1/parse-receipt
   ```
   Khi có biến `EXPO_PUBLIC_RECEIPT_OCR_URL`, app tự động chuyển sang gọi Edge Function kèm JWT người dùng đang đăng nhập và **không cần đặt `EXPO_PUBLIC_GEMINI_API_KEY` trong bản build APK**.

# Bộ đo kiểm chuẩn (Benchmark) OCR 20 ảnh (10 hóa đơn nhiệt + 10 ảnh ngân hàng)

## Quy tắc ẩn danh dữ liệu (Luật 91/2025/QH15 & NĐ 356/2025/NĐ-CP)
- **Bắt buộc che/làm mờ** số tài khoản ngân hàng đầy đủ, họ tên chủ tài khoản, số điện thoại cá nhân trên mọi ảnh trước khi lưu.
- Không commit thư mục `images/` thật hoặc `last-run.json` lên Git nếu chứa biên lai cá nhân.

## Cách chạy chấm điểm tự động
1. Copy `ground-truth.template.json` thành `ground-truth.json` và điền đủ 20 nhãn chuẩn (`R01..R10` hóa đơn giấy, `S01..S10` ảnh màn hình VCB/TCB/MB/BIDV/MoMo).
2. Đặt ảnh tương ứng vào `apps/mobile/benchmarks/receipts/images/`.
3. Chạy từ `apps/mobile/`:
   ```bash
   npx tsx scripts/benchmark-receipts.ts benchmarks/receipts/ground-truth.json
   ```
   Hoặc chỉ chấm nhanh nhánh Regex ngoại tuyến (không tốn quota Gemini):
   ```bash
   npx tsx scripts/benchmark-receipts.ts benchmarks/receipts/ground-truth.template.json --offline-only
   ```
4. Script sẽ in sẵn bảng Markdown (Amount ≥ 95%, Date ≥ 90%, Merchant ≥ 80%, Category Top-1 ≥ 80%, độ trễ p50/p95) để dán thẳng vào báo cáo.

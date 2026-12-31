# Thay đổi từ 19/12 đến 20/12/2026

## Tóm tắt

| Thay đổi | Người làm | Trạng thái |
|---|---|---|
| Vá lỗi Ngân sách (F04), Mục tiêu (F07), nâng giao diện (PR #12) | Vinh | Đã vào `main` |
| Cải thiện lịch, bộ lọc, đổi "Thẻ" thành "Nhãn", sửa hóa đơn hiện trùng (PR #13) | Quang | Đã vào `main` |
| Xóa ví chưa dùng | Quang | **Chưa commit**, nhánh `feature/xoa-vi-chua-dung` |

## Bạn cần làm gì

```bash
git checkout main
git pull
npm --prefix apps/mobile install
npm --prefix apps/mobile run start
```

- Cần có file `apps/mobile/.env` (chép từ `.env.example`). Để trống `EXPO_PUBLIC_SUPABASE_ANON_KEY` thì app dùng khóa mặc định trong code. **Đừng để nguyên dòng chữ mẫu**, app sẽ báo `Invalid API key`.
- Không kết nối được điện thoại qua Wi-Fi thì vào `apps/mobile` và chạy `npx expo start --tunnel`.

## 1. PR #12: Ngân sách, Mục tiêu, giao diện

Theo mô tả PR của Vinh:

- Ngân sách: chặn gửi trùng thông báo, ghi đúng thời điểm cập nhật để đồng bộ, hiện hộp cảnh báo ngay trong app khi chi vượt 80% hoặc 100%.
- Mục tiêu tiết kiệm: chặn rút tiền khỏi mục tiêu đã lưu trữ, chặn ngày bắt đầu trong quá khứ, sắp lại các nút.
- Đồng bộ: bỏ qua cảnh báo ngân sách không còn ngân sách cha, tránh làm đứt đồng bộ.
- Thêm bộ chọn lịch cho ô ngày; sửa bảng trượt để bàn phím không che nút Lưu; thêm nút Cài đặt ở Trang chủ.

## 2. PR #13: Lịch, bộ lọc, Nhãn, hóa đơn

| Vấn đề | Đã sửa thế nào | File chính (trong `apps/mobile/`) |
|---|---|---|
| Lịch khó chọn năm | Bấm thanh tiêu đề: ngày → chọn tháng → chọn năm; mũi tên nhảy 1 tháng hoặc 1 năm | `src/shared/ui/inputs.tsx` |
| Khung lịch co giãn khi đổi tháng | Luôn hiện 6 hàng tuần, chiều cao cố định | `src/shared/ui/inputs.tsx` |
| Bộ lọc thời gian khó hiểu | "Tùy chọn" đổi thành "Chọn khoảng ngày"; hiện khoảng đang lọc; chặn ngày kết thúc trước ngày bắt đầu; báo lỗi ngày gõ sai | `src/modules/transactions/ui/TransactionListScreen.tsx` |
| Chữ "Thẻ" dễ nhầm với thẻ ngân hàng | Giao diện và spec F02 gọi là "Nhãn"; code và database vẫn là `tag` | `src/core/i18n/vi.ts`, `docs/specs/features/F02-categories-tags.md` |
| Trang chủ hiện một hóa đơn hai lần, báo lỗi đỏ | Lọc bỏ dòng trùng trước khi hiển thị | `app/(tabs)/index.tsx` |

## 3. Xóa ví chưa dùng (chưa commit)

**Quy tắc**

- Ví chưa có giao dịch và chưa có hóa đơn định kỳ: có nút **Xóa ví**.
- Ví đã dùng (kể cả giao dịch đã xóa): chỉ **Lưu trữ**.
- Luôn giữ ít nhất một ví đang dùng.
- Dưới mỗi nút có dòng chú thích giải thích tác dụng.

**Đồng bộ nhiều máy**

- Lệnh xóa ví được ghi lại và đồng bộ, để ví không bị kéo về lại.
- Nếu máy khác đã ghi giao dịch vào ví đó thì ví được **giữ lại**.

**Trước khi dùng**

1. Người quản lý Supabase chạy `supabase/migrations/0006_wallet_tombstones.sql`. Chưa chạy thì đồng bộ vẫn hoạt động, nhưng máy khác không biết ví đã bị xóa.
2. Mở app bằng code này sẽ nâng database trên điện thoại lên bản 3. Sau đó chạy code cũ, app **không khởi động được** (phải xóa dữ liệu app hoặc quay lại code mới).
3. Spec F03 vẫn ghi "không xóa ví" (DEC-26). Cần nhóm đồng ý rồi mới cập nhật.

## Kiểm tra

- `npm run check`: PR #13 đạt 810/810 test; nhánh xóa ví đạt 816/816.
- **Chưa kiểm:** tính năng xóa ví trên điện thoại và trên Supabase thật.

## Việc còn tồn

- **Cần nhóm chốt:** khi đổi tài khoản, app tự xóa toàn bộ dữ liệu trên máy, kể cả dữ liệu chưa đồng bộ (từ PR #11).
- Spec F01 còn ghi chip "Tùy chọn" và chữ "Thẻ"; vài tài liệu khác cũng còn "thẻ".
- Đề xuất đổi "Lưu trữ" thành "Ẩn ví" cho dễ hiểu (chưa làm).

# Design

## Context

Ứng dụng `specs-pha1-5/` đã có đầy đủ tầng dữ liệu và nghiệp vụ cho việc tạo giao dịch thu/chi (`createTransactionService`, `validateTransactionDraft`, `transactionRepo`, đồng bộ Supabase qua HTTPS/TLS + RLS theo `user_id`, và `notifyDataChanged()` để làm mới màn hình Tổng quan & Biểu đồ). Xem `proposal.md` về động lực thay đổi và `specs/` về yêu cầu hành vi.

Thay đổi này tác động chéo nhiều module UI (`transactions`, `budgets`, `recurring`, `reports`, `app/settings`, `app/(tabs)/more`) và lớp chuỗi dùng chung (`src/core/i18n/vi.ts`), nhưng **không** thay đổi schema SQLite/Supabase hay hợp đồng service công khai.

## Goals / Non-Goals

**Goals:**
- Cập nhật `TransactionForm` và `CategoryPicker` đúng theo đặc tả `transaction-manual-entry` trong khi vẫn giữ nguyên toàn bộ quy tắc ranh giới module (`R1`–`R8`, `T1`).
- Tách điều kiện kích hoạt nút xác nhận (gating A1) thành hàm thuần trong `modules/transactions/logic` để kiểm thử tự động được bằng `node:test`.
- Đồng bộ thuật ngữ `"Danh mục"` toàn ứng dụng thông qua `src/core/i18n/vi.ts` và các màn hình UI liên quan mà không phá vỡ luồng nghiệp vụ `F01`–`F07`.

**Non-Goals:**
- Không triển khai tính năng OCR / nhập giao dịch bằng ảnh (tab `"Nhập bằng ảnh"` chỉ hiển thị trạng thái chưa hỗ trợ).
- Không gộp thiết lập giao dịch định kỳ (`recurring`) vào biểu mẫu thêm giao dịch thủ công.
- Không thay đổi tên bảng/cột SQL, tên biến/hàm/interface tiếng Anh (`category`, `CategoryPicker`, `CATEGORY_*`), hay đường dẫn route (`/settings/categories`).

## Decisions

### 1. Vị trí tab "Nhập thủ công" / "Nhập bằng ảnh"
- **Quyết định:** Đặt thanh chọn tab phương thức nhập (`'manual' | 'image'`) ngay trong `TransactionForm` khi ở chế độ tạo mới (`!editing`), tái sử dụng component `Segmented` của `@/shared/ui`. Khi đang ở tab `'image'`, hiển thị một `EmptyState` / thẻ thông báo chưa hỗ trợ và ẩn nút footer xác nhận giao dịch thủ công.
- **Phương án thay thế đã cân nhắc:** Tạo route riêng hoặc màn hình bọc riêng ở `app/transactions/new.tsx`.
- **Lý do chọn:** Giữ `app/transactions/new.tsx` mỏng đúng chuẩn kiến trúc, giữ trạng thái biểu mẫu nhập thủ công nếu người dùng bấm qua lại giữa 2 tab trong cùng phiên mở màn hình.

### 2. Hàm thuần kiểm tra điều kiện kích hoạt nút xác nhận (A1)
- **Quyết định:** Bổ sung hàm thuần `canSubmitTransactionDraft(draft, today)` trong `src/modules/transactions/logic/validateDraft.ts` (tái sử dụng `validateAmount` và `validateIsoDateForEntry`), trả `boolean` (`true` khi `amount > 0` hợp lệ, `categoryId !== null`, `walletId !== null`, và `occurredOn` hợp lệ). `TransactionForm` tính `disabled={busy || !canSubmit}`.
- **Phương án thay thế đã cân nhắc:** Kiểm tra ad-hoc ngay trong JSX (`!amount || amount <= 0 || !categoryId || !walletId`).
- **Lý do chọn:** Giữ logic kiểm tra tập trung ở tầng `logic/` (đúng chuẩn `AGENTS.md`), đảm bảo tính nhất quán tuyệt đối với `validateTransactionDraft` (kể cả giới hạn ngày/số tiền) và dễ viết unit test `node:test`.

### 3. Giữ nguyên cơ chế chống lưu trùng và xử lý lỗi (Accuracy & A3)
- **Quyết định:** Giữ nguyên cơ chế hai lớp hiện có: (1) khóa `busy` ở UI ngay khi bắt đầu `save()`, và (2) sinh `newId` một lần bằng `useRef` để `repo.create` xử lý idempotent (`'duplicate'`) nếu lệnh gọi bị gửi lại. Khi có lỗi (`!r.ok` hoặc exception), hiển thị `Banner` lỗi và không reset state form.
- **Lý do chọn:** Đã thỏa mãn cả yêu cầu bấm lưu 2 lần chỉ tạo 1 giao dịch lẫn yêu cầu giữ nguyên dữ liệu biểu mẫu khi lỗi mà không cần thêm cơ chế khóa phức tạp.

### 4. Phạm vi đổi thuật ngữ "Hạng mục" -> "Danh mục"
- **Quyết định:** Đổi toàn bộ chuỗi hiển thị cho người dùng (UI labels, titles, placeholders, empty states, snackbars, dialogs) và các chuỗi lỗi trong `src/core/i18n/vi.ts`; giữ nguyên toàn bộ mã định danh kỹ thuật (`CATEGORY_*`, `categoryId`, tên file). Cập nhật các `assert.equal` kiểm tra nguyên văn thông báo lỗi trong `categoryService.test.ts` và `createTransactionService.test.ts`.
- **Lý do chọn:** Tránh rủi ro phá vỡ mã lỗi hoặc tương thích dữ liệu đồng thời đảm bảo trải nghiệm nhất quán 100% trên mọi màn hình.

## Risks / Trade-offs

- **[Risk] Thay đổi chuỗi trong `src/core/i18n/vi.ts` làm fail các unit test so sánh nguyên văn thông báo lỗi** -> **Mitigation:** Cập nhật đồng bộ các test liên quan (`categoryService.test.ts`, `createTransactionService.test.ts`) và chạy `npm run check` bắt buộc đạt 100% xanh.
- **[Risk] Người dùng chưa nhập số tiền nhưng muốn biết tại sao nút bị vô hiệu hóa** -> **Mitigation:** Đánh dấu rõ `(*)` ở nhãn các trường bắt buộc (`Số tiền (*)`, `Danh mục (*)`, `Ngày giao dịch (*)`, `Nguồn tiền (*)`) để người dùng nhận diện ngay trường còn thiếu.
- **[Risk] Chuỗi UI mới bị viết cứng thay vì đưa vào `vi.ts`** -> **Mitigation:** Khai báo toàn bộ khóa chuỗi mới (tab nhập liệu, nhãn nút xác nhận chi/thu, thông báo tab ảnh chưa hỗ trợ, nhãn trường mới) trong `src/core/i18n/vi.ts` và dùng `t(...)`.

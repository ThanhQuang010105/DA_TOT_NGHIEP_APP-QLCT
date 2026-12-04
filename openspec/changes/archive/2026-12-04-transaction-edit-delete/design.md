# Design

## Context

Luồng sửa và xóa giao dịch hiện tại đi qua route `specs-pha1-5/app/transactions/[id].tsx` → `TransactionForm` (`specs-pha1-5/src/modules/transactions/ui/TransactionForm.tsx`) → `createTransactionService` (`specs-pha1-5/src/modules/transactions/logic/createTransactionService.ts`) → `createTransactionRepo` (`specs-pha1-5/src/modules/transactions/data/transactionRepo.ts`).

Schema SQLite (`0001_init.ts`) đã có sẵn trigger `trg_tx_category_kind_upd BEFORE UPDATE OF kind, category_id ON transactions` đảm bảo `kind` của giao dịch luôn khớp với `kind` của danh mục trong cùng một câu lệnh `UPDATE`. Tuy nhiên, ứng dụng đang khóa `kind` ở tầng UI, `UpdateTransactionInput`, service và repo; nút lưu khi sửa đang dùng `"Lưu"`; và nút `"Xóa"` chưa có bước xác nhận `ConfirmDialog`.

## Goals / Non-Goals

**Goals:**
- Cho phép chuyển `kind` (`'expense' | 'income'`) khi sửa giao dịch thu/chi xuyên suốt UI → Logic → SQLite Repo.
- Khôi phục `initial.categoryId` khi người dùng chuyển đổi `kind` qua lại rồi quay về đúng `kind` ban đầu trong cùng phiên sửa.
- Tuân thủ quy chuẩn giao diện `qlct-ui-layout`: tái sử dụng `Segmented`, `MoneyInput` (`hero`), `Card` phân nhóm, `ConfirmDialog`, `Banner`, `Button`, `Screen` footer, `useDiscardGuard`, `useSnackbar` (5 giây hoàn tác), không hardcode màu sắc hay chuỗi văn bản.
- Đảm bảo cập nhật số liệu ví, ngân sách (`onTransactionChanged`) và biểu đồ/tổng quan (`notifyDataChanged()`) ngay lập tức.

**Non-Goals:**
- Không thay đổi luồng sửa/xóa giao dịch chuyển ví (`app/transfer/[pairId].tsx` / `TransferForm`).
- Không thay đổi UI tab *"Nhập thủ công"* / *"Nhập bằng ảnh"* khi tạo mới giao dịch.
- Không thêm thư viện npm mới hay thay đổi schema SQLite / Supabase.

## Decisions

1. **Cho phép cập nhật `kind` trong `UpdateTransactionInput` và `transactionRepo.update`**
   - *Quyết định:* Mở rộng `UpdateTransactionInput = Omit<CreateTransactionInput, 'id'>` (giữ `kind: 'expense' | 'income'`). Trong `createTransactionService.update()`, validate draft bằng `input.kind` thay vì `old.kind`, và cập nhật câu SQL trong `transactionRepo.update()` thành `UPDATE transactions SET kind = ?, wallet_id = ?, category_id = ?, amount = ?, occurred_on = ?, note = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL`.
   - *Lý do:* Trigger `trg_tx_category_kind_upd` trong SQLite kiểm tra đồng thời `NEW.kind` và `NEW.category_id`, nên cập nhật cả hai cột trong cùng một câu `UPDATE` là an toàn nguyên tử. `createTransactionService.update` đã phát `emit({ action: 'update', before: snapshot(old), after: snapshot(fresh) })` chứa cả `before.kind` và `after.kind`, giúp `budgets.onTransactionChanged` tự động xử lý đúng khi giao dịch đổi từ chi sang thu hoặc ngược lại.
   - *Phương án thay thế đã cân nhắc:* Xóa giao dịch cũ rồi tạo giao dịch mới khi đổi `kind`. Bị loại vì làm mất `id`, `created_at` và lịch sử đồng bộ `sync_tombstones` không cần thiết.

2. **Khôi phục danh mục ban đầu khi chuyển về đúng `kind` gốc trên `TransactionForm`**
   - *Quyết định:* Trong `switchKind(k)` của `TransactionForm`, bỏ điều kiện `if (editing) return;`. Khi `k !== kind`: cập nhật `kind` và `dirty = true`; nếu `editing && k === props.initial.kind`, đặt lại `categoryId = props.initial.categoryId`; ngược lại gọi `ui.transactions.getFormDefaults(k)` để chọn danh mục mặc định của `k`.
   - *Lý do:* Tránh mất danh mục người dùng đã chọn trước đó nếu họ bấm nhầm sang tab loại khác rồi bấm quay lại, đồng thời vẫn giữ khả năng giữ nguyên danh mục đã lưu trữ (`archivedAt !== null`) của giao dịch gốc khi không đổi loại.

3. **Chuẩn hóa UI theo `qlct-ui-layout` với `ConfirmDialog` và nhãn `"Lưu thay đổi"`**
   - *Quyết định:*
     - Nút lưu khi `editing` dùng khóa `t('tx.submit.edit')` (`'Lưu thay đổi'`).
     - Thêm state `confirmDelete` trong `Form` của `TransactionForm.tsx`. Nút `"Xóa"` (`variant="danger"`, `testID="transaction-delete"`) mở `<ConfirmDialog>` từ `@/shared/ui` với `title={t('tx.deleteConfirm.title')}` (`'Xóa giao dịch?'`), `body={t('tx.deleteConfirm.body')}` (`'Bạn có chắc chắn muốn xóa giao dịch này chứ?'`), `confirmLabel={t('common.agree')}` (`'Đồng ý'`), `cancelLabel={t('common.cancel')}` (`'Hủy'`), `destructive`.
     - Khi bấm `"Đồng ý"`, đóng dialog và gọi `remove()` (đã có `ui.transactions.remove` → `notifyDataChanged()` → `router.back()` → `snackbar.show` với `actionLabel: t('common.undo')` mặc định `5000ms` trong `SnackbarProvider`).
   - *Lý do:* Tái sử dụng 100% UI Kit (`@/shared/ui`), giữ nguyên cấu trúc thẻ `Card` phân nhóm (Hạng mục + Ví tách khỏi Ngày + Ghi chú + Thẻ), giữ `MoneyInput` `hero` đổi màu `colors.expense`/`colors.income` và dấu `−`/`+` theo `kind`, và không hardcode màu hay chuỗi mới.

## Risks / Trade-offs

- **Rủi ro kiểm thử cũ kỳ vọng `kind` bị khóa khi sửa:** Có thể có unit test trong `createTransactionService.test.ts` hoặc `transactionRepo.sql.test.ts` kiểm tra rằng `update` không nhận `kind` hoặc giữ nguyên `kind` cũ. → *Giảm thiểu:* Rà soát và cập nhật các test liên quan, bổ sung test case đổi `expense` ↔ `income` và kiểm tra tính toán lại ngân sách/số dư ví.
- **Bấm lưu hoặc xóa nhiều lần liên tiếp:** `busy` đã khóa nút lưu; cần đảm bảo `confirmDelete` đóng ngay khi xác nhận và không gọi `remove()` hai lần khi đang xử lý. → *Giảm thiểu:* Dùng chung cờ `busy` (hoặc disable nút khi đang xóa) trong `remove()`.

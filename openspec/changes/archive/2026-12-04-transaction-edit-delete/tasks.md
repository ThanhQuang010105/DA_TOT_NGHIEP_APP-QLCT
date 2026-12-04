# Tasks

## 1. Core i18n & Contracts (`src/core/`, `src/modules/transactions/types.ts`)

- [x] 1.1 Thêm các khóa chuỗi i18n trong `specs-pha1-5/src/core/i18n/vi.ts` cho nút `"Lưu thay đổi"` (`tx.submit.edit`), hộp thoại xác nhận xóa (`tx.deleteConfirm.title`, `tx.deleteConfirm.body`, `common.agree`) và thông báo đã xóa (`tx.deleteSuccess`), đảm bảo không hardcode văn bản ở UI; kiểm tra TypeScript (`npx tsc --noEmit`) đạt 0 lỗi.
- [x] 1.2 Cập nhật `UpdateTransactionInput` và `TransactionRepo.update` trong `specs-pha1-5/src/modules/transactions/types.ts` để hỗ trợ cập nhật `kind: 'expense' | 'income'`; kiểm tra `tsc --noEmit` xác định rõ mọi nơi gọi cần cập nhật đồng bộ.

## 2. Data & Logic (`data/transactionRepo.ts`, `logic/createTransactionService.ts`)

- [x] 2.1 Cập nhật `createTransactionRepo.update` trong `specs-pha1-5/src/modules/transactions/data/transactionRepo.ts` để ghi cột `kind` trong câu lệnh `UPDATE transactions` cùng với `wallet_id`, `category_id`, `amount`, `occurred_on`, `note`, `updated_at`, và bổ sung test trong `transactionRepo.sql.test.ts` xác nhận đổi `expense` ↔ `income` thành công và trigger `trg_tx_category_kind_upd` vẫn chặn khi `kind` lệch danh mục.
- [x] 2.2 Cập nhật `createTransactionService.update` trong `specs-pha1-5/src/modules/transactions/logic/createTransactionService.ts` để validate theo `input.kind`, truyền `kind` xuống `repo.update`, và phát `emit({ action: 'update', before, after })` với cả `before.kind` và `after.kind`; cập nhật và bổ sung unit test trong `createTransactionService.test.ts` (kể cả kịch bản đổi loại và hoàn tác xóa mềm).

## 3. UI & Tuân thủ `qlct-ui-layout` (`ui/TransactionForm.tsx`)

- [x] 3.1 Mở khóa `Segmented` `transaction-kind` khi `editing` trong `specs-pha1-5/src/modules/transactions/ui/TransactionForm.tsx`: cho phép chuyển `"Chi tiêu"` ↔ `"Thu nhập"`, cập nhật `MoneyInput` (`hero` color/sign) và danh sách danh mục tương ứng, khôi phục `props.initial.categoryId` khi chuyển về đúng `kind` gốc trong cùng phiên sửa, và đổi nhãn nút lưu khi `editing` thành `t('tx.submit.edit')` (`"Lưu thay đổi"`).
- [x] 3.2 Tích hợp `ConfirmDialog` từ `@/shared/ui` khi bấm `"Xóa"` trong `TransactionForm.tsx` với nội dung `"Bạn có chắc chắn muốn xóa giao dịch này chứ?"`, nút `"Hủy"` và `"Đồng ý"` (`destructive`), khóa `busy` chống bấm trùng, gọi `remove()` → `notifyDataChanged()` → `router.back()` → `Snackbar` hoàn tác trong 5 giây (`durationMs: 5000`); kiểm tra UI không hardcode màu/chuỗi.

## 4. Integration Verification

- [x] 4.1 Chạy `npm run check` trong `specs-pha1-5/` (`tsc --noEmit`, `check-boundaries.ts`, `check-ui-tokens.ts` và toàn bộ `node:test`) và xác nhận đạt 100% pass (0 failed, 0 skipped).
- [x] 4.2 Chạy `npx expo export --platform android` trong `specs-pha1-5/` để xác nhận bundle Expo/React Native đóng gói sạch không lỗi sau khi chỉnh UI.

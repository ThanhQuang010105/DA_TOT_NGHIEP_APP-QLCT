# transaction-edit-delete Specification

## Purpose

Defines the end-user flow for editing and soft-deleting existing income and expense transactions, including switching transaction kind between expense and income, required-field validation, delete confirmation with 5-second undo, and immediate dashboard/chart refresh.

## ADDED Requirements

### Requirement: Edit transaction screen entry and layout
When an authenticated user selects an existing expense or income transaction from the Overview or Transactions screen, the system SHALL open the "Sửa giao dịch" screen pre-populated with that transaction's kind, amount, category, funding source, date, note, and tags, without displaying the "Nhập thủ công" / "Nhập bằng ảnh" tab switcher.

#### Scenario: Open edit screen from Overview or Transactions
- **WHEN** the user taps an existing expense or income transaction on the Overview or Transactions screen
- **THEN** the system navigates to "Sửa giao dịch", hides the entry mode tabs, and pre-fills all fields with the transaction's current values

#### Scenario: Missing or already-deleted transaction
- **WHEN** the user opens an edit route for a transaction ID that has already been deleted
- **THEN** the system displays an empty/not-found state with a close action returning to the previous screen

### Requirement: Switch transaction kind and edit fields
On the "Sửa giao dịch" screen, the user SHALL be able to switch the transaction kind between "Chi tiêu" and "Thu nhập" and edit the amount, category (from quick suggestions or full list via "Khác"), funding source, transaction date, note, and tags under the same field constraints as manual entry.

#### Scenario: Switch transaction kind updates category list and default
- **WHEN** the user switches the transaction kind from "Chi tiêu" to "Thu nhập" (or vice versa)
- **THEN** the system updates the hero amount sign/color and category picker to the target kind and selects a valid default category of that kind

#### Scenario: Restore original category when switching back to initial kind
- **WHEN** the user switches away from the transaction's initial kind and then switches back to the initial kind in the same edit session
- **THEN** the system restores the transaction's initial category selection (if still valid)

#### Scenario: Required field gating keeps save button disabled
- **WHEN** the amount is empty or `<= 0đ`, or any required field marked `(*)` (category, funding source, transaction date) is missing or invalid
- **THEN** the primary submit button ("Lưu thay đổi") remains disabled

#### Scenario: Save edited transaction and refresh statistics
- **WHEN** the user taps the enabled "Lưu thay đổi" button
- **THEN** the system persists the updated transaction (including updated `kind` if changed) to local SQLite, prevents duplicate writes on double-tap, displays a success notification, navigates back, and refreshes Overview totals and charts within 2 seconds while syncing over HTTPS/TLS isolated to the authenticated account

#### Scenario: Save failure preserves user edits
- **WHEN** a storage, validation, or server error occurs while saving changes
- **THEN** the system displays an error banner or field error and preserves all edited form data so the user can retry

### Requirement: Delete transaction with confirmation and 5-second undo
On the "Sửa giao dịch" screen, tapping "Xóa" SHALL prompt for confirmation before soft-deleting the transaction, and upon confirmation SHALL soft-delete the record, refresh statistics, and offer a 5-second undo action.

#### Scenario: Cancel delete confirmation keeps transaction intact
- **WHEN** the user taps "Xóa" and then chooses "Hủy" on the confirmation dialog ("Bạn có chắc chắn muốn xóa giao dịch này chứ?")
- **THEN** the system closes the dialog without deleting the transaction

#### Scenario: Confirm delete soft-deletes transaction with 5-second undo
- **WHEN** the user taps "Xóa" and chooses "Đồng ý" on the confirmation dialog
- **THEN** the system soft-deletes the transaction in SQLite, navigates back, refreshes Overview totals and charts immediately, and displays a 5-second snackbar with an "Hoàn tác" action

#### Scenario: Undo within 5 seconds restores transaction
- **WHEN** the user taps "Hoàn tác" on the delete snackbar before the 5-second timeout expires
- **THEN** the system restores the soft-deleted transaction in SQLite and refreshes Overview totals and charts

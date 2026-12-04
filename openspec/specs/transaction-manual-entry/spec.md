# transaction-manual-entry Specification

## Purpose

Defines the end-user flow for manually creating income and expense transactions, including input mode tabs, required field validation, duplicate-submission prevention, and immediate dashboard/chart refresh.

## Requirements

### Requirement: Entry mode tabs on create transaction screen
When creating a new transaction from the Overview or Transactions screen via the "+" action, the system SHALL display the "Thêm giao dịch" screen with two entry mode tabs: "Nhập thủ công" (selected by default) and "Nhập bằng ảnh" (not yet supported placeholder).

#### Scenario: Open add transaction screen defaults to manual entry
- **WHEN** an authenticated user taps "+" on the Overview or Transactions screen
- **THEN** the system opens the "Thêm giao dịch" screen with the "Nhập thủ công" tab active and transaction kind defaulting to "Chi tiêu"

#### Scenario: Switch to unsupported image entry tab
- **WHEN** the user selects the "Nhập bằng ảnh" tab on the "Thêm giao dịch" screen
- **THEN** the system displays an unsupported / coming-soon notice and hides the manual submit button

#### Scenario: Edit existing transaction does not show entry mode tabs
- **WHEN** the user opens an existing transaction for editing
- **THEN** the system displays the manual edit form directly without the "Nhập thủ công" / "Nhập bằng ảnh" tab switcher

### Requirement: Manual transaction form fields and defaults
The manual entry form SHALL allow selecting transaction kind ("Chi tiêu" or "Thu nhập"), entering required amount (`> 0đ` formatted in VND with thousand separators), choosing a required category from quick suggestions or tapping "Khác" to pick from the full category list, keeping or changing the required transaction date (defaulting to today in UTC+7), selecting a required funding source ("Nguồn tiền"), and optionally entering a note. The form SHALL NOT include a recurring frequency selector.

#### Scenario: Switch transaction kind updates category selection
- **WHEN** the user switches transaction kind from "Chi tiêu" to "Thu nhập"
- **THEN** the system updates the category picker to income categories, selects a valid default income category, and updates the submit button label to "Thêm giao dịch thu"

#### Scenario: Pick category from full list via "Khác"
- **WHEN** the user taps the "Khác" tile in the quick category suggestions
- **THEN** the system opens the full searchable category sheet and applies the selected category to the form

#### Scenario: Amount formatted as exact integer VND
- **WHEN** the user enters a positive transaction amount
- **THEN** the system formats the displayed value using Vietnamese thousand separators (`.`) and stores an exact integer VND value without floating-point rounding errors

### Requirement: Required field gating and submit button state
The system SHALL mark required fields with `(*)` and keep the primary submit button ("Thêm giao dịch chi" for expense, "Thêm giao dịch thu" for income) disabled until the amount is greater than `0đ` and all required fields (category, transaction date, funding source) are validly populated.

#### Scenario: Submit button disabled when amount is zero or empty
- **WHEN** the amount is empty or `0đ`
- **THEN** the submit button ("Thêm giao dịch chi" or "Thêm giao dịch thu") remains disabled

#### Scenario: Submit button disabled when any required field is missing
- **WHEN** any required field marked `(*)` (amount, category, date, or funding source) is missing or invalid
- **THEN** the submit button remains disabled

#### Scenario: Submit button enabled when all required fields are valid
- **WHEN** the user enters an amount greater than `0đ` and has valid category, date, and funding source selected
- **THEN** the submit button becomes enabled with the label matching the selected transaction kind

### Requirement: Persist transaction, refresh statistics, and prevent duplicates
Upon confirmation, the system SHALL persist the transaction to local SQLite, prevent duplicate records on double-tap, display a success confirmation, and trigger an immediate refresh of Overview totals and charts within 2 seconds while syncing over HTTPS/TLS isolated to the authenticated account.

#### Scenario: Successful manual transaction creation
- **WHEN** the user taps the enabled "Thêm giao dịch chi" or "Thêm giao dịch thu" button
- **THEN** the system saves the transaction to SQLite, displays a success notification, navigates back, and refreshes Overview totals and charts immediately

#### Scenario: Double-tap on submit creates only one transaction
- **WHEN** the user taps the submit button twice rapidly before completion
- **THEN** the system creates exactly one transaction record in SQLite

#### Scenario: Save failure preserves user input
- **WHEN** an unexpected storage or server error occurs while saving the transaction
- **THEN** the system displays a failure message and preserves all entered form data so the user can retry without re-entering

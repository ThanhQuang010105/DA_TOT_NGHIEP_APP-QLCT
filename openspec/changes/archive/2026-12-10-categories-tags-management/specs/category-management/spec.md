# category-management Specification

## Purpose

Defines end-user management of expense and income categories (defaults, create, edit, archive, restore, duplicate checks), the reusable searchable category picker sheet, and 2-tap quick category reassignment on recorded transactions.

## ADDED Requirements

### Requirement: Default categories initialized on first launch
On a freshly initialized database, the system SHALL provide 16 default categories consisting of 10 expense categories and 6 income categories in deterministic sort order, allowing users to edit their name, icon, and color without changing their kind.

#### Scenario: View default expense and income categories
- **WHEN** the user opens the category management screen on a newly initialized database
- **THEN** the Expense tab displays 10 active default categories in default order and the Income tab displays 6 active default categories

#### Scenario: Rename a default category keeps its kind and protection identity
- **WHEN** the user edits the name, icon, or color of a default category
- **THEN** the system saves the updated display attributes while preserving its kind and default system status

### Requirement: Create and edit custom categories with validation and limits
The system SHALL allow users to create custom expense or income categories and edit active categories' name (1 to 30 characters after Unicode NFC trimming), icon (from the 27-icon palette), and color (from the 15-color palette), rejecting duplicate active names within the same kind and rejecting creation when 50 active categories of that kind already exist.

#### Scenario: Create a new custom expense category
- **WHEN** the user enters a valid unique name, selects an icon and color, and saves on the create category form
- **THEN** the system persists the new category at the end of the active list for that kind, displays a success notification, refreshes dependent screens, and prevents duplicate creation on rapid double-tap

#### Scenario: Duplicate active name in the same kind is rejected
- **WHEN** the user creates or edits an expense category using a name that matches another active expense category ignoring case and extra whitespace
- **THEN** the system rejects the save and displays a Vietnamese duplicate-name validation error on the name field

#### Scenario: Same category name across different kinds is allowed
- **WHEN** the user creates an income category with the same name as an existing active expense category
- **THEN** the system saves the new income category without conflict

#### Scenario: Active category limit of 50 per kind blocks creation
- **WHEN** 50 active categories already exist for a kind and the user attempts to create another category of that kind
- **THEN** the system rejects creation and displays an error advising the user to archive unused categories

### Requirement: Archive and restore categories safely
The system SHALL allow archiving non-protected active categories after confirmation so historical transactions remain intact while archived categories disappear from selection lists, and SHALL allow restoring archived categories unless an active category of the same kind already uses that normalized name.

#### Scenario: Archive an active non-protected category
- **WHEN** the user confirms archiving a non-protected category
- **THEN** the system marks the category as archived, moves it under the collapsible "Đã lưu trữ" section, removes it from active pickers, and preserves its name on historical transactions

#### Scenario: Protected fallback categories cannot be archived
- **WHEN** the user opens the edit form for either fallback "Khác" category (expense or income), even after renaming it
- **THEN** the archive action is not offered and any attempt to archive it is rejected

#### Scenario: Archived category is read-only until restored
- **WHEN** the user opens an archived category
- **THEN** form fields are read-only, a warning banner explains that it must be restored before editing, and a "Khôi phục" action is shown

#### Scenario: Restore conflicts with an active category of the same name
- **WHEN** the user attempts to restore an archived category whose normalized name collides with an active category of the same kind
- **THEN** the system rejects restoration and displays a conflict error instructing the user to rename the conflicting category first

### Requirement: Reusable searchable category picker sheet
The system SHALL provide a shared bottom-sheet category picker displaying active categories of the target kind with Vietnamese normalized search, empty-search feedback, and support for both selection ("Chọn danh mục") and quick reassignment ("Đổi danh mục") modes.

#### Scenario: Search categories in the shared picker sheet
- **WHEN** the user opens the full category picker sheet and types a search query
- **THEN** the system filters active categories of the target kind using case-insensitive NFC-normalized matching and displays an empty message if none match

#### Scenario: Select a category in pick mode
- **WHEN** the user taps a category in the shared picker sheet opened in selection mode
- **THEN** the sheet closes and returns the chosen category to the calling form or filter

### Requirement: Quick 2-tap category change on recorded transactions
From the Transactions list, the system SHALL allow long-pressing any recorded expense or income transaction row to open the shared category picker sheet in "Đổi danh mục" mode and reassign its category in a single tap without altering its amount, date, wallet, note, or tags.

#### Scenario: Quick category change on an expense or income transaction
- **WHEN** the user long-presses an expense or income transaction row in the Transactions list and taps a different active category of the same kind
- **THEN** the system updates only the transaction's category and timestamp, triggers budget and statistics refresh, closes the sheet, and displays a "Đã đổi danh mục" notification

#### Scenario: Long-press on a wallet transfer row does not open category change
- **WHEN** the user long-presses a wallet transfer row in the Transactions list
- **THEN** the system does not open the category change sheet

#### Scenario: Quick category change failure keeps sheet open with error
- **WHEN** updating the transaction category fails due to validation or storage error
- **THEN** the system displays an error banner inside the sheet so the user can retry or choose another category

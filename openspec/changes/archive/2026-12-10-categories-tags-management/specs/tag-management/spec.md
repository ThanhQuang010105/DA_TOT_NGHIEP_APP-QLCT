# tag-management Specification

## Purpose

Defines free-form transaction tagging (up to 5 tags with inline creation and top-8 suggestions), the tag management directory with Vietnamese sorting and active usage counts, safe tag renaming and deletion, and tag-based filtering in the Transactions list.

## ADDED Requirements

### Requirement: Attach up to 5 tags to a transaction with suggestions and instant creation
On expense and income transaction forms, the system SHALL allow attaching up to 5 distinct normalized tags (1 to 20 characters, no commas or internal `#`), showing up to 8 existing tag suggestions ordered by active usage count descending then Vietnamese alphabetical order, and allowing instant creation of a valid new tag via comma, Enter, "Thêm", or tapping the create chip.

#### Scenario: Split comma-separated input into distinct tag chips
- **WHEN** the user types comma-separated tag names in the tag input field
- **THEN** the system normalizes each entry, ignores case-insensitive duplicates already attached, and renders removable `#tag` chips

#### Scenario: Prevent attaching more than 5 tags
- **WHEN** a transaction already has 5 tags attached and the user attempts to add a 6th distinct tag
- **THEN** the system rejects the addition and displays the limit error ("Mỗi giao dịch tối đa 5 thẻ.")

#### Scenario: Suggest top matching tags and hide create chip for already-selected tags
- **WHEN** the user types a tag query matching existing tags or a tag already attached to the current transaction
- **THEN** the system displays up to 8 unselected matching suggestions ordered by usage count descending then Vietnamese alphabetical order, and does not show a "Tạo thẻ" chip when that normalized tag already exists in suggestions or selected tags

### Requirement: View and search tags with active usage counts
The system SHALL provide a tag management screen listing all existing tags sorted in Vietnamese alphabetical order with each tag's active (non-deleted) transaction count, preserving tags with zero usage and supporting normalized substring search with an empty-search state.

#### Scenario: Display tags sorted alphabetically with active counts
- **WHEN** the user opens the tag management screen
- **THEN** the system lists all tags in Vietnamese alphabetical order, showing `#tên` and the count of non-deleted transactions attached to each tag (including `0 giao dịch`)

#### Scenario: Search tags with no matching results
- **WHEN** the user enters a search term on the tag management screen that matches no existing tag
- **THEN** the system displays a clear no-results empty state instead of an empty bordered container

### Requirement: Rename and delete tags safely with sync timestamp updates
The system SHALL allow renaming a tag (rejecting empty, >20-char, invalid-char, or case-insensitive collision with another tag while allowing case-only self-renames) and deleting a tag after confirmation showing how many active transactions will be detached, leaving transactions intact and updating sync timestamps on local modifications.

#### Scenario: Rename tag to a colliding existing tag name fails
- **WHEN** the user renames an existing tag to match another tag's normalized name
- **THEN** the system rejects the rename with a duplicate-tag error and does not automatically merge the tags

#### Scenario: Rename tag updates its display name and sync timestamp
- **WHEN** the user renames a tag to a valid non-colliding name (including case-only change of itself)
- **THEN** the system persists the new name and updated timestamp, refreshes dependent screens, closes the edit sheet, and displays a success notification

#### Scenario: Delete tag with active usages shows exact detached count
- **WHEN** the user taps delete on a tag attached to one or more active transactions and confirms
- **THEN** the confirmation dialog states how many transactions will have the tag detached, and upon confirmation removes the tag and its links without deleting any transactions

#### Scenario: Delete tag with zero active usages omits non-zero detach warning
- **WHEN** the user taps delete on a tag with zero active transactions
- **THEN** the confirmation dialog asks to confirm deleting `#tên` without stating it will detach from 0 transactions

### Requirement: Filter transactions by tag with named filter chip
The system SHALL allow filtering the Transactions list by a tag from either the tag management screen or the Transactions filter sheet, displaying an active removable chip labeled `#tên-thẻ`.

#### Scenario: Open filtered Transactions list from tag management
- **WHEN** the user taps the filter action on a tag row in the tag management screen
- **THEN** the system navigates to the Transactions screen filtered to transactions carrying that tag and displays a removable `#tên-thẻ` active filter chip

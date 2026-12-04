# category-terminology Specification

## Purpose

Ensures consistent Vietnamese terminology across all user-facing screens, pickers, and validation messages by standardizing on "Danh mục" instead of "Hạng mục" for transaction classification.

## Requirements

### Requirement: Consistent "Danh mục" terminology across UI screens
The system SHALL use the term "Danh mục" (not "Hạng mục") for all user-facing labels, titles, placeholders, empty states, and picker headers across transaction forms, category management, budgets, recurring rules, reports, and settings screens.

#### Scenario: Transaction form and category picker display "Danh mục"
- **WHEN** the user views the add/edit transaction form or opens the category picker sheet
- **THEN** all category field labels, sheet titles, search placeholders, and empty-search states use "Danh mục"

#### Scenario: Other modules and settings display "Danh mục"
- **WHEN** the user navigates to Settings, More tab, Category Management, Budgets, Recurring Rules, or Reports
- **THEN** all user-facing references to transaction categories use "Danh mục"

### Requirement: Consistent "Danh mục" terminology in validation and error messages
The system SHALL use the term "danh mục" (not "hạng mục") in all Vietnamese validation and domain error messages returned to the user.

#### Scenario: Category validation error uses "danh mục"
- **WHEN** a category validation or domain error is returned (such as missing, archived, mismatched kind, duplicate name, or limit reached)
- **THEN** the localized Vietnamese error message refers to "danh mục"

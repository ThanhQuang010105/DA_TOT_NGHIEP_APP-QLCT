# period-reporting Specification

## Purpose

Defines periodic financial reporting across week, month, and year intervals, including safe period navigation, cashflow summary KPIs, previous-period comparison, interactive category breakdown and grouped bar charts, drill-down consistency, and pull-to-refresh.

## ADDED Requirements

### Requirement: Select report period and navigate previous or next safely
The system SHALL allow switching between Week (Monday to Sunday), Month, and Year report periods while preserving the current anchor date, and navigating to previous or next periods bounded between 2000-01-01 and the period containing today (UTC+7) without producing an invalid future anchor.

#### Scenario: Switch period type preserves anchor date
- **WHEN** the user is viewing a past month and switches the period selector to Week or Year
- **THEN** the system recalculates the report for the week or year containing the current anchor date rather than resetting to today

#### Scenario: Next period button is disabled on the current period
- **WHEN** the displayed report period already contains today's date
- **THEN** the system disables the next-period button and displays an ongoing-period indicator ("Kỳ này chưa kết thúc")

#### Scenario: Navigate forward into the current week never triggers an invalid anchor
- **WHEN** the user is viewing the previous week anchored on a weekday later than today's weekday and taps next period
- **THEN** the system clamps the resulting anchor to today and loads the current week's report without error

### Requirement: Display period totals and previous-period comparison
The system SHALL display Total Expense, Total Income, and Net Difference (Income minus Expense) for the selected period, excluding wallet transfers and soft-deleted transactions, together with previous-period comparisons showing absolute difference, integer-rounded percentage, directional arrow, text label, and semantic color.

#### Scenario: Compare expense and income against a non-empty previous period
- **WHEN** both the selected period and its immediately preceding period have expense or income totals
- **THEN** the system displays the absolute difference and percentage change with directional icon and text ("tăng"/"giảm"), styling lower expense or higher income positively and higher expense or lower income negatively

#### Scenario: Previous period has zero total
- **WHEN** the immediately preceding period has zero total for expense or income
- **THEN** the system displays a muted message stating the previous period has no data instead of a percentage

#### Scenario: Period with no income and no expense displays empty state
- **WHEN** the selected period contains neither income nor expense transactions (even if transfers or soft-deleted records exist)
- **THEN** the system shows the empty report message with an "Thêm giao dịch" action and hides both charts

### Requirement: Category breakdown donut chart and full legend
The system SHALL display a category breakdown section with an Expense/Income toggle, rendering a donut chart with at most 8 slices (the top 7 categories by total descending, then Vietnamese alphabetical order, plus one non-tappable "Còn lại" slice for remaining categories) and a full scrollable legend listing every category including archived categories marked "(đã lưu trữ)".

#### Scenario: More than 8 categories aggregate remainder into "Còn lại"
- **WHEN** the selected period and kind contain more than 8 categories with non-zero totals
- **THEN** the donut chart renders the top 7 slices individually plus one non-tappable "Còn lại" slice, while the legend lists all categories with their icon, name, formatted VND amount, and 0.1%-rounded share

#### Scenario: Archived category appears in breakdown legend
- **WHEN** a category used in recorded transactions during the period has been archived
- **THEN** the breakdown includes its total and displays "(đã lưu trữ)" next to its name in the legend

#### Scenario: Only one side has data in the period
- **WHEN** a period contains income transactions but zero expense transactions
- **THEN** the Expense breakdown displays "Không có khoản chi trong kỳ này." while switching the toggle to Income displays the income donut and legend

### Requirement: Interactive income and expense bar chart per sub-period
The system SHALL display a grouped Income vs Expense bar chart covering every sub-period (7 days T2..CN for Week, Monday-to-Sunday calendar segments for Month, and 12 months T1..T12 for Year, including zero-value segments) and SHALL display an interactive summary tooltip ("{khoảng ngày}: Thu {x}, Chi {y}") with a quick transaction drill-down action when a user taps a bar group.

#### Scenario: Tap a bar segment to inspect income and expense details
- **WHEN** the user taps a bar column segment on the Income vs Expense bar chart
- **THEN** the system highlights that segment and displays a detail tooltip showing its date range label, exact Income total, exact Expense total, and a button to view transactions in that segment

#### Scenario: Changing period or anchor clears active bar selection
- **WHEN** the user switches the report period or navigates to another period while a bar tooltip is open
- **THEN** the system dismisses the bar tooltip and renders the newly selected period's bars

### Requirement: Drill-down to Transactions list matches report totals exactly
Tapping a category slice, a legend row, the Total Expense card, or the Total Income card SHALL navigate to the Transactions screen pre-filtered by the exact same period range, transaction kind, and optional category, and the sum of the filtered transactions SHALL equal the displayed report figure to the exact VND; pulling down on the report screen SHALL refresh figures immediately.

#### Scenario: Tap a category slice or legend row opens matching transactions
- **WHEN** the user taps a top-7 category slice or any legend row in the breakdown
- **THEN** the system opens the Transactions list filtered to that period range, kind, and category, whose amounts sum to the exact category total shown on the report

#### Scenario: Tap Total Expense or Total Income card opens matching transactions
- **WHEN** the user taps the Total Expense or Total Income summary card
- **THEN** the system opens the Transactions list filtered to that period range and kind, excluding wallet transfers and soft-deleted transactions, matching the card total to the exact VND

#### Scenario: Pull to refresh recalculates report totals
- **WHEN** the user pulls down on the Reports screen
- **THEN** the system reloads the report from local storage and updates totals, comparisons, and charts

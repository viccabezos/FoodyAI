## ADDED Requirements

### Requirement: Generate Shopping List from Meal Plan
The system SHALL automatically generate a consolidated shopping list from a meal plan.

#### Scenario: Create list from weekly plan
- **GIVEN** an approved meal plan for the week
- **WHEN** the user requests a shopping list
- **THEN** all ingredients from all meals are aggregated into a single list

#### Scenario: Consolidate duplicate ingredients
- **GIVEN** multiple meals using the same ingredient
- **WHEN** generating the shopping list
- **THEN** quantities are combined and duplicates removed

#### Scenario: Adjust quantities for household size
- **GIVEN** a meal plan for a multi-person household
- **WHEN** calculating ingredient quantities
- **THEN** amounts are scaled based on number of people eating each meal

### Requirement: Organize Shopping List by Category
The system SHALL organize shopping list items by store section for efficient shopping.

#### Scenario: Categorize items automatically
- **GIVEN** a generated shopping list
- **WHEN** the list is displayed
- **THEN** items are grouped by category (proteins, vegetables, pantry, dairy, etc.)

#### Scenario: Custom category mapping
- **GIVEN** a shopping list with specific items
- **WHEN** the system categorizes them
- **THEN** common items are mapped to appropriate store sections

### Requirement: Export Shopping List
The system SHALL support exporting the shopping list in multiple formats.

#### Scenario: Export as text
- **GIVEN** a generated shopping list
- **WHEN** the user chooses text export
- **THEN** a plain text version is generated suitable for copying

#### Scenario: Export as Markdown
- **GIVEN** a generated shopping list
- **WHEN** the user chooses Markdown export
- **THEN** a formatted Markdown document is generated with categories as headers

#### Scenario: Export as PDF
- **GIVEN** a generated shopping list
- **WHEN** the user chooses PDF export
- **THEN** a printable PDF is generated with organized layout

### Requirement: Budget Estimation
The system SHALL provide an estimated budget for the shopping list.

#### Scenario: Calculate estimated cost
- **GIVEN** a shopping list with quantities
- **WHEN** the list is generated
- **THEN** an estimated total cost is displayed based on average prices

#### Scenario: Compare to budget target
- **GIVEN** a user-specified budget target
- **WHEN** the estimated cost is calculated
- **THEN** the system shows whether the plan is within budget

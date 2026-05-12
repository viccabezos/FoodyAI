# shopping-list Specification

## Purpose
TBD - created by archiving change milestone-3-shopping-feedback. Update Purpose after archive.
## Requirements
### Requirement: Generate Shopping List from Saved Meal Plan
The system SHALL generate a household-scoped shopping list from a saved meal plan that reflects the meals the household intends to cook.

#### Scenario: Build list from current meal plan
- **GIVEN** a saved meal plan exists for a household
- **WHEN** the user requests a shopping list for that plan
- **THEN** the system derives a shopping list from the persisted meals and ingredients for that plan

#### Scenario: Rebuild list after meal edits
- **GIVEN** a shopping list was generated from a meal plan
- **WHEN** the meal plan is edited or a meal is regenerated
- **THEN** the system can refresh the shopping list so it reflects the latest saved meals

### Requirement: Consolidate and Organize Shopping Items
The system SHALL normalize shopping items so users can shop efficiently from a single combined list.

#### Scenario: Merge duplicate ingredients
- **GIVEN** multiple meals in the same plan use the same ingredient
- **WHEN** the shopping list is generated
- **THEN** the system combines those ingredients into one aggregated shopping item when units are compatible

#### Scenario: Group by shopping category
- **GIVEN** a generated shopping list contains items from multiple store sections
- **WHEN** the list is displayed or exported
- **THEN** the items are grouped by category such as produce, protein, dairy, or pantry

#### Scenario: Respect household participation
- **GIVEN** meal servings differ based on which household members eat a meal
- **WHEN** shopping quantities are calculated
- **THEN** the system scales ingredient totals using the participating household members for each meal

### Requirement: Export Shopping List
The system SHALL provide lightweight export formats for generated shopping lists.

#### Scenario: Copy plain text export
- **GIVEN** a generated shopping list exists
- **WHEN** the user chooses plain text export
- **THEN** the system produces a copyable text representation of the list

#### Scenario: Share markdown export
- **GIVEN** a generated shopping list exists
- **WHEN** the user chooses markdown export
- **THEN** the system produces markdown grouped by shopping category

#### Scenario: Produce printable output
- **GIVEN** a generated shopping list exists
- **WHEN** the user chooses printable export
- **THEN** the system provides PDF-friendly output suitable for printing or download


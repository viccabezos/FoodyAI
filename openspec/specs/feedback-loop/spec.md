# feedback-loop Specification

## Purpose
TBD - created by archiving change milestone-3-shopping-feedback. Update Purpose after archive.
## Requirements
### Requirement: Capture Meal and Weekly Feedback
The system SHALL capture feedback for meals in a generated plan and for the overall week.

#### Scenario: Rate an individual meal
- **GIVEN** a household has a saved meal plan
- **WHEN** the user submits feedback for a specific meal
- **THEN** the system stores a rating and optional notes linked to that meal and plan

#### Scenario: Submit weekly review
- **GIVEN** a saved meal plan has been used during the week
- **WHEN** the user completes a weekly review
- **THEN** the system stores overall comments and any summary feedback for that plan week

### Requirement: Maintain Editable Feedback History
The system SHALL preserve feedback history while allowing updates to prior entries.

#### Scenario: View prior feedback
- **GIVEN** feedback has been submitted for past plans
- **WHEN** the user opens feedback history
- **THEN** the system shows ratings and notes organized by week or meal plan

#### Scenario: Update prior feedback
- **GIVEN** an existing feedback entry exists for a meal or week
- **WHEN** the user edits that feedback
- **THEN** the system saves the updated feedback and uses the latest entry in future planning context

### Requirement: Use Feedback in Future Meal Generation
The system SHALL use stored feedback signals to improve later meal plans for the household.

#### Scenario: Reinforce positive patterns
- **GIVEN** prior feedback shows repeated positive responses to certain meals or ingredients
- **WHEN** a future meal plan is generated
- **THEN** the generation context favors similar meals or ingredients for that household

#### Scenario: Avoid repeated negative outcomes
- **GIVEN** prior feedback shows repeated negative responses to certain meals, ingredients, or recent repeats
- **WHEN** a future meal plan is generated
- **THEN** the generation context avoids or deprioritizes those patterns

#### Scenario: Keep learning explainable
- **GIVEN** feedback influences future meal generation
- **WHEN** the system derives preference signals from feedback
- **THEN** the stored feedback history remains available so the household can review and edit the source signals


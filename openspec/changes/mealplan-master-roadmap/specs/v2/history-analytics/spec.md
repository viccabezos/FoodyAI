## ADDED Requirements

### Requirement: Meal Plan History
The system SHALL maintain a comprehensive history of all past meal plans.

#### Scenario: Browse historical plans
- **GIVEN** a user with multiple weeks of meal plans
- **WHEN** they access the history
- **THEN** they see all past plans organized by date with ratings

#### Scenario: Reuse past plans
- **GIVEN** a historical meal plan
- **WHEN** the user wants to reuse it
- **THEN** they can duplicate it for a new week

#### Scenario: Plan statistics
- **GIVEN** a user's meal plan history
- **WHEN** viewing analytics
- **THEN** they see metrics like variety score, budget adherence, satisfaction ratings

### Requirement: Receipt Scanning
The system SHALL support scanning receipts to track actual spending.

#### Scenario: Upload receipt photo
- **GIVEN** a user with a paper receipt
- **WHEN** they take a photo and upload it
- **THEN** the system extracts items and prices using OCR

#### Scenario: Compare estimated vs actual
- **GIVEN** both estimated budget and scanned receipt
- **WHEN** viewing the comparison
- **THEN** the system shows variance between estimated and actual costs

#### Scenario: Track spending over time
- **GIVEN** multiple scanned receipts over weeks
- **WHEN** viewing spending analytics
- **THEN** the user sees trends in grocery spending

### Requirement: Advanced Analytics
The system SHALL provide insights into eating habits and preferences.

#### Scenario: Nutrition overview
- **GIVEN** a history of meal plans
- **WHEN** viewing nutrition analytics
- **THEN** the user sees aggregated nutritional information over time

#### Scenario: Preference evolution
- **GIVEN** months of feedback data
- **WHEN** viewing preference trends
- **THEN** the system shows how tastes have evolved

#### Scenario: Cost optimization suggestions
- **GIVEN** spending and meal data
- **WHEN** analyzing patterns
- **THEN** the system suggests ways to reduce costs while maintaining quality

### Requirement: Household Plan Sharing
The system SHALL allow sharing meal plans between households.

#### Scenario: Share plan with friends
- **GIVEN** a successful meal plan
- **WHEN** the user chooses to share
- **THEN** they can send it to another household via link or email

#### Scenario: Import shared plan
- **GIVEN** a shared plan link
- **WHEN** another user opens it
- **THEN** they can view and adapt it for their own household

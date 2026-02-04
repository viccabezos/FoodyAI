## ADDED Requirements

### Requirement: Collect Weekly Feedback
The system SHALL collect feedback at the end of each week to improve future meal plans.

#### Scenario: Prompt for weekly feedback
- **GIVEN** a completed week with a meal plan
- **WHEN** the week ends or user accesses feedback section
- **THEN** the system prompts for feedback on the week's meals

#### Scenario: Rate individual meals
- **GIVEN** a completed meal plan
- **WHEN** the user provides feedback
- **THEN** they can rate each meal as success or disappointment

#### Scenario: Add qualitative notes
- **GIVEN** a meal being rated
- **WHEN** the user provides feedback
- **THEN** they can add text notes (e.g., "too spicy", "loved the sauce")

### Requirement: Track Food Preferences
The system SHALL maintain and update food preferences based on user feedback.

#### Scenario: Discover new dislikes
- **GIVEN** feedback indicating a user disliked a specific ingredient
- **WHEN** the feedback is submitted
- **THEN** the ingredient is added to the user's dislike list

#### Scenario: Confirm preferences over time
- **GIVEN** multiple feedback entries about the same food
- **WHEN** the system analyzes patterns
- **THEN** strong preferences are reinforced in the member profile

### Requirement: Incorporate Feedback into Future Plans
The system SHALL use collected feedback to improve subsequent meal plan generations.

#### Scenario: Avoid disliked foods
- **GIVEN** a user has indicated dislikes through feedback
- **WHEN** generating the next meal plan
- **THEN** those foods are excluded or minimized

#### Scenario: Learn from successful meals
- **GIVEN** positive feedback on certain meal types or ingredients
- **WHEN** generating future plans
- **THEN** similar meals are prioritized

#### Scenario: Prevent meal repetition
- **GIVEN** a history of meal plans and feedback
- **WHEN** generating a new plan
- **THEN** recently served meals are avoided to ensure variety

### Requirement: View Feedback History
The system SHALL allow users to review past feedback.

#### Scenario: Access historical feedback
- **GIVEN** multiple weeks of feedback exist
- **WHEN** the user views their feedback history
- **THEN** they see ratings and notes organized by week

#### Scenario: Update past feedback
- **GIVEN** existing feedback for a past meal
- **WHEN** the user updates their rating or notes
- **THEN** the changes are saved and will affect future meal generation

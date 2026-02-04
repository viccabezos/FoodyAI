## ADDED Requirements

### Requirement: Define Product Capabilities
The system SHALL document all product capabilities organized by version (V1/MVP and V2/Future).

#### Scenario: Document V1 capabilities
- **GIVEN** the MVP scope is defined
- **WHEN** reviewing the roadmap
- **THEN** all V1 capabilities are documented in specs/v1/ with detailed requirements

#### Scenario: Document V2 capabilities
- **GIVEN** the future product vision is defined
- **WHEN** reviewing the roadmap
- **THEN** all V2 capabilities are documented in specs/v2/ with high-level requirements

#### Scenario: Clear version separation
- **GIVEN** the roadmap structure
- **WHEN** navigating capabilities
- **THEN** V1 and V2 capabilities are visually separated in different folders

### Requirement: Define Milestone Structure
The system SHALL break down the roadmap into implementable milestones.

#### Scenario: Extract Milestone 1
- **GIVEN** the household-management capability
- **WHEN** extracting Milestone 1
- **THEN** it includes Convex setup, household CRUD, and PDF upload

#### Scenario: Extract Milestone 2
- **GIVEN** the meal-generation capability
- **WHEN** extracting Milestone 2
- **THEN** it includes AI SDK integration and meal plan generation

#### Scenario: Extract Milestone 3
- **GIVEN** the shopping-list and feedback-loop capabilities
- **WHEN** extracting Milestone 3
- **THEN** it includes shopping list generation and feedback collection

#### Scenario: Extract Milestone 4
- **GIVEN** the auth-system capability
- **WHEN** extracting Milestone 4
- **THEN** it includes Clerk integration and UI polish

### Requirement: Maintain Capability References
The system SHALL track which capabilities are implemented in which milestones.

#### Scenario: Map capabilities to milestones
- **GIVEN** all capabilities are defined
- **WHEN** reviewing the roadmap
- **THEN** each capability is mapped to its implementing milestone(s)

#### Scenario: Track implementation status
- **GIVEN** milestones are being implemented
- **WHEN** updating the roadmap
- **THEN** the status of each capability reflects current implementation state

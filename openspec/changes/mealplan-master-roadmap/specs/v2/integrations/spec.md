## ADDED Requirements

### Requirement: Online Grocery Integration
The system SHALL integrate with major grocery retailers for direct shopping list import.

#### Scenario: Connect to Leclerc Drive
- **GIVEN** a user with a Leclerc account
- **WHEN** they choose to import their shopping list
- **THEN** items are automatically added to their Leclerc Drive cart

#### Scenario: Connect to Carrefour
- **GIVEN** a user with a Carrefour account
- **WHEN** they choose to import their shopping list
- **THEN** items are matched and added to their Carrefour cart

#### Scenario: Multi-retailer support
- **GIVEN** a shopping list with items from different categories
- **WHEN** the user chooses split shopping
- **THEN** the system suggests optimal retailer for each item

### Requirement: Promotion-Based Suggestions
The system SHALL incorporate current promotions into meal planning suggestions.

#### Scenario: Suggest meals based on weekly deals
- **GIVEN** current promotions at connected retailers
- **WHEN** generating a meal plan
- **THEN** the system suggests meals featuring discounted ingredients

#### Scenario: Show potential savings
- **GIVEN** a meal plan with promotion-eligible items
- **WHEN** viewing the shopping list
- **THEN** the system displays estimated savings from current promotions

### Requirement: Price Comparison
The system SHALL compare prices across retailers for shopping list items.

#### Scenario: Compare item prices
- **GIVEN** a shopping list
- **WHEN** the user requests price comparison
- **THEN** the system shows prices for each item at different retailers

#### Scenario: Optimize shopping route
- **GIVEN** prices from multiple retailers
- **WHEN** the user wants to minimize cost
- **THEN** the system suggests optimal shopping strategy (single store vs multiple)

## ADDED Requirements

### Requirement: Multi-User Household Support
The system SHALL allow multiple registered users to collaborate within a single household through an invitation system.

#### Scenario: User invites partner to household
- **GIVEN** a user with an existing household
- **WHEN** they send an invitation to another registered user's email
- **THEN** the invitation is created with pending status and the invitee receives an email

#### Scenario: Partner accepts household invitation
- **GIVEN** a user has received a household invitation
- **WHEN** they accept the invitation
- **THEN** they are added to the household as a member with default permissions

#### Scenario: Decline household invitation
- **GIVEN** a user has received a household invitation
- **WHEN** they decline the invitation
- **THEN** the invitation is marked as declined and the sender is notified

#### Scenario: View pending invitations
- **GIVEN** a household with pending invitations
- **WHEN** a manager views the household settings
- **THEN** they see all pending invitations with option to cancel

### Requirement: Permission Management
The system SHALL support role-based permissions within a household, allowing managers to control access levels.

#### Scenario: Creator has full manager permissions
- **GIVEN** a newly created household
- **WHEN** the creator accesses household settings
- **THEN** they have full manager permissions including delete household and manage permissions

#### Scenario: Promote member to co-manager
- **GIVEN** a household with multiple user members
- **WHEN** a manager promotes another member to co-manager
- **THEN** both users have equal manager permissions

#### Scenario: Demote co-manager to member
- **GIVEN** a household with multiple managers
- **WHEN** a manager demotes another manager
- **THEN** the demoted user becomes a regular member with limited permissions

#### Scenario: Non-manager views household
- **GIVEN** a household member without manager permissions
- **WHEN** they access household settings
- **THEN** they can view data but cannot modify household settings or remove other members

#### Scenario: Non-manager edits own profile
- **GIVEN** a regular household member
- **WHEN** they edit their own dietary constraints and preferences
- **THEN** the changes are saved successfully

#### Scenario: Non-manager cannot delete household
- **GIVEN** a regular household member
- **WHEN** they attempt to delete the household
- **THEN** the action is denied with appropriate error message

### Requirement: Mixed Household Member Types
The system SHALL support both user members (with accounts) and managed members (data-only profiles) within the same household.

#### Scenario: Household with user and managed members
- **GIVEN** a household with two adult users (parents) and two managed members (children)
- **WHEN** viewing the household member list
- **THEN** all four members are visible with indicators showing their member type

#### Scenario: User member creates managed member
- **GIVEN** a manager in a multi-user household
- **WHEN** they add a managed member (e.g., child, pet)
- **THEN** the managed member is added without requiring a user account

#### Scenario: Convert managed member to user member
- **GIVEN** a managed member profile (e.g., child becomes teen with own account)
- **WHEN** the child creates their own account and accepts invitation
- **THEN** the managed member profile is linked to the new user account

### Requirement: Household Collaboration Features
The system SHALL enable seamless collaboration between household members with real-time updates.

#### Scenario: Real-time updates across devices
- **GIVEN** two users in the same household on different devices
- **WHEN** one user updates the meal plan
- **THEN** the other user sees the update immediately without refreshing

#### Scenario: Activity log for household
- **GIVEN** a multi-user household
- **WHEN** significant actions occur (meal plan created, shopping list generated)
- **THEN** an activity log shows who performed each action and when

#### Scenario: Leave household
- **GIVEN** a user member of a household
- **WHEN** they choose to leave the household
- **THEN** they are removed from the household but their historical data is preserved

#### Scenario: Transfer ownership
- **GIVEN** a household creator who wants to leave
- **WHEN** they transfer ownership to another manager
- **THEN** the new owner has full control and the original creator can leave safely

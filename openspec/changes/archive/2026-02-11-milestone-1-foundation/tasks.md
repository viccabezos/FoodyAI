## 1. Convex Setup
- [x] 1.1 Initialize Convex project (`npx convex dev`)
- [x] 1.2 Create schema.ts with households and persons tables
- [x] 1.3 Set up Convex dev environment
- [x] 1.4 Configure Convex environment variables

## 2. Database Schema
- [x] 2.1 Define households table (id, name, ownerId, createdAt)
- [x] 2.2 Define persons table (id, householdId, name, constraints, preferences, mealsConfig, goals)
- [x] 2.3 Add indexes for efficient queries (by_household)
- [x] 2.4 Define TypeScript types for all entities

## 3. Household Management API
- [x] 3.1 Create mutation: createHousehold(name)
- [x] 3.2 Create query: getHousehold(id)
- [x] 3.3 Create query: getMyHousehold() - returns household for current user
- [x] 3.4 Create mutation: updateHousehold(id, updates)

## 4. Member Management API
- [x] 4.1 Create mutation: addPerson(householdId, personData)
- [x] 4.2 Create query: getPersonsByHousehold(householdId)
- [x] 4.3 Create mutation: updatePerson(id, updates)
- [x] 4.4 Create mutation: removePerson(id)
- [x] 4.5 Create query: getPerson(id) - for editing

## 5. PDF Upload
- [x] 5.1 Set up Convex file storage
- [x] 5.2 Create mutation: generateUploadUrl()
- [x] 5.3 Create mutation: uploadDietaryPDF(personId, file)
- [x] 5.4 Create query: getPDFUrl(fileId)
- [x] 5.5 Add PDF metadata to person record

## 6. UI Components
- [x] 6.1 Create HouseholdForm component (create/edit)
- [x] 6.2 Create HouseholdView component (display household + members)
- [x] 6.3 Create PersonForm component (add/edit member)
- [x] 6.4 Create PersonList component (display all members)
- [x] 6.5 Create PDFUpload component (file upload UI)

## 7. Pages
- [x] 7.1 Create /household page (main household management)
- [x] 7.2 Create /household/new page (create household)
- [x] 7.3 Create /person/new page (add member)
- [x] 7.4 Create /person/[id]/edit page (edit member)

## 8. Testing & Validation
- [x] 8.1 Test household CRUD operations
- [x] 8.2 Test member CRUD operations
- [x] 8.3 Test PDF upload functionality
- [x] 8.4 Validate all scenarios from spec
- [x] 8.5 Run lint and type checks

## 9. Documentation
- [x] 9.1 Update README with Convex setup instructions
- [x] 9.2 Document API endpoints
- [x] 9.3 Add component usage examples

## Context
This is the first milestone of the meal planning application. We need to establish the foundational data model and basic CRUD operations before building AI generation features.

## Goals / Non-Goals

**Goals:**
- Set up Convex backend infrastructure
- Create household and member data model
- Implement basic CRUD operations
- Enable PDF upload for dietary constraints
- Build simple UI for management

**Non-Goals:**
- AI meal generation (next milestone)
- Shopping lists (future milestone)
- Authentication (Milestone 4)
- Complex UI/UX polish (basic functional UI only)

## Decisions

**Decision: Start without authentication**
- Milestone 1 will use a mock user ID
- Authentication added in Milestone 4
- Keeps scope focused on data model

**Decision: One household per user**
- Simplified data model for MVP
- Can extend later if needed

**Decision: Store PDFs in Convex storage**
- Integrated with Convex backend
- No external storage service needed

**Decision: Text + PDF for constraints**
- Free text for quick entry
- PDF for detailed professional recommendations
- Both stored and used in future AI prompts

## Risks / Trade-offs

**Risk: Schema changes later** → **Mitigation:** Keep schema flexible, use optional fields

**Risk: PDF parsing complexity** → **Mitigation:** Store PDF in milestone 1, parse content in milestone 2

**Risk: No auth = no data isolation** → **Mitigation:** Temporary, auth added in milestone 4

## Migration Plan

**From Milestone 1 to 2:**
- Household data feeds into AI generation
- Member constraints used as AI context
- PDFs parsed for detailed constraints

**Adding Auth Later:**
- Associate existing households with Clerk user IDs
- Migration script to link mock users to real accounts

## Open Questions

- [ ] Should we validate PDF file size limits?
- [ ] Do we need to support multiple PDFs per person?
- [ ] Should household name be unique per user?

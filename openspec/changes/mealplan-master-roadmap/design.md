## Context
This is the master roadmap for an AI-powered meal planning application. It serves as the source of truth for the entire product vision, from MVP to V2 and beyond. Individual milestones will be extracted from this roadmap as separate, implementable changes.

## Goals / Non-Goals

**Goals:**
- Define complete product architecture (MVP + V2)
- Establish clear capability boundaries
- Provide foundation for milestone extraction
- Document technical decisions and trade-offs

**Non-Goals:**
- Detailed implementation of any specific feature
- UI/UX design specifics (handled in milestone changes)
- Final AI provider selection (researched per milestone)
- Performance optimization details (addressed in implementation)

## Decisions

**Decision: Use OpenSpec milestone extraction pattern**
- Create master roadmap with full architecture
- Extract focused milestones for implementation
- Benefits: Clear vision, flexible execution, incremental delivery

**Decision: One household per user account (V1)**
- Simplifies initial data model
- Can extend to multi-household in V2 if needed
- Reduces complexity for MVP

**Decision: Start with free AI tier**
- Use AI SDK for provider flexibility
- Evaluate cost/quality trade-offs per milestone
- Can upgrade to paid tiers based on usage

**Decision: Convex as backend platform**
- Real-time sync out of the box
- File storage integrated
- Serverless functions for AI calls
- Type-safe with TypeScript

## Risks / Trade-offs

**Risk: AI generation quality varies by provider** → **Mitigation:** AI SDK allows easy switching; start with free tier and evaluate

**Risk: PDF parsing accuracy for dietary constraints** → **Mitigation:** Combine with manual text input; clear UI indicating AI interpretation

**Risk: Scope creep between milestones** → **Mitigation:** Strict V1 scope markers; new ideas go to V2 section

**Risk: Convex learning curve** → **Mitigation:** Well-documented schema; start with simple queries

## Migration Plan

**From Master Roadmap to Milestones:**
1. Validate master roadmap specs
2. Extract Milestone 1 as independent change
3. Implement Milestone 1
4. Extract Milestone 2 (can start while M1 in progress)
5. Continue pattern through all milestones
6. Archive master roadmap when all milestones extracted

**Future V2 Migration:**
- V2 capabilities remain in specs/ as placeholders
- When ready, create new changes from V2 specs
- Maintain backward compatibility with V1 data

## Open Questions

- [ ] Which AI provider offers best free tier for structured JSON output?
- [ ] Should we implement real-time collaboration features in V2?
- [ ] What's the pricing model? (Freemium vs paid from start)
- [ ] Partnership opportunities with dieticians/nutritionists?
- [ ] Mobile app in future roadmap?

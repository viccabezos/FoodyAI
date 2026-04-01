## Context
This milestone implements the AI-powered meal generation core of the application. We need to integrate AI SDK, choose a provider, and build the generation pipeline.

## Goals / Non-Goals

**Goals:**
- Integrate AI SDK with a working LLM provider
- Generate structured meal plans from household data
- Support meal regeneration and ingredient substitution
- Build intuitive meal plan UI

**Non-Goals:**
- Recipe details/instructions (V2)
- Shopping list generation (Milestone 3)
- Feedback integration (Milestone 3)
- Complex meal planning algorithms (keep it simple)

## Decisions

**Decision: Use AI SDK for provider flexibility**
- Start with a free/cheap provider (Mistral, Gemini, or GPT-4o-mini)
- Easy to switch providers later
- Structured output via Zod schemas

**Decision: Convex actions for AI calls**
- Actions run on serverless functions
- Handle timeouts and retries
- Keep AI logic separate from queries/mutations

**Decision: Simple prompt engineering approach**
- Clear system prompt with constraints
- Include household context (members, preferences, constraints)
- Include generation parameters (budget, effort, etc.)
- Parse structured output

**Decision: Store raw AI output + parsed data**
- Keep raw response for debugging
- Store parsed structured data for UI
- Allow regeneration with context

## Risks / Trade-offs

**Risk: AI generates inappropriate meals** → **Mitigation:** Structured output validation, clear constraints in prompt, user can regenerate

**Risk: AI costs too high** → **Mitigation:** Start with free tier, cache results, implement rate limiting

**Risk: Generation takes too long** → **Mitigation:** Convex actions handle timeouts, show loading states, stream if possible

**Risk: Hallucinated ingredients** → **Mitigation:** Validation layer, user review before accepting

## Migration Plan

**From Milestone 1 to 2:**
- Household data feeds into AI prompts
- Member constraints become prompt context
- PDF content (if parsed) adds to context
- Generated plans stored in new mealPlans table

**Future improvements:**
- Add recipe database for common meals
- Cache frequent meal combinations
- Learn from user feedback (Milestone 3)

## Open Questions

- [ ] Which AI provider offers best quality/price for French meal planning?
- [ ] Should we pre-generate plans or generate on-demand?
- [ ] How to handle generation failures gracefully?
- [ ] Should we support multiple meal plan variations?

<!-- OPENSPEC:START -->
# OpenSpec Instructions

These instructions are for AI assistants working in this project.

Always open `@/openspec/AGENTS.md` when the request:
- Mentions planning or proposals (words like proposal, spec, change, plan)
- Introduces new capabilities, breaking changes, architecture shifts, or big performance/security work
- Sounds ambiguous and you need the authoritative spec before coding

Use `@/openspec/AGENTS.md` to learn:
- How to create and apply change proposals
- Spec format and conventions
- Project structure and guidelines

Keep this managed block so 'openspec update' can refresh the instructions.

<!-- OPENSPEC:END -->

# AGENTS.md

Instructions for AI coding assistants working in this Next.js project.

## Build/Lint/Test Commands

```bash
# Development
npm run dev          # Start development server

# Build
npm run build        # Production build
npm run start        # Start production server

# Linting
npm run lint         # Run ESLint
npx eslint .         # Run ESLint on all files
npx eslint <file>    # Run ESLint on specific file

# Type checking
npx tsc --noEmit     # Type check without emitting
```

## Code Style Guidelines

### Imports
- Use `@/*` path alias for project imports (configured in tsconfig.json)
- Group imports: React/Next, third-party, then project imports
- Use `type` imports for type-only imports: `import type { Metadata } from "next"`

### Formatting
- 2 spaces indentation
- Single quotes for strings
- Semicolons required
- Max line length: 100 characters

### Types & Naming
- Use TypeScript strict mode
- PascalCase for components, interfaces, types: `HomePage`, `UserProps`
- camelCase for functions, variables: `getUserData`, `isLoading`
- UPPER_CASE for constants: `API_BASE_URL`
- Use explicit return types on exported functions

### React/Next.js Patterns
- Use functional components with default exports for pages
- Use `Readonly<>` for props: `Readonly<{ children: React.ReactNode }>`
- Use Next.js Image component for optimized images
- Use CSS variables for theming (defined in globals.css)

### Error Handling
- Use early returns for guard clauses
- Handle async errors with try/catch
- Validate props with TypeScript types

### Styling (Tailwind CSS v4)
- Use Tailwind utility classes
- Use `@theme inline` for custom CSS variables
- Dark mode support via `.dark` class
- Use `cn()` utility from `lib/utils.ts` for conditional classes

### File Structure
```
app/                 # Next.js App Router
├── page.tsx         # Route pages
├── layout.tsx       # Root layout
└── globals.css      # Global styles
lib/
└── utils.ts         # Utility functions (cn helper)
components/          # React components (when added)
public/              # Static assets
openspec/            # OpenSpec specifications
```

### Git Workflow
- Do NOT commit unless explicitly asked
- Do NOT use `git commit --amend` unless all conditions met
- Check git status before making changes

### OpenSpec Integration
This project uses OpenSpec for spec-driven development. See `@/openspec/AGENTS.md` for:
- Creating change proposals
- Three-stage workflow (Create → Implement → Archive)
- Spec file format and validation
- CLI commands: `openspec list`, `openspec validate`, `openspec archive`

### OpenSpec Project Structure
This project follows a **Master Roadmap → Milestones** pattern:

```
openspec/
├── changes/
│   ├── mealplan-master-roadmap/     # Source of truth for entire product
│   │   ├── specs/v1/                # MVP capabilities
│   │   │   ├── household-management/
│   │   │   ├── meal-generation/
│   │   │   ├── shopping-list/
│   │   │   ├── feedback-loop/
│   │   │   └── auth-system/
│   │   └── specs/v2/                # Future capabilities
│   │       ├── recipe-management/
│   │       ├── integrations/
│   │       └── history-analytics/
│   └── milestone-N-*/               # Extracted implementable chunks
└── specs/                           # Current implemented capabilities
```

**Workflow Rules:**
1. **Master Roadmap** defines the complete product vision (V1 + V2)
2. **Milestones** are extracted from roadmap capabilities as separate changes
3. **Implementation** happens in milestone changes, not the roadmap
4. **V2 ideas** can be added to specs/v2/ during MVP development
5. Always validate changes: `openspec validate <change-id> --strict`

**Current Active Changes:**
- `mealplan-master-roadmap` - Complete product roadmap (read-only reference)
- Future: `milestone-1-foundation`, `milestone-2-ai-core`, etc.

### Key Dependencies
- Next.js 16.1.6 (App Router)
- React 19.2.3
- TypeScript 5
- Tailwind CSS 4
- ESLint 9 with Next.js config
- Radix UI primitives
- Lucide React icons

# Meal Planning App

An AI-powered meal planning application that generates personalized weekly meal plans based on household dietary constraints and preferences.

## Tech Stack

- **Frontend:** Next.js 16 + React 19 + TypeScript + Tailwind CSS v4
- **Backend:** Convex (real-time database + serverless functions)
- **AI:** AI SDK (Vercel) - supports multiple LLM providers
- **Auth:** Clerk (to be integrated in Milestone 4)
- **File Storage:** Convex Storage

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- A Convex account (free tier available)

### Installation

1. **Clone the repository and install dependencies:**
   ```bash
   npm install
   ```

2. **Set up Convex:**
   ```bash
   npx convex dev
   ```
   This will:
   - Prompt you to log in to Convex
   - Create a new Convex project (or connect to existing)
   - Start the Convex dev server
   - Generate TypeScript types

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open the app:**
   Navigate to [http://localhost:3000/household](http://localhost:3000/household)

## Project Structure

```
├── app/                    # Next.js App Router
│   ├── household/         # Household management pages
│   ├── person/            # Person/member management pages
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── household/        # Household components
│   └── person/           # Person components
├── convex/               # Convex backend
│   ├── _generated/       # Auto-generated types
│   ├── households.ts     # Household API
│   ├── persons.ts        # Person API
│   ├── storage.ts        # File storage API
│   └── schema.ts         # Database schema
├── lib/                  # Utility functions
├── openspec/             # OpenSpec specifications
│   └── changes/          # Change proposals
└── public/               # Static assets
```

## Current Milestone: Foundation (Milestone 1)

### ✅ Completed Features

**Household Management:**
- Create a household
- View household details
- Update household name

**Member Management:**
- Add household members
- Edit member profiles (constraints, preferences, goals)
- Remove members
- Configure meal participation (breakfast, lunch, dinner, snacks)

**Dietary Constraints:**
- Free text constraints input
- PDF upload for professional recommendations
- Food preferences (likes/dislikes)
- Dietary goals tracking

### API Endpoints

**Households (`convex/households.ts`):**
- `create(name)` - Create new household
- `get(id)` - Get household by ID
- `getMyHousehold()` - Get current user's household
- `update(id, name)` - Update household

**Persons (`convex/persons.ts`):**
- `add(householdId, ...)` - Add member to household
- `get(id)` - Get person by ID
- `getByHousehold(householdId)` - List household members
- `update(id, ...)` - Update member
- `remove(id)` - Remove member

**Storage (`convex/storage.ts`):**
- `generateUploadUrl()` - Get URL for file upload
- `uploadDietaryPDF(personId, fileId)` - Link PDF to person
- `getPDFUrl(fileId)` - Get URL to view PDF

## Development Workflow

### Running Locally

```bash
# Terminal 1: Convex dev server (keeps types generated)
npx convex dev

# Terminal 2: Next.js dev server
npm run dev
```

### Code Quality

```bash
# Run linter
npm run lint

# Run type checker
npx tsc --noEmit

# Run both
npm run lint && npx tsc --noEmit
```

### Database Schema Changes

When you modify `convex/schema.ts`:
1. Convex automatically detects changes
2. Run `npx convex dev` to apply schema updates
3. Types are regenerated automatically

## Testing

See [TESTING.md](./TESTING.md) for manual testing procedures.

## Roadmap

### Milestone 1: Foundation ✅
- [x] Convex setup
- [x] Household management
- [x] Member management
- [x] PDF upload

### Milestone 2: AI Core (In Progress)
- [ ] AI SDK integration
- [ ] Meal plan generation
- [ ] Structured output schema

### Milestone 3: Shopping & Feedback
- [ ] Shopping list generation
- [ ] Export functionality
- [ ] Feedback collection

### Milestone 4: Auth & Launch
- [ ] Clerk authentication
- [ ] User accounts
- [ ] Production deployment

## Contributing

This project uses OpenSpec for spec-driven development. See `openspec/AGENTS.md` for:
- Creating change proposals
- Three-stage workflow (Create → Implement → Archive)
- Spec format and validation

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Convex Documentation](https://docs.convex.dev)
- [AI SDK Documentation](https://sdk.vercel.ai/docs)

## Deployment

The easiest way to deploy is using [Vercel](https://vercel.com):

1. Push to GitHub
2. Import project in Vercel
3. Add Convex environment variables
4. Deploy!

Check out [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# FoodyAI

# Component Usage Guide

This document provides usage examples for the React components in this project.

## Household Components

### HouseholdView

Displays the current user's household with all members.

```tsx
import { HouseholdView } from '@/components/household/HouseholdView';

export default function HouseholdPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1>My Household</h1>
      <HouseholdView />
    </div>
  );
}
```

**Features:**
- Auto-fetches household data using Convex
- Shows create household prompt if none exists
- Displays household members via PersonList
- Includes "Add Member" button

### HouseholdForm

Form for creating or editing a household.

```tsx
import { HouseholdForm } from '@/components/household/HouseholdForm';

// Create new household
export default function NewHouseholdPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1>Create Household</h1>
      <HouseholdForm />
    </div>
  );
}
```

**Props:** None (uses internal mutation for creation)

**Features:**
- Single field: household name
- Validates non-empty name
- Redirects to `/household` on success

## Person Components

### PersonList

Displays all members of a household.

```tsx
import { PersonList } from '@/components/person/PersonList';
import { Id } from '@/convex/_generated/dataModel';

interface Props {
  householdId: Id<'households'>;
}

export function HouseholdMembers({ householdId }: Props) {
  return (
    <div>
      <h2>Members</h2>
      <PersonList householdId={householdId} />
    </div>
  );
}
```

**Props:**
- `householdId: Id<'households'>` - Required. The household ID to fetch members for

**Features:**
- Auto-fetches members from Convex
- Shows loading state
- Displays empty state when no members
- Shows dietary constraints, preferences, goals
- Displays meal participation badges
- Shows PDF upload status with viewer
- Links to edit page for each member

### PersonForm

Form for adding a new household member.

```tsx
import { PersonForm } from '@/components/person/PersonForm';
import { Id } from '@/convex/_generated/dataModel';

interface Props {
  householdId: Id<'households'>;
}

export function AddMemberPage({ householdId }: Props) {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1>Add Member</h1>
      <PersonForm householdId={householdId} />
    </div>
  );
}
```

**Props:**
- `householdId: Id<'households'>` - Required. Associates new person with this household

**Features:**
- Name (required)
- Dietary constraints (free text)
- Likes/Dislikes (comma-separated)
- Dietary goals (free text)
- Meal participation checkboxes (breakfast, lunch, dinner, snacks)
- Redirects to `/household` on success

### PDFUpload

File upload component for dietary PDFs.

```tsx
import { PDFUpload } from '@/components/person/PDFUpload';
import { Id } from '@/convex/_generated/dataModel';

interface Props {
  personId: Id<'persons'>;
  onUploadComplete?: () => void;
}

export function EditPersonWithPDF({ personId }: Props) {
  return (
    <div>
      <h2>Dietary Information</h2>
      <PDFUpload 
        personId={personId} 
        onUploadComplete={() => console.log('Upload complete!')}
      />
    </div>
  );
}
```

**Props:**
- `personId: Id<'persons'>` - Required. Associates PDF with this person
- `onUploadComplete?: () => void` - Optional callback after successful upload

**Features:**
- Validates file type (PDF only)
- Validates file size (max 10MB)
- Shows upload progress
- Stores file in Convex Storage
- Links file ID to person record
- Error handling with user feedback

### PDFViewer

Displays uploaded PDF with view, download, and preview options.

```tsx
import { PDFViewer } from '@/components/person/PDFViewer';
import { Id } from '@/convex/_generated/dataModel';

interface Props {
  fileId: Id<'_storage'>;
}

export function MemberCard({ constraintsFileId }: Props) {
  if (!constraintsFileId) return null;
  
  return (
    <div>
      <h3>Dietary PDF</h3>
      <PDFViewer fileId={constraintsFileId} />
    </div>
  );
}
```

**Props:**
- `fileId: Id<'_storage'>` - Required. The Convex storage file ID

**Features:**
- Shows "PDF uploaded" badge
- Toggle inline preview (iframe)
- Download link
- Open in new tab link
- Loading state while fetching URL
- Error state if PDF not found

## Component Patterns

### Data Fetching with Convex

All components use Convex hooks for real-time data:

```tsx
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';

function MyComponent() {
  // Fetch data
  const data = useQuery(api.myModule.getData);
  
  // Mutate data
  const updateData = useMutation(api.myModule.update);
  
  if (data === undefined) return <div>Loading...</div>;
  if (data === null) return <div>Not found</div>;
  
  return <div>{data.name}</div>;
}
```

### Form Handling Pattern

```tsx
const [formData, setFormData] = useState({
  name: '',
  email: '',
});

const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { name, value } = e.target;
  setFormData(prev => ({ ...prev, [name]: value }));
};

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  await mutation(formData);
};
```

### ID Type Safety

Always use Convex ID types for type safety:

```tsx
import { Id } from '@/convex/_generated/dataModel';

interface Props {
  householdId: Id<'households'>;
  personId: Id<'persons'>;
  fileId: Id<'_storage'>;
}
```

## Styling Conventions

- Use Tailwind CSS utility classes
- Follow 2-space indentation
- Use single quotes for strings
- Max line length: 100 characters
- Use `cn()` utility from `lib/utils.ts` for conditional classes

Example:
```tsx
<div className={cn(
  'base-classes',
  isActive && 'active-classes',
  isDisabled && 'opacity-50'
)}>
```

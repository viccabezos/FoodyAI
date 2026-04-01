import { HouseholdForm } from '@/components/household/HouseholdForm';

export default function NewHouseholdPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Create New Household</h1>
      <HouseholdForm />
    </div>
  );
}

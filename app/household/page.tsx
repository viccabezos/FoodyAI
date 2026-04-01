import { HouseholdView } from '@/components/household/HouseholdView';

export default function HouseholdPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">My Household</h1>
      <HouseholdView />
    </div>
  );
}

import Link from 'next/link';
import { HouseholdView } from '@/components/household/HouseholdView';

export default function HouseholdPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-4 flex items-center gap-4 text-sm">
        <Link href="/" className="text-blue-600 hover:text-blue-800">
          Home
        </Link>
        <Link href="/meal-plan" className="text-blue-600 hover:text-blue-800">
          Meal Plans
        </Link>
      </div>
      <h1 className="text-3xl font-bold mb-6">My Household</h1>
      <HouseholdView />
    </div>
  );
}

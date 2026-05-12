import Link from 'next/link';
import { HouseholdForm } from '@/components/household/HouseholdForm';

export default function NewHouseholdPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-4 flex items-center gap-4 text-sm">
        <Link href="/" className="text-blue-600 hover:text-blue-800">
          Home
        </Link>
        <Link href="/household" className="text-blue-600 hover:text-blue-800">
          Back to Household
        </Link>
      </div>
      <h1 className="text-3xl font-bold mb-6">Create New Household</h1>
      <HouseholdForm />
    </div>
  );
}

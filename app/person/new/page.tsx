'use client';

import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { PersonForm } from '@/components/person/PersonForm';
import Link from 'next/link';

export default function NewPersonPage() {
  const household = useQuery(api.households.getMyHousehold);
  
  if (household === undefined) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8">
        <div className="mb-4 flex items-center gap-4 text-sm">
          <Link href="/" className="text-blue-600 hover:text-blue-800">
            Home
          </Link>
          <Link href="/household" className="text-blue-600 hover:text-blue-800">
            Back to Household
          </Link>
        </div>
        <div>Loading...</div>
      </div>
    );
  }
  
  if (household === null) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-4 flex items-center gap-4 text-sm">
          <Link href="/" className="text-blue-600 hover:text-blue-800">
            Home
          </Link>
          <Link href="/household" className="text-blue-600 hover:text-blue-800">
            Back to Household
          </Link>
        </div>
        <p>Please create a household first.</p>
        <Link href="/household/new" className="text-blue-600 hover:underline">
          Create Household
        </Link>
      </div>
    );
  }
  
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
      <h1 className="text-3xl font-bold mb-6">Add Household Member</h1>
      <PersonForm householdId={household._id} />
    </div>
  );
}

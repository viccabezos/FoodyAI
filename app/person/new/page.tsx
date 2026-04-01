'use client';

import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { PersonForm } from '@/components/person/PersonForm';
import Link from 'next/link';

export default function NewPersonPage() {
  const household = useQuery(api.households.getMyHousehold);
  
  if (household === undefined) {
    return <div>Loading...</div>;
  }
  
  if (household === null) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p>Please create a household first.</p>
        <Link href="/household/new" className="text-blue-600 hover:underline">
          Create Household
        </Link>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Add Household Member</h1>
      <PersonForm householdId={household._id} />
    </div>
  );
}

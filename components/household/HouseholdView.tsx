'use client';

import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { PersonList } from '@/components/person/PersonList';
import Link from 'next/link';

export function HouseholdView() {
  const household = useQuery(api.households.getMyHousehold);
  
  if (household === undefined) {
    return <div>Loading...</div>;
  }
  
  if (household === null) {
    return (
      <div className="text-center py-8">
        <p className="mb-4">You don&apos;t have a household yet.</p>
        <Link
          href="/household/new"
          className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Create Household
        </Link>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="border rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-2">{household.name}</h2>
        <p className="text-gray-600">
          Created: {new Date(household.createdAt).toLocaleDateString()}
        </p>
      </div>
      
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Household Members</h3>
          <Link
            href="/person/new"
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
          >
            Add Member
          </Link>
        </div>
        
        <PersonList householdId={household._id} />
      </div>
      
      <div className="border rounded-lg p-6 bg-blue-50">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-semibold">Meal Planning</h3>
            <p className="text-gray-600 mt-1">Generate AI-powered meal plans for your household</p>
          </div>
          <Link
            href="/meal-plan/new"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Generate Meal Plan
          </Link>
        </div>
      </div>
    </div>
  );
}

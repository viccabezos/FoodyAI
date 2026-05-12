'use client';

import { useQuery } from 'convex/react';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { PersonList } from '@/components/person/PersonList';
import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';

export function HouseholdView() {
  const hasClerk = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  const household = useQuery(api.households.getMyHousehold);
  const resetMyData = useMutation(api.households.resetMyData);
  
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
  
  const handleReset = async () => {
    if (!confirm('Reset your local household data? This removes members, meal plans, shopping lists, and feedback.')) {
      return;
    }

    try {
      await resetMyData();
    } catch (error) {
      console.error('Failed to reset household data:', error);
      alert('Failed to reset data. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="border rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold mb-2">{household.name}</h2>
            <p className="text-gray-600">
              Created: {new Date(household.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleReset}
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
            >
              Reset local data
            </button>
            {hasClerk ? <UserButton afterSignOutUrl="/" /> : null}
          </div>
        </div>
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

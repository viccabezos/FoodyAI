'use client';

import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { MealPlanGenerator } from '@/components/mealPlan/MealPlanGenerator';
import Link from 'next/link';

export default function NewMealPlanPage() {
  const household = useQuery(api.households.getMyHousehold);

  if (household === undefined) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-4 flex items-center gap-4 text-sm">
          <Link href="/" className="text-blue-600 hover:text-blue-800">
            Home
          </Link>
          <Link href="/meal-plan" className="text-blue-600 hover:text-blue-800">
            Back to Meal Plans
          </Link>
        </div>
        <div>Loading...</div>
      </div>
    );
  }

  if (household === null) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-4 flex items-center gap-4 text-sm">
          <Link href="/" className="text-blue-600 hover:text-blue-800">
            Home
          </Link>
          <Link href="/meal-plan" className="text-blue-600 hover:text-blue-800">
            Back to Meal Plans
          </Link>
        </div>
        <div className="text-center py-8">
          <p className="mb-4">You need to create a household first.</p>
          <Link
            href="/household/new"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Create Household
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-6 flex items-center gap-4 text-sm">
        <Link href="/" className="text-blue-600 hover:text-blue-800">
          Home
        </Link>
        <Link href="/meal-plan" className="text-blue-600 hover:text-blue-800">
          ← Back to Meal Plans
        </Link>
      </div>

      <h1 className="text-3xl font-bold mb-6">Generate New Meal Plan</h1>
      
      <MealPlanGenerator householdId={household._id} />
    </div>
  );
}

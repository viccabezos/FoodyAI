'use client';

import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import Link from 'next/link';

export function MealPlanList() {
  const household = useQuery(api.households.getMyHousehold);
  const mealPlans = useQuery(
    api.mealPlans.getByHousehold,
    household?._id ? { householdId: household._id } : 'skip'
  );

  if (household === undefined) {
    return <div>Loading...</div>;
  }

  if (household === null) {
    return (
      <div className="text-center py-8">
        <p className="mb-4">You need to create a household first.</p>
        <Link
          href="/household/new"
          className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Create Household
        </Link>
      </div>
    );
  }

  if (mealPlans === undefined) {
    return <div>Loading meal plans...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Your Meal Plans</h2>
        <Link
          href="/meal-plan/new"
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Generate New Plan
        </Link>
      </div>

      {mealPlans.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-600 mb-4">No meal plans yet.</p>
          <p className="text-sm text-gray-500 mb-4">Generate your first AI-powered meal plan!</p>
          <Link
            href="/meal-plan/new"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
          >
            Create Meal Plan
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {mealPlans.map((plan) => {
            const weekStart = new Date(plan.weekStart);
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekEnd.getDate() + 6);

            return (
              <Link
                key={plan._id}
                href={`/meal-plan/${plan._id}`}
                className="block border rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-lg">
                      Week of {weekStart.toLocaleDateString()}
                    </h3>
                    <p className="text-gray-600 text-sm mt-1">
                      {weekStart.toLocaleDateString()} - {weekEnd.toLocaleDateString()}
                    </p>
                    
                    <div className="flex gap-2 mt-2">
                      {plan.params.budget && (
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                          {plan.params.budget}
                        </span>
                      )}
                      {plan.params.effort && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {plan.params.effort}
                        </span>
                      )}
                      {plan.params.cuisine && (
                        <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                          {plan.params.cuisine}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <span className="text-gray-400">→</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

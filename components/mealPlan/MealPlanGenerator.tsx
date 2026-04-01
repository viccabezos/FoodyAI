'use client';

import { useState } from 'react';
import { useQuery, useAction } from 'convex/react';
import { useRouter } from 'next/navigation';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

interface MealPlanGeneratorProps {
  householdId: Id<'households'>;
}

export function MealPlanGenerator({ householdId }: MealPlanGeneratorProps) {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);
  const [params, setParams] = useState({
    budget: '',
    effort: '',
    cuisine: '',
  });

  const household = useQuery(api.households.get, { id: householdId });
  const persons = useQuery(api.persons.getByHousehold, { householdId });
  const generateMealPlan = useAction(api.mealGeneration.generateMealPlan);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);

    try {
      // Get current week's Monday
      const now = new Date();
      const dayOfWeek = now.getDay();
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      const monday = new Date(now);
      monday.setDate(now.getDate() - daysToMonday);
      monday.setHours(0, 0, 0, 0);

      const result = await generateMealPlan({
        householdId,
        weekStart: monday.getTime(),
        params: {
          budget: params.budget || undefined,
          effort: params.effort || undefined,
          cuisine: params.cuisine || undefined,
        },
      });

      router.push(`/meal-plan/${result.mealPlanId}`);
    } catch (error) {
      console.error('Failed to generate meal plan:', error);
      alert('Failed to generate meal plan. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setParams(prev => ({ ...prev, [name]: value }));
  };

  if (household === undefined || persons === undefined) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 p-4 rounded-lg">
        <h3 className="font-semibold mb-2">Household Context</h3>
        <p><strong>{household?.name}</strong> - {persons?.length || 0} members</p>
        
        {persons && persons.length > 0 && (
          <div className="mt-2 text-sm">
            <p className="font-medium">Members:</p>
            <ul className="list-disc list-inside mt-1">
              {persons.map(person => (
                <li key={person._id}>
                  {person.name}
                  {person.constraints && ` - ${person.constraints}`}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="budget" className="block text-sm font-medium mb-1">
              Budget
            </label>
            <select
              id="budget"
              name="budget"
              value={params.budget}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option value="">Any</option>
              <option value="low">Budget-friendly</option>
              <option value="medium">Moderate</option>
              <option value="high">Premium</option>
            </select>
          </div>

          <div>
            <label htmlFor="effort" className="block text-sm font-medium mb-1">
              Cooking Effort
            </label>
            <select
              id="effort"
              name="effort"
              value={params.effort}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option value="">Any</option>
              <option value="quick">Quick (under 30 min)</option>
              <option value="moderate">Moderate (30-60 min)</option>
              <option value="elaborate">Elaborate (over 60 min)</option>
            </select>
          </div>

          <div>
            <label htmlFor="cuisine" className="block text-sm font-medium mb-1">
              Cuisine Preference
            </label>
            <select
              id="cuisine"
              name="cuisine"
              value={params.cuisine}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option value="">Any</option>
              <option value="french">French</option>
              <option value="italian">Italian</option>
              <option value="asian">Asian</option>
              <option value="mediterranean">Mediterranean</option>
              <option value="mexican">Mexican</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={isGenerating}
          className="w-full px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 font-semibold"
        >
          {isGenerating ? 'Generating Meal Plan...' : 'Generate Weekly Meal Plan'}
        </button>
      </form>
    </div>
  );
}

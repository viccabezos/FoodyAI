'use client';

import { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { MealCard } from './MealCard';

interface MealPlanViewProps {
  mealPlanId: Id<'mealPlans'>;
}

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function MealPlanView({ mealPlanId }: MealPlanViewProps) {
  const [selectedDay, setSelectedDay] = useState(0);
  
  const mealPlan = useQuery(api.mealPlans.get, { id: mealPlanId });
  const deletePlan = useMutation(api.mealPlans.deletePlan);

  if (mealPlan === undefined) {
    return <div className="container mx-auto px-4 py-8">Loading meal plan...</div>;
  }

  if (mealPlan === null) {
    return <div className="container mx-auto px-4 py-8">Meal plan not found</div>;
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this meal plan?')) return;
    
    try {
      await deletePlan({ id: mealPlanId });
      window.location.href = '/meal-plan';
    } catch (error) {
      console.error('Failed to delete meal plan:', error);
      alert('Failed to delete meal plan');
    }
  };

  const currentDay = mealPlan.days[selectedDay];
  const weekStart = new Date(mealPlan.weekStart);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Weekly Meal Plan</h2>
          <p className="text-gray-600">
            {weekStart.toLocaleDateString()} - {weekEnd.toLocaleDateString()}
          </p>
          {mealPlan.params.budget && (
            <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded mt-2 inline-block">
              {mealPlan.params.budget} budget
            </span>
          )}
          {mealPlan.params.effort && (
            <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded mt-2 inline-block ml-2">
              {mealPlan.params.effort} effort
            </span>
          )}
          {mealPlan.params.cuisine && (
            <span className="text-sm bg-purple-100 text-purple-800 px-2 py-1 rounded mt-2 inline-block ml-2">
              {mealPlan.params.cuisine}
            </span>
          )}
        </div>
        
        <button
          onClick={handleDelete}
          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Delete Plan
        </button>
      </div>

      {/* Day Selector */}
      <div className="flex flex-wrap gap-2">
        {DAYS_OF_WEEK.map((day, index) => (
          <button
            key={day}
            onClick={() => setSelectedDay(index)}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              selectedDay === index
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Day's Meals */}
      {currentDay && (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold">{DAYS_OF_WEEK[selectedDay]}</h3>
          
          {currentDay.meals.length > 0 ? (
            <div className="grid gap-4">
              {currentDay.meals.map((meal, mealIndex) => (
                <MealCard
                  key={`${currentDay.day}-${mealIndex}`}
                  meal={meal}
                  dayIndex={selectedDay}
                  mealIndex={mealIndex}
                  mealPlanId={mealPlanId}
                />
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No meals planned for this day.</p>
          )}
        </div>
      )}

      {/* Weekly Overview */}
      <div className="mt-8 pt-6 border-t">
        <h3 className="text-lg font-semibold mb-4">Weekly Overview</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Day</th>
                <th className="text-left py-2">Meals</th>
              </tr>
            </thead>
            <tbody>
              {mealPlan.days.map((day) => (
                <tr key={day.day} className="border-b">
                  <td className="py-2 capitalize font-medium">{day.day}</td>
                  <td className="py-2">
                    {day.meals.map(m => m.name).join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

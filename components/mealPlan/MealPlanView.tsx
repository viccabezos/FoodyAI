'use client';

import { useEffect, useState } from 'react';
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
  const [exportFormat, setExportFormat] = useState<'plain_text' | 'markdown' | 'printable'>('plain_text');
  const [shoppingBusy, setShoppingBusy] = useState(false);
  const [weeklyRating, setWeeklyRating] = useState(0);
  const [weeklyNotes, setWeeklyNotes] = useState('');
  const [weeklySubmitting, setWeeklySubmitting] = useState(false);
  
  const mealPlan = useQuery(api.mealPlans.get, { id: mealPlanId });
  const shoppingList = useQuery(api.shoppingLists.getByMealPlan, { mealPlanId });
  const shoppingExport = useQuery(api.shoppingLists.exportByMealPlan, {
    mealPlanId,
    format: exportFormat,
  });
  const feedbackHistory = useQuery(api.feedbackRecords.getByMealPlan, {
    mealPlanId,
    includeSuperseded: false,
  });
  const deletePlan = useMutation(api.mealPlans.deletePlan);
  const getOrGenerateShoppingList = useMutation(api.shoppingLists.getOrGenerateByMealPlan);
  const refreshShoppingList = useMutation(api.shoppingLists.refreshFromMealPlan);
  const submitWeeklyFeedback = useMutation(api.feedbackRecords.submitWeeklyFeedback);
  const editFeedback = useMutation(api.feedbackRecords.editFeedback);

  const mealFeedback = (feedbackHistory ?? []).filter((record) => record.feedbackKind === 'meal');
  const weeklyFeedback = (feedbackHistory ?? []).find((record) => record.feedbackKind === 'weekly');

  useEffect(() => {
    if (weeklyFeedback) {
      setWeeklyRating(weeklyFeedback.rating);
      setWeeklyNotes(weeklyFeedback.notes ?? '');
    }
  }, [weeklyFeedback]);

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

  const handleGenerateShoppingList = async () => {
    setShoppingBusy(true);
    try {
      await getOrGenerateShoppingList({ mealPlanId });
    } catch (error) {
      console.error('Failed to generate shopping list:', error);
      alert('Failed to generate shopping list');
    } finally {
      setShoppingBusy(false);
    }
  };

  const handleRefreshShoppingList = async () => {
    setShoppingBusy(true);
    try {
      await refreshShoppingList({ mealPlanId });
    } catch (error) {
      console.error('Failed to refresh shopping list:', error);
      alert('Failed to refresh shopping list');
    } finally {
      setShoppingBusy(false);
    }
  };

  const handleCopyExport = async () => {
    if (!shoppingExport?.content) {
      alert('No export available yet. Generate a shopping list first.');
      return;
    }

    try {
      await navigator.clipboard.writeText(shoppingExport.content);
      alert('Shopping list copied to clipboard.');
    } catch (error) {
      console.error('Failed to copy shopping list export:', error);
      alert('Failed to copy export content');
    }
  };

  const handlePrintableExport = () => {
    if (!shoppingExport?.content) {
      alert('No printable export available yet. Generate a shopping list first.');
      return;
    }

    const printWindow = window.open('', '_blank', 'noopener,noreferrer');
    if (!printWindow) {
      alert('Unable to open print preview window.');
      return;
    }

    printWindow.document.open();
    printWindow.document.write(shoppingExport.content);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const handleSaveWeeklyFeedback = async () => {
    if (weeklyRating < 1 || weeklyRating > 5) {
      alert('Please select a weekly rating between 1 and 5.');
      return;
    }

    setWeeklySubmitting(true);
    try {
      const existingWeekly = feedbackHistory?.find((record) => record.feedbackKind === 'weekly');
      if (existingWeekly) {
        await editFeedback({
          feedbackId: existingWeekly._id,
          rating: weeklyRating,
          notes: weeklyNotes.trim() || undefined,
        });
      } else {
        await submitWeeklyFeedback({
          mealPlanId,
          rating: weeklyRating,
          notes: weeklyNotes.trim() || undefined,
        });
      }
    } catch (error) {
      console.error('Failed to save weekly feedback:', error);
      alert('Failed to save weekly feedback');
    } finally {
      setWeeklySubmitting(false);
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

      <div className="rounded-lg border bg-gray-50 p-4 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">Shopping List</h3>
            <p className="text-sm text-gray-600">
              Generate from this plan, refresh after edits, and export for copy or print.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleGenerateShoppingList}
              disabled={shoppingBusy}
              className="px-3 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:opacity-50"
            >
              {shoppingBusy ? 'Working...' : shoppingList ? 'Regenerate List' : 'Generate List'}
            </button>
            <button
              onClick={handleRefreshShoppingList}
              disabled={shoppingBusy || !shoppingList}
              className="px-3 py-2 bg-emerald-600 text-white rounded-md text-sm hover:bg-emerald-700 disabled:opacity-50"
            >
              Refresh From Plan
            </button>
          </div>
        </div>

        {shoppingList ? (
          <>
            <p className="text-sm text-gray-700">
              {shoppingList.items.length} items • last updated {new Date(shoppingList.updatedAt).toLocaleString()}
            </p>
            <div className="flex flex-wrap gap-2 items-center">
              <label className="text-sm text-gray-600" htmlFor="shopping-export-format">Export format</label>
              <select
                id="shopping-export-format"
                value={exportFormat}
                onChange={(event) => setExportFormat(event.target.value as 'plain_text' | 'markdown' | 'printable')}
                className="px-2 py-1 border rounded-md text-sm"
              >
                <option value="plain_text">Plain text</option>
                <option value="markdown">Markdown</option>
                <option value="printable">Printable HTML</option>
              </select>
              <button
                onClick={handleCopyExport}
                className="px-3 py-2 bg-slate-700 text-white rounded-md text-sm hover:bg-slate-800"
              >
                Copy Export
              </button>
              <button
                onClick={handlePrintableExport}
                disabled={exportFormat !== 'printable'}
                className="px-3 py-2 bg-indigo-600 text-white rounded-md text-sm hover:bg-indigo-700 disabled:opacity-50"
              >
                Print / Download
              </button>
            </div>
          </>
        ) : (
          <p className="text-sm text-gray-600">No shopping list yet for this meal plan.</p>
        )}
      </div>

      {/* Day's Meals */}
      {currentDay && (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold">{DAYS_OF_WEEK[selectedDay]}</h3>
          
          {currentDay.meals.length > 0 ? (
            <div className="grid gap-4">
              {currentDay.meals.map((meal, mealIndex) => {
                const matchedFeedback = mealFeedback.find(
                  (record) =>
                    record.day === currentDay.day &&
                    record.mealType === meal.type &&
                    record.mealName === meal.name
                );

                return (
                <MealCard
                  key={`${currentDay.day}-${mealIndex}`}
                  meal={meal}
                  dayKey={currentDay.day}
                  dayIndex={selectedDay}
                  mealIndex={mealIndex}
                  mealPlanId={mealPlanId}
                  existingFeedback={
                    matchedFeedback
                      ? {
                          _id: matchedFeedback._id,
                          rating: matchedFeedback.rating,
                          notes: matchedFeedback.notes,
                        }
                      : undefined
                  }
                />
                );
              })}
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

      <div className="mt-8 pt-6 border-t space-y-4">
        <h3 className="text-lg font-semibold">Weekly Review and Feedback History</h3>

        <div className="rounded-lg border p-4 space-y-3">
          <p className="text-sm text-gray-600">Save a weekly review so future meal generation can learn from this plan.</p>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600" htmlFor="weekly-rating">Weekly rating</label>
            <select
              id="weekly-rating"
              value={weeklyRating}
              onChange={(event) => setWeeklyRating(Number(event.target.value))}
              className="px-2 py-1 border rounded-md text-sm"
            >
              <option value={0}>Select...</option>
              {[1, 2, 3, 4, 5].map((rating) => (
                <option key={rating} value={rating}>
                  {rating}
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={weeklyNotes}
            onChange={(event) => setWeeklyNotes(event.target.value)}
            placeholder="Optional summary notes for the week"
            rows={3}
            className="w-full px-3 py-2 border rounded-md text-sm"
          />
          <button
            onClick={handleSaveWeeklyFeedback}
            disabled={weeklySubmitting || weeklyRating === 0}
            className="px-3 py-2 bg-indigo-600 text-white rounded-md text-sm hover:bg-indigo-700 disabled:opacity-50"
          >
            {weeklySubmitting ? 'Saving...' : weeklyFeedback ? 'Update Weekly Review' : 'Save Weekly Review'}
          </button>
        </div>

        <div className="rounded-lg border p-4">
          <h4 className="font-medium mb-3">Latest Feedback Entries</h4>
          {feedbackHistory && feedbackHistory.length > 0 ? (
            <div className="space-y-2">
              {feedbackHistory.map((record) => (
                <div key={record._id} className="text-sm border-b pb-2 last:border-b-0">
                  <p className="font-medium">
                    {record.feedbackKind === 'weekly'
                      ? 'Weekly review'
                      : `${record.day} · ${record.mealType} · ${record.mealName}`}
                  </p>
                  <p className="text-gray-700">Rating: {record.rating}/5</p>
                  {record.notes && <p className="text-gray-600">{record.notes}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No feedback submitted yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

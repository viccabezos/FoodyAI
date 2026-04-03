'use client';

import { useState } from 'react';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { ingredientDisplay, parseIngredientFromText, type IngredientValue } from '@/lib/mealIngredients';

interface Meal {
  type: string;
  name: string;
  description: string;
  ingredients: IngredientValue[];
  calories?: number;
  prepTime?: number;
}

interface MealCardProps {
  meal: Meal;
  dayKey: string;
  dayIndex: number;
  mealIndex: number;
  mealPlanId: Id<'mealPlans'>;
  existingFeedback?: {
    _id: Id<'feedbackRecords'>;
    rating: number;
    notes?: string;
  };
}

const MEAL_ICONS: Record<string, string> = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snacks: '🍿',
};

export function MealCard({ meal, dayKey, dayIndex, mealIndex, mealPlanId, existingFeedback }: MealCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedMeal, setEditedMeal] = useState(meal);
  const [substituteMode, setSubstituteMode] = useState(false);
  const [oldIngredient, setOldIngredient] = useState('');
  const [newIngredient, setNewIngredient] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(existingFeedback?.rating ?? 0);
  const [feedbackNotes, setFeedbackNotes] = useState(existingFeedback?.notes ?? '');
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);

  const updateMeal = useMutation(api.mealPlans.updateMeal);
  const substituteIngredient = useMutation(api.mealPlans.substituteIngredient);
  const submitMealFeedback = useMutation(api.feedbackRecords.submitMealFeedback);
  const editFeedback = useMutation(api.feedbackRecords.editFeedback);

  const handleSave = async () => {
    try {
      await updateMeal({
        mealPlanId,
        dayIndex,
        mealIndex,
        newMeal: editedMeal,
      });
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update meal:', error);
      alert('Failed to update meal');
    }
  };

  const handleSubstitute = async () => {
    if (!oldIngredient || !newIngredient) return;
    
    try {
      await substituteIngredient({
        mealPlanId,
        dayIndex,
        mealIndex,
        oldIngredient,
        newIngredient,
      });
      setSubstituteMode(false);
      setOldIngredient('');
      setNewIngredient('');
    } catch (error) {
      console.error('Failed to substitute ingredient:', error);
      alert('Failed to substitute ingredient');
    }
  };

  const icon = MEAL_ICONS[meal.type.toLowerCase()] || '🍽️';

  const handleFeedbackSave = async () => {
    if (feedbackRating < 1 || feedbackRating > 5) {
      alert('Please select a rating between 1 and 5.');
      return;
    }

    setFeedbackSubmitting(true);
    try {
      if (existingFeedback) {
        await editFeedback({
          feedbackId: existingFeedback._id,
          rating: feedbackRating,
          notes: feedbackNotes.trim() || undefined,
        });
      } else {
        await submitMealFeedback({
          mealPlanId,
          day: dayKey,
          mealType: meal.type,
          mealName: meal.name,
          rating: feedbackRating,
          notes: feedbackNotes.trim() || undefined,
        });
      }
    } catch (error) {
      console.error('Failed to save meal feedback:', error);
      alert('Failed to save meal feedback');
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  if (isEditing) {
    return (
      <div className="border rounded-lg p-4 bg-gray-50">
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">Meal Name</label>
            <input
              type="text"
              value={editedMeal.name}
              onChange={(e) => setEditedMeal({ ...editedMeal, name: e.target.value })}
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={editedMeal.description}
              onChange={(e) => setEditedMeal({ ...editedMeal, description: e.target.value })}
              className="w-full px-3 py-2 border rounded-md"
              rows={2}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Ingredients (comma-separated)</label>
            <input
              type="text"
              value={editedMeal.ingredients.map((ingredient) => ingredientDisplay(ingredient)).join(', ')}
              onChange={(e) =>
                setEditedMeal({
                  ...editedMeal,
                  ingredients: e.target.value
                    .split(',')
                    .map((ingredient) => ingredient.trim())
                    .filter(Boolean)
                    .map((ingredient) => parseIngredientFromText(ingredient)),
                })
              }
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
          
          <div className="flex gap-2 pt-2">
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Save
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setEditedMeal(meal);
              }}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="border rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">{icon}</span>
            <span className="text-sm text-gray-500 capitalize">{meal.type}</span>
          </div>
          
          <h4 className="text-lg font-semibold">{meal.name}</h4>
          <p className="text-gray-600 mt-1">{meal.description}</p>
          
          <div className="mt-3">
            <p className="text-sm font-medium">Ingredients:</p>
            <div className="flex flex-wrap gap-1 mt-1">
              {meal.ingredients.map((ingredient, idx) => (
                <span
                  key={idx}
                  className="text-xs bg-gray-100 px-2 py-1 rounded"
                >
                  {ingredientDisplay(ingredient)}
                </span>
              ))}
            </div>
          </div>
          
          {(meal.calories || meal.prepTime) && (
            <div className="flex gap-4 mt-3 text-sm text-gray-500">
              {meal.calories && (
                <span>🔥 {meal.calories} cal</span>
              )}
              {meal.prepTime && (
                <span>⏱️ {meal.prepTime} min</span>
              )}
            </div>
          )}
        </div>
        
        <div className="flex flex-col gap-2">
          <button
            onClick={() => setIsEditing(true)}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Edit
          </button>
          <button
            onClick={() => setSubstituteMode(!substituteMode)}
            className="text-sm text-green-600 hover:text-green-800"
          >
            Substitute
          </button>
        </div>
      </div>
      
      {/* Ingredient Substitution */}
      {substituteMode && (
        <div className="mt-4 pt-4 border-t space-y-2">
          <p className="text-sm font-medium">Substitute Ingredient:</p>
          <div className="flex gap-2">
            <select
              value={oldIngredient}
              onChange={(e) => setOldIngredient(e.target.value)}
              className="px-3 py-2 border rounded-md text-sm"
            >
              <option value="">Select ingredient...</option>
              {meal.ingredients.map((ingredient, idx) => {
                const ingredientText = ingredientDisplay(ingredient);
                return (
                  <option key={`${ingredientText}-${idx}`} value={ingredientText}>
                    {ingredientText}
                  </option>
                );
              })}
            </select>
            <span className="self-center">→</span>
            <input
              type="text"
              placeholder="New ingredient"
              value={newIngredient}
              onChange={(e) => setNewIngredient(e.target.value)}
              className="px-3 py-2 border rounded-md text-sm"
            />
            <button
              onClick={handleSubstitute}
              disabled={!oldIngredient || !newIngredient}
              className="px-3 py-2 bg-green-600 text-white rounded-md text-sm hover:bg-green-700 disabled:opacity-50"
            >
              Apply
            </button>
          </div>
        </div>
      )}

      <div className="mt-4 pt-4 border-t space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">Meal Feedback</p>
          {existingFeedback && (
            <span className="text-xs text-green-700 bg-green-100 px-2 py-1 rounded">Previously submitted</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600" htmlFor={`rating-${dayIndex}-${mealIndex}`}>
            Rating
          </label>
          <select
            id={`rating-${dayIndex}-${mealIndex}`}
            value={feedbackRating}
            onChange={(e) => setFeedbackRating(Number(e.target.value))}
            className="px-2 py-1 border rounded-md text-sm"
          >
            <option value={0}>Select...</option>
            {[1, 2, 3, 4, 5].map((rating) => (
              <option key={rating} value={rating}>
                {rating}
              </option>
            ))}
          </select>
          <span className="text-xs text-gray-500">1 = poor, 5 = excellent</span>
        </div>
        <textarea
          value={feedbackNotes}
          onChange={(e) => setFeedbackNotes(e.target.value)}
          placeholder="Optional notes about what worked or did not work"
          rows={2}
          className="w-full px-3 py-2 border rounded-md text-sm"
        />
        <button
          onClick={handleFeedbackSave}
          disabled={feedbackSubmitting || feedbackRating === 0}
          className="px-3 py-2 bg-indigo-600 text-white rounded-md text-sm hover:bg-indigo-700 disabled:opacity-50"
        >
          {feedbackSubmitting ? 'Saving...' : existingFeedback ? 'Update Feedback' : 'Save Feedback'}
        </button>
      </div>
    </div>
  );
}

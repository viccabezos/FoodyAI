'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

interface PersonFormProps {
  householdId: Id<'households'>;
}

export function PersonForm({ householdId }: PersonFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    constraints: '',
    likes: '',
    dislikes: '',
    goals: '',
    breakfast: true,
    lunch: true,
    dinner: true,
    snacks: true,
  });
  
  const addPerson = useMutation(api.persons.add);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    
    setIsSubmitting(true);
    try {
      await addPerson({
        householdId,
        name: formData.name,
        constraints: formData.constraints || undefined,
        likes: formData.likes ? formData.likes.split(',').map((s: string) => s.trim()) : [],
        dislikes: formData.dislikes ? formData.dislikes.split(',').map((s: string) => s.trim()) : [],
        goals: formData.goals || undefined,
        breakfast: formData.breakfast,
        lunch: formData.lunch,
        dinner: formData.dinner,
        snacks: formData.snacks,
      });
      router.push('/household');
    } catch (error) {
      console.error('Failed to add person:', error);
      alert('Failed to add member. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
      <div>
        <label htmlFor="name" className="block text-sm font-medium mb-1">
          Name *
        </label>
        <input
          id="name"
          name="name"
          type="text"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g., John"
          className="w-full px-3 py-2 border rounded-md"
          required
        />
      </div>
      
      <div>
        <label htmlFor="constraints" className="block text-sm font-medium mb-1">
          Dietary Constraints
        </label>
        <textarea
          id="constraints"
          name="constraints"
          value={formData.constraints}
          onChange={handleChange}
          placeholder="e.g., Gluten-free, lactose intolerant, vegetarian"
          className="w-full px-3 py-2 border rounded-md h-20"
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="likes" className="block text-sm font-medium mb-1">
            Likes (comma-separated)
          </label>
          <input
            id="likes"
            name="likes"
            type="text"
            value={formData.likes}
            onChange={handleChange}
            placeholder="e.g., pasta, chicken, broccoli"
            className="w-full px-3 py-2 border rounded-md"
          />
        </div>
        
        <div>
          <label htmlFor="dislikes" className="block text-sm font-medium mb-1">
            Dislikes (comma-separated)
          </label>
          <input
            id="dislikes"
            name="dislikes"
            type="text"
            value={formData.dislikes}
            onChange={handleChange}
            placeholder="e.g., mushrooms, olives"
            className="w-full px-3 py-2 border rounded-md"
          />
        </div>
      </div>
      
      <div>
        <label htmlFor="goals" className="block text-sm font-medium mb-1">
          Dietary Goals
        </label>
        <input
          id="goals"
          name="goals"
          type="text"
          value={formData.goals}
          onChange={handleChange}
          placeholder="e.g., Weight loss, anti-inflammatory, muscle gain"
          className="w-full px-3 py-2 border rounded-md"
        />
      </div>
      
      <div>
        <p className="block text-sm font-medium mb-2">Meals Participation</p>
        <div className="flex gap-4">
          {['breakfast', 'lunch', 'dinner', 'snacks'].map((meal) => (
            <label key={meal} className="flex items-center gap-2">
              <input
                type="checkbox"
                name={meal}
                checked={formData[meal as keyof typeof formData] as boolean}
                onChange={handleChange}
                className="rounded"
              />
              <span className="capitalize">{meal}</span>
            </label>
          ))}
        </div>
      </div>
      
      <button
        type="submit"
        disabled={isSubmitting || !formData.name.trim()}
        className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
      >
        {isSubmitting ? 'Adding...' : 'Add Member'}
      </button>
    </form>
  );
}

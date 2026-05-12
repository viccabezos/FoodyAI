'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { PDFUpload } from '@/components/person/PDFUpload';

interface EditPersonPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditPersonPage({ params }: EditPersonPageProps) {
  const router = useRouter();
  const { id } = use(params);
  const personId = id as Id<'persons'>;
  
  const person = useQuery(api.persons.get, { id: personId });
  const updatePerson = useMutation(api.persons.update);
  const removePerson = useMutation(api.persons.remove);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const [formData, setFormData] = useState({
    name: person?.name || '',
    constraints: person?.constraints || '',
    likes: person?.preferences.likes.join(', ') || '',
    dislikes: person?.preferences.dislikes.join(', ') || '',
    goals: person?.goals || '',
    breakfast: person?.mealsConfig.breakfast ?? true,
    lunch: person?.mealsConfig.lunch ?? true,
    dinner: person?.mealsConfig.dinner ?? true,
    snacks: person?.mealsConfig.snacks ?? true,
  });
  
  // Update form data when person loads
  if (person && formData.name === '' && person.name) {
    setFormData({
      name: person.name,
      constraints: person.constraints || '',
      likes: person.preferences.likes.join(', '),
      dislikes: person.preferences.dislikes.join(', '),
      goals: person.goals || '',
      breakfast: person.mealsConfig.breakfast,
      lunch: person.mealsConfig.lunch,
      dinner: person.mealsConfig.dinner,
      snacks: person.mealsConfig.snacks,
    });
  }
  
  if (person === undefined) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8">
        <div className="mb-4 flex items-center gap-4 text-sm">
          <Link href="/" className="text-blue-600 hover:text-blue-800">
            Home
          </Link>
          <Link href="/household" className="text-blue-600 hover:text-blue-800">
            Back to Household
          </Link>
        </div>
        Loading...
      </div>
    );
  }
  
  if (person === null) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8">
        <div className="mb-4 flex items-center gap-4 text-sm">
          <Link href="/" className="text-blue-600 hover:text-blue-800">
            Home
          </Link>
          <Link href="/household" className="text-blue-600 hover:text-blue-800">
            Back to Household
          </Link>
        </div>
        Person not found
      </div>
    );
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    
    setIsSubmitting(true);
    try {
      await updatePerson({
        id: personId,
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
      console.error('Failed to update person:', error);
      alert('Failed to update member. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleDelete = async () => {
    if (!confirm('Are you sure you want to remove this member?')) return;
    
    setIsDeleting(true);
    try {
      await removePerson({ id: personId });
      router.push('/household');
    } catch (error) {
      console.error('Failed to remove person:', error);
      alert('Failed to remove member. Please try again.');
    } finally {
      setIsDeleting(false);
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
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-4 flex items-center gap-4 text-sm">
        <Link href="/" className="text-blue-600 hover:text-blue-800">
          Home
        </Link>
        <Link href="/household" className="text-blue-600 hover:text-blue-800">
          Back to Household
        </Link>
      </div>
      <h1 className="text-3xl font-bold mb-6">Edit Member</h1>
      
      <form onSubmit={handleSubmit} className="space-y-4">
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
        
        <div>
          <p className="block text-sm font-medium mb-2">Dietary PDF</p>
          <PDFUpload personId={personId} onUploadComplete={() => {}} />
        </div>
        
        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={isSubmitting || !formData.name.trim()}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
          
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
          >
            {isDeleting ? 'Removing...' : 'Remove Member'}
          </button>
        </div>
      </form>
    </div>
  );
}

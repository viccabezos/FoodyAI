'use client';

import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import Link from 'next/link';
import { PDFViewer } from './PDFViewer';

interface PersonListProps {
  householdId: Id<'households'>;
}

export function PersonList({ householdId }: PersonListProps) {
  const persons = useQuery(api.persons.getByHousehold, { householdId });
  
  if (persons === undefined) {
    return <div>Loading members...</div>;
  }
  
  if (persons.length === 0) {
    return (
      <div className="text-gray-500 text-center py-4">
        No members yet. Add your first household member!
      </div>
    );
  }
  
  return (
    <div className="grid gap-4">
      {persons.map((person) => (
        <div key={person._id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="font-semibold text-lg">{person.name}</h4>
              
              {person.constraints && (
                <p className="text-sm text-gray-600 mt-1">
                  <span className="font-medium">Constraints:</span> {person.constraints}
                </p>
              )}
              
              {person.goals && (
                <p className="text-sm text-gray-600 mt-1">
                  <span className="font-medium">Goals:</span> {person.goals}
                </p>
              )}
              
              <div className="flex gap-2 mt-2 text-sm">
                {person.preferences.likes.length > 0 && (
                  <span className="text-green-600">
                    Likes: {person.preferences.likes.join(', ')}
                  </span>
                )}
                {person.preferences.dislikes.length > 0 && (
                  <span className="text-red-600">
                    Dislikes: {person.preferences.dislikes.join(', ')}
                  </span>
                )}
              </div>
              
              <div className="flex gap-2 mt-2 text-xs text-gray-500">
                {Object.entries(person.mealsConfig)
                  .filter(([, enabled]) => enabled)
                  .map(([meal]) => (
                    <span key={meal} className="bg-gray-100 px-2 py-1 rounded capitalize">
                      {meal}
                    </span>
                  ))}
              </div>
              
              {person.constraintsFileId && (
                <div className="mt-2">
                  <PDFViewer fileId={person.constraintsFileId} />
                </div>
              )}
            </div>
            
            <Link
              href={`/person/${person._id}/edit`}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              Edit
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

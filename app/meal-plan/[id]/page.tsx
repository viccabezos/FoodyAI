'use client';

import { use } from 'react';
import { MealPlanView } from '@/components/mealPlan/MealPlanView';
import Link from 'next/link';
import { Id } from '@/convex/_generated/dataModel';

interface MealPlanPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function MealPlanDetailPage({ params }: MealPlanPageProps) {
  const { id } = use(params);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6">
        <Link href="/meal-plan" className="text-blue-600 hover:text-blue-800">
          ← Back to Meal Plans
        </Link>
      </div>

      <MealPlanView mealPlanId={id as Id<'mealPlans'>} />
    </div>
  );
}

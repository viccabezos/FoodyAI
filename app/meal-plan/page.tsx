import Link from 'next/link';
import { MealPlanList } from '@/components/mealPlan/MealPlanList';

export default function MealPlansPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-4 flex items-center gap-4 text-sm">
        <Link href="/" className="text-blue-600 hover:text-blue-800">
          Home
        </Link>
        <Link href="/household" className="text-blue-600 hover:text-blue-800">
          Household
        </Link>
      </div>
      <h1 className="text-3xl font-bold mb-6">Meal Plans</h1>
      <MealPlanList />
    </div>
  );
}

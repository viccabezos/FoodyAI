import { MealPlanList } from '@/components/mealPlan/MealPlanList';

export default function MealPlansPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Meal Plans</h1>
      <MealPlanList />
    </div>
  );
}

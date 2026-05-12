import Link from 'next/link';
import { SessionActions } from '@/components/auth/SessionActions';

const quickLinks = [
  {
    href: '/household',
    title: 'Household',
    description: 'Create your household and manage members.',
  },
  {
    href: '/meal-plan',
    title: 'Meal Plans',
    description: 'View existing plans and inspect generated meals.',
  },
  {
    href: '/meal-plan/new',
    title: 'Generate Plan',
    description: 'Run AI meal planning with budget, effort, and cuisine inputs.',
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-amber-50 via-orange-50 to-white px-4 py-10 text-slate-900 sm:px-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <section className="rounded-3xl border border-amber-200/70 bg-white/90 p-8 shadow-sm backdrop-blur sm:p-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">FoodyAI</p>
            <SessionActions />
          </div>
          <h1 className="max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">
            Plan meals for your household with a practical AI workflow.
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
            Start by setting up household members and dietary preferences, then generate weekly meal
            plans and review each meal in detail.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-2xl border border-orange-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow"
            >
              <p className="text-lg font-semibold text-slate-900">{link.title}</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">{link.description}</p>
            </Link>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Current product state</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
            <li>Household and member management is shipped for local development.</li>
            <li>Meal-plan generation and meal editing are available through Convex actions.</li>
            <li>Authentication and account sessions are now available through Clerk.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}

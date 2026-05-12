import { SignIn } from '@clerk/nextjs';
import Link from 'next/link';

export default function SignInPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-amber-50 via-orange-50 to-white px-4 py-10">
        <div className="max-w-md rounded-xl border border-amber-200 bg-white p-6 text-center shadow-sm">
          <p className="text-sm text-slate-700">Authentication is not configured in this environment.</p>
          <Link href="/" className="mt-4 inline-block text-sm font-medium text-blue-700 hover:text-blue-800">
            Return home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-amber-50 via-orange-50 to-white px-4 py-10">
      <SignIn />
    </div>
  );
}

import Link from 'next/link';
import { Suspense } from 'react';
import { AuthShell, SignupForm } from '@/features/auth/components';

export const metadata = { title: 'Create account' };

export default function SignupPage() {
  return (
    <AuthShell
      title="Shop smart. Sell with trust."
      subtitle="Create your free account. You can open a store any time from your account page."
      footer={
        <>
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-emerald-200 underline-offset-4 hover:text-white hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <Suspense>
        <SignupForm />
      </Suspense>
    </AuthShell>
  );
}

import Link from 'next/link';
import { Suspense } from 'react';
import { AuthShell, SignupForm, Underlined } from '@/features/auth/components';
import { withNext } from '@/features/auth/redirect';

export const metadata = { title: 'Create account' };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell
      title={<>Shop smart. Sell with <Underlined>trust.</Underlined></>}
      subtitle="Create your free account. You can open a store any time from your account page."
      footer={
        <>
          Already have an account?{' '}
          <Link href={withNext('/login', typeof next === 'string' ? next : null)} className="font-semibold text-emerald-200 underline-offset-4 hover:text-white hover:underline">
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

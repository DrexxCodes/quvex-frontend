import Link from 'next/link';
import { Suspense } from 'react';
import { AuthShell, LoginForm, Underlined } from '@/features/auth/components';

export const metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <AuthShell
      title={<>Welcome <Underlined>back.</Underlined></>}
      subtitle="Sign in to track orders, manage your store and shop trusted sellers in one cart."
      footer={
        <>
          New to Quvex?{' '}
          <Link href="/signup" className="font-semibold text-emerald-200 underline-offset-4 hover:text-white hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}

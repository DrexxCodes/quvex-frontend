import Link from 'next/link';
import { AuthShell, ResendVerification } from '@/features/auth/components';
import { withNext } from '@/features/auth/redirect';

export const metadata = { title: 'Check your email' };

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ email?: string; next?: string | string[] }> }) {
  const { email = '', next } = await searchParams;
  const back = typeof next === 'string' ? next : null;
  return (
    <AuthShell
      title="Check your inbox."
      subtitle={email ? `We sent a confirmation link to ${email}. Open it to finish creating your account.` : 'We sent you a confirmation link. Open it to finish creating your account.'}
      footer={
        <Link href={withNext('/login', back)} className="font-semibold text-emerald-200 underline-offset-4 hover:text-white hover:underline">
          Back to sign in
        </Link>
      }
    >
      <ResendVerification email={email} next={back} />
    </AuthShell>
  );
}

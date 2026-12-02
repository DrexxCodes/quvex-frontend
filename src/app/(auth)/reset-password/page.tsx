import { AuthShell, ResetForm } from '@/features/auth/components';

export const metadata = { title: 'Choose a new password' };

export default function ResetPasswordPage() {
  return (
    <AuthShell title="Choose a new password." subtitle="Pick something you have not used before. You will sign in again afterwards.">
      <ResetForm />
    </AuthShell>
  );
}

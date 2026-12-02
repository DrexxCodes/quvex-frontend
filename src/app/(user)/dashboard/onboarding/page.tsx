import { OnboardingForm } from '@/features/auth/components/OnboardingForm';

export const metadata = { title: 'Open your store' };

export default function OnboardingPage() {
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-3xl font-semibold tracking-tight">Open your store</h1>
      <p className="mt-1 text-muted-foreground">Set up your business profile. It takes about a minute.</p>
      <div className="mt-8">
        <OnboardingForm />
      </div>
    </div>
  );
}

import { ResetPinForm } from '@/features/wallet';

export const metadata = { title: 'Reset your PIN' };
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Reset your PIN</h1>
      <ResetPinForm token={token ?? ''} />
    </div>
  );
}

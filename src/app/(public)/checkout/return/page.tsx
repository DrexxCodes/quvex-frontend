import { Suspense } from 'react';
import { ReturnScreen } from '@/features/checkout';

export const metadata = { title: 'Payment', robots: { index: false } };
export default function Page() {
  return (
    <Suspense fallback={null}>
      <ReturnScreen />
    </Suspense>
  );
}

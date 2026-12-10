import { Suspense } from 'react';
import { LodgeReturn } from '@/features/lodge';

export const metadata = { title: 'Confirming payment', robots: { index: false } };
export default function Page() {
  return (
    <Suspense fallback={null}>
      <LodgeReturn />
    </Suspense>
  );
}

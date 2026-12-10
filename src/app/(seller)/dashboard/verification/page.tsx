import { VerificationScreen } from '@/features/verification';

export const metadata = { title: 'Verify your store' };
export default function Page() {
  return <VerificationScreen audience="seller" />;
}

import { VerificationScreen } from '@/features/verification';

export const metadata = { title: 'Get verified', robots: { index: false } };
export default function Page() {
  return <VerificationScreen audience="user" />;
}

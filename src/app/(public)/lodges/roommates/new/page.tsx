import { RoommateEditor } from '@/features/roommates';

export const metadata = { title: 'Post a bedspace', robots: { index: false } };
export default function Page() {
  return <RoommateEditor id={null} />;
}

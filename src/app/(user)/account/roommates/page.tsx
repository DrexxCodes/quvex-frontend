import { MyRoommates } from '@/features/roommates';

export const metadata = { title: 'My roommate posts', robots: { index: false } };
export default function Page() {
  return <MyRoommates />;
}

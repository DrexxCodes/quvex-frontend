import { RoommateFeed } from '@/features/roommates';

export const metadata = { title: 'Roommate finder', description: 'Find a verified student to share an apartment that is already paid for.' };
export default function Page() {
  return <RoommateFeed />;
}

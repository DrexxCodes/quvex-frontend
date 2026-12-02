import { BottomNav } from '@/components/layout/BottomNav';
import { TopBar } from '@/components/layout/TopBar';

/** Signed-in buyer area. The session guard (frontend proxy) lands in Stage 1. */
export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TopBar />
      <main className="mx-auto w-full max-w-7xl px-4 pb-28 pt-6 sm:px-6 md:pb-12">{children}</main>
      <BottomNav />
    </>
  );
}

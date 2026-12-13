import { TopBar } from '@/components/layout/TopBar';

export default function JoinLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TopBar />
      <main>{children}</main>
    </>
  );
}

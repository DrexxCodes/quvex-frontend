import Link from 'next/link';
import { Logo } from '@/components/layout/Logo';

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div className="flex flex-col items-center gap-4">
        <Logo />
        <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
        <p className="max-w-sm text-muted-foreground">That page does not exist, or it has moved.</p>
        <Link href="/" className="tap inline-flex items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary-hover">
          Back home
        </Link>
      </div>
    </main>
  );
}

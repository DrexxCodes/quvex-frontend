'use client';

import { Button } from '@/components/ui/Button';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div className="flex flex-col items-center gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
        <p className="max-w-sm text-muted-foreground">We hit a problem loading this page. Try again, and if it keeps happening let us know.</p>
        {error.digest ? <p className="font-mono text-xs text-muted-foreground">Ref {error.digest}</p> : null}
        <Button onClick={reset}>Try again</Button>
      </div>
    </main>
  );
}

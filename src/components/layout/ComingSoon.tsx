import { Hammer } from 'lucide-react';
import { Card } from '@/components/ui/Card';

/** Placeholder for routes whose stage has not shipped yet. Delete the usage as each stage lands. */
export function ComingSoon({ title, stage, note }: { title: string; stage: number; note?: string }) {
  return (
    <Card className="mx-auto mt-6 flex max-w-xl flex-col items-center gap-3 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground">
        <Hammer className="size-6" aria-hidden="true" />
      </span>
      <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
      <p className="text-sm text-muted-foreground">Planned for Stage {stage}.{note ? ` ${note}` : ''}</p>
    </Card>
  );
}

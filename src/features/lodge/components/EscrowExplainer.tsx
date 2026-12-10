import { Banknote, ShieldCheck, ThumbsUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';

/** The three-step promise, shown on the lodge page and in the booking sheet. */
export function EscrowExplainer({ days }: { days: number }) {
  const steps = [
    { icon: Banknote, title: 'You pay Quvex', body: 'Not the agent. The money is held safely.' },
    { icon: ShieldCheck, title: 'You check the lodge', body: `Something wrong? Open a dispute within ${days} days and the money is frozen.` },
    { icon: ThumbsUp, title: 'You confirm', body: `Tap confirm and the agent is paid. If you do nothing, it is released after ${days} days.` },
  ];
  return (
    <Card className="space-y-4 bg-primary-soft/40">
      <h2 className="font-semibold tracking-tight">How escrow protects you</h2>
      <ol className="space-y-3">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground"><s.icon className="size-5" aria-hidden="true" /></span>
            <span className="min-w-0 text-sm"><span className="block font-medium">{i + 1}. {s.title}</span><span className="block text-muted-foreground">{s.body}</span></span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

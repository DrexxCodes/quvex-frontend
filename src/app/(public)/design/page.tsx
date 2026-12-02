import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/Badge';
import type { BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Skeleton } from '@/components/ui/Skeleton';
import { isProd } from '@/lib/env';
import { formatNaira } from '@/lib/format';
import { SheetDemo } from './SheetDemo';

export const metadata = { title: 'Design system' };

const swatches = [
  ['Background', 'bg-background'],
  ['Card', 'bg-card'],
  ['Muted', 'bg-muted'],
  ['Primary', 'bg-primary'],
  ['Brand', 'bg-brand'],
  ['Navy', 'bg-navy'],
  ['Success', 'bg-success-soft'],
  ['Warning', 'bg-warning-soft'],
  ['Danger', 'bg-danger-soft'],
  ['Info', 'bg-info-soft'],
] as const;

const badges: [BadgeTone, string][] = [
  ['success', 'Delivered'],
  ['info', 'Paid'],
  ['warning', 'Pending'],
  ['danger', 'Disputed'],
  ['neutral', 'Withdrawn'],
  ['purple', 'Alumni / NYSC'],
  ['gold', 'Lodge Agent'],
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}

export default function DesignPage() {
  if (isProd) notFound();

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Design system</h1>
        <p className="mt-1 text-muted-foreground">Tokens, components and the reusable Sheet. Local only, hidden when APP_ENV=prod.</p>
      </header>

      <Section title="Colour tokens">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {swatches.map(([name, cls]) => (
            <div key={name} className="space-y-2">
              <div className={`h-16 rounded-card border border-border ${cls}`} />
              <p className="text-xs font-medium">{name}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button loading>Loading</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Chips and status badges">
        <div className="flex flex-wrap gap-2">
          <Chip selected>Trending</Chip>
          <Chip>Shoes</Chip>
          <Chip>Bags</Chip>
          <Chip>Shirts</Chip>
        </div>
        <div className="flex flex-wrap gap-2">
          {badges.map(([tone, label]) => (
            <Badge key={label} tone={tone}>
              {label}
            </Badge>
          ))}
        </div>
      </Section>

      <Section title="Cards, money and skeletons">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <p className="text-sm text-muted-foreground">Withdrawable</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight">{formatNaira(4_820_050)}</p>
            <p className="mt-1 text-xs text-muted-foreground">Stored as 4,820,050 kobo</p>
          </Card>
          <Card className="space-y-3">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-full" />
          </Card>
        </div>
      </Section>

      <Section title="Sheet (bottom-sliding on every screen size)">
        <SheetDemo />
      </Section>
    </div>
  );
}

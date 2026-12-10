import { BedDouble, Users } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/cn';

/** The two sides of the Lodges tab: lodges from agents, and roommates from verified students. */
export function LodgesSwitch({ active }: { active: 'lodges' | 'roommates' }) {
  const items = [
    { id: 'lodges' as const, label: 'Agent Lodges', href: '/lodges', icon: BedDouble },
    { id: 'roommates' as const, label: 'Roommate Finder', href: '/lodges/roommates', icon: Users },
  ];
  return (
    <nav aria-label="Lodges" className="inline-flex rounded-full bg-muted p-1">
      {items.map((it) => (
        <Link key={it.id} href={it.href} aria-current={active === it.id ? 'page' : undefined} className={cn('tap inline-flex items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors', active === it.id ? 'bg-card text-foreground shadow-card' : 'text-muted-foreground hover:text-foreground')}>
          <it.icon className="size-4" aria-hidden="true" />{it.label}
        </Link>
      ))}
    </nav>
  );
}

import { ArrowRight, BadgeCheck, Layers, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { isProd } from '@/lib/env';

const pillars = [
  { icon: Layers, title: 'One cart, many sellers', body: 'Shop across stores and pay once. Every seller is settled separately.' },
  { icon: ShieldCheck, title: 'Escrow for lodges', body: 'Funds are held until you confirm you got value.' },
  { icon: BadgeCheck, title: 'Verified sellers', body: 'ID and selfie checked before a seller can publish.' },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rounded-sheet bg-linear-to-br from-navy to-[#064e3b] px-6 py-14 text-white sm:px-12 sm:py-20">
        <p className="text-sm font-medium text-emerald-300">Quality · Verified · Exchange</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">A marketplace you can trust, built for Nigeria.</h1>
        <p className="mt-4 max-w-xl text-base text-slate-300">The storefront is under construction. Stage 0 (foundation) is live: design system, sheets, env switching and database tooling.</p>
        {!isProd ? (
          <Link href="/design" className="tap mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-navy hover:bg-slate-100">
            Open the design system <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        ) : null}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {pillars.map(({ icon: Icon, title, body }) => (
          <Card key={title}>
            <span className="grid size-11 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-semibold tracking-tight">{title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{body}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}

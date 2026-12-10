import { BadgeCheck } from 'lucide-react';
import { cn } from '@/lib/cn';

export type BadgeKind = 'student' | 'merchant' | 'lodge_agent' | 'alumni';

/** One colour per badge, so a student can tell them apart at a glance. Always with words: colour alone is never the meaning. */
export const BADGE_META: Record<BadgeKind, { label: string; short: string; className: string }> = {
  student: { label: 'Verified Student', short: 'Student', className: 'bg-info-soft text-info' },
  merchant: { label: 'Verified Merchant', short: 'Merchant', className: 'bg-success-soft text-success' },
  lodge_agent: { label: 'Verified Lodge Agent', short: 'Lodge agent', className: 'bg-purple-soft text-purple' },
  alumni: { label: 'Alumni / NYSC', short: 'Alumni', className: 'bg-warning-soft text-warning' },
};

export function VerifiedBadge({ kind, compact = false, className }: { kind: BadgeKind | null | undefined; compact?: boolean; className?: string }) {
  if (!kind) return null;
  const m = BADGE_META[kind];
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium', m.className, className)} title={m.label}>
      <BadgeCheck className="size-3.5" aria-hidden="true" />
      <span>{compact ? m.short : m.label}</span>
    </span>
  );
}

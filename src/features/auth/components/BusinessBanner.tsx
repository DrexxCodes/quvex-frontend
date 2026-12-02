import { Clock, ShieldAlert } from 'lucide-react';
import type { SessionContext } from '../server';

/**
 * Persistent top banner for seller pages. `suspended` is the one the PRD calls out by name.
 * Stage 10 makes it update live through realtime when an admin suspends; until then it shows on the next page load.
 */
export function BusinessBanner({ business }: { business: SessionContext['business'] }) {
  if (!business) return null;

  if (business.status === 'suspended') {
    return (
      <div role="alert" className="flex items-start gap-3 bg-danger px-4 py-3 text-sm text-white sm:px-6">
        <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <p>
          <strong className="font-semibold">Your business is suspended.</strong> You still receive orders and can use your dashboard, but you cannot withdraw
          {business.statusReason ? `. Reason: ${business.statusReason}` : '.'}
        </p>
      </div>
    );
  }

  if (business.status === 'pending') {
    return (
      <div role="status" className="flex items-start gap-3 bg-warning-soft px-4 py-3 text-sm text-warning sm:px-6">
        <Clock className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <p>
          <strong className="font-semibold">Awaiting approval.</strong> Set up your store and save drafts now. You can publish once an admin approves your business.
        </p>
      </div>
    );
  }
  return null;
}

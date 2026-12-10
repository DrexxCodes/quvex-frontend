import { LIMITS, UNTITLED } from './constants';
import type { Issue } from './types';

/** Mirrors the server's rules (modules/lodges/rules.ts) so the checklist matches what Publish will accept. */
export function publishIssues(l: { title: string; description: string; annualRentKobo: number; cautionFeeKobo: number; agencyFeeKobo: number; state: string | null; zone: string | null; imageCount: number }): Issue[] {
  const out: Issue[] = [];
  const t = l.title.trim();
  if (t.length < 3 || t === UNTITLED) out.push({ field: 'title', message: 'Give the lodge a name' });
  if (l.description.trim().length < 30) out.push({ field: 'description', message: 'Describe the lodge (at least 30 characters)' });
  if (l.annualRentKobo <= 0) out.push({ field: 'rent', message: 'Set the annual rent' });
  else if (l.annualRentKobo + l.cautionFeeKobo + l.agencyFeeKobo < 10_000) out.push({ field: 'total', message: 'The total must be at least ₦100' });
  if (!l.state?.trim() || !l.zone?.trim()) out.push({ field: 'location', message: 'Add the state and the lodge zone' });
  if (l.imageCount < LIMITS.minPhotos) out.push({ field: 'media', message: `Add at least ${LIMITS.minPhotos} photos` });
  return out;
}

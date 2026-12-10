import type { BadgeTone } from '@/components/ui/Badge';
import type { Filters, Gender, PreferredGender, ReportReason, RoommateStatus } from './types';

export const LIMITS = { photos: 5, notes: 1500 } as const;
export const LOOKING_AS_KEY = 'quvex.lookingAs';

export const EMPTY_FILTERS: Filters = { zoneId: '', campusId: '', lookingAs: '', gender: '', minNaira: '', maxNaira: '', moveInFrom: '', moveInTo: '' };

export const GENDER_LABEL: Record<Gender, string> = { male: 'Male', female: 'Female' };
export const PREFERRED_LABEL: Record<PreferredGender, string> = { male: 'Male roommate', female: 'Female roommate', any: 'Any gender' };

export const STATUS_LABEL: Record<RoommateStatus, string> = { pending_review: 'In review', active: 'Live', rejected: 'Rejected', filled: 'Filled', expired: 'Expired', removed: 'Removed' };
export const STATUS_TONE: Record<RoommateStatus, BadgeTone> = { pending_review: 'warning', active: 'success', rejected: 'danger', filled: 'info', expired: 'warning', removed: 'neutral' };

export const REPORT_REASONS: Array<{ id: ReportReason; label: string }> = [
  { id: 'scam', label: 'Looks like a scam' }, { id: 'fake', label: 'Fake or copied photos' }, { id: 'unsafe', label: 'Feels unsafe' },
  { id: 'wrong_info', label: 'Wrong information' }, { id: 'already_taken', label: 'Already taken' }, { id: 'abuse', label: 'Abusive' }, { id: 'other', label: 'Something else' },
];

export const SAFETY_POINTS = [
  'Meet in a public place first and bring a friend.',
  'See the apartment and the paid receipt before you hand over any money.',
  'Never pay a "reservation fee" to someone you have not met. Quvex cannot protect payments made outside the app.',
] as const;

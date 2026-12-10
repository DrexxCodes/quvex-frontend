import { Badge } from '@/components/ui/Badge';
import { ESCROW_LABEL, ESCROW_TONE } from '../constants';
import type { EscrowStatus } from '../types';

export const EscrowBadge = ({ status }: { status: EscrowStatus }) => <Badge tone={ESCROW_TONE[status]}>{ESCROW_LABEL[status]}</Badge>;

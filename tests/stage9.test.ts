import { describe, expect, it } from 'vitest';
import { BADGE_META } from '../src/components/ui/VerifiedBadge';
import { ID_LABEL, ID_TYPES, privacyPoints } from '../src/features/verification/constants';
import { feedQuery } from '../src/features/roommates/api';
import { EMPTY_FILTERS, REPORT_REASONS, STATUS_LABEL } from '../src/features/roommates/constants';
import { chainOf, childrenOf, placeFilter } from '../src/features/locations/lib';
import type { LocationNode } from '../src/features/locations/types';

const L = (id: string, kind: LocationNode['kind'], parentId: string | null, name = id): LocationNode => ({ id, kind, parentId, name, sortOrder: 0 });
const tree = [L('s', 'state', null), L('i', 'institution', 's'), L('c', 'campus', 'i'), L('z1', 'zone', 'c'), L('z2', 'zone', 'c'), L('h', 'hub', null)];

describe('locations helpers', () => {
  it('walks from a zone up to its state, root first', () => expect(chainOf(tree, 'z1').map((l) => l.id)).toEqual(['s', 'i', 'c', 'z1']));
  it('returns nothing for an unknown id', () => expect(chainOf(tree, 'nope')).toEqual([]));
  it('lists the children of one parent by kind', () => {
    expect(childrenOf(tree, 'c', 'zone').map((l) => l.id)).toEqual(['z1', 'z2']);
    expect(childrenOf(tree, null, 'state').map((l) => l.id)).toEqual(['s']);
  });
  it('turns a picked place into the filter the API understands', () => {
    expect(placeFilter(tree, 'z1')).toEqual({ zoneId: 'z1', campusId: '' });
    expect(placeFilter(tree, 'c')).toEqual({ zoneId: '', campusId: 'c' });
    expect(placeFilter(tree, 's')).toEqual({ zoneId: '', campusId: '' });
    expect(placeFilter(tree, '')).toEqual({ zoneId: '', campusId: '' });
  });
});

describe('roommate feed query', () => {
  it('sends nothing for empty filters but the page size', () => expect(feedQuery(EMPTY_FILTERS)).toBe('limit=20'));
  it('uses same-gender matching instead of a plain gender filter', () => {
    expect(feedQuery({ ...EMPTY_FILTERS, lookingAs: 'female', gender: 'male' })).toBe('lookingAs=female&limit=20');
    expect(feedQuery({ ...EMPTY_FILTERS, gender: 'male' })).toBe('gender=male&limit=20');
  });
  it('turns naira into kobo and keeps dates', () => {
    expect(feedQuery({ ...EMPTY_FILTERS, minNaira: '30000', maxNaira: '120000.50', moveInFrom: '2027-01-01' }, 'abc')).toBe('minBudget=3000000&maxBudget=12000050&moveInFrom=2027-01-01&limit=20&cursor=abc');
  });
  it('prefers a single zone over its campus', () => expect(feedQuery({ ...EMPTY_FILTERS, zoneId: 'z', campusId: 'c' })).toBe('zoneId=z&limit=20'));
});

describe('verification copy', () => {
  it('has a label for every document and a colour for every badge', () => {
    for (const kinds of Object.values(ID_TYPES)) for (const t of kinds) expect(ID_LABEL[t]).toBeTruthy();
    expect(Object.keys(BADGE_META).sort()).toEqual(['alumni', 'lodge_agent', 'merchant', 'student']);
  });
  it('gives students school documents and businesses government ones', () => {
    expect(ID_TYPES.student).not.toContain('nin');
    expect(ID_TYPES.merchant).toContain('nin');
  });
  it('tells people when their photos are deleted', () => expect(privacyPoints(30).join(' ')).toContain('30 days'));
});

describe('roommate labels', () => {
  it('covers every status and reason', () => {
    for (const s of ['pending_review', 'active', 'rejected', 'filled', 'expired', 'removed'] as const) expect(STATUS_LABEL[s]).toBeTruthy();
    expect(REPORT_REASONS.map((r) => r.id)).toContain('scam');
  });
});

import { describe, expect, it } from 'vitest';
import { browseQuery } from '../src/features/lodge/api';
import { ADMIN_TABS, ESCROW_LABEL, LIMITS, ROOM_LABEL, SELLER_TABS, STATUS_LABEL, STATUS_TONE } from '../src/features/lodge/constants';
import { publishIssues } from '../src/features/lodge/readiness';
import type { BrowseFilters } from '../src/features/lodge/types';

const base = { title: 'Nice room', description: 'x'.repeat(40), annualRentKobo: 20_000_000, cautionFeeKobo: 0, agencyFeeKobo: 0, state: 'Anambra', zone: 'Ifite', imageCount: 3 };
const filters: BrowseFilters = { q: '', roomType: '', campusId: '', zoneId: '', minNaira: '', maxNaira: '', sort: 'new' };

describe('lodge readiness (mirrors the server rules)', () => {
  it('passes a complete lodge', () => expect(publishIssues(base)).toEqual([]));
  it('lists exactly what is missing, in the server order', () => {
    const f = publishIssues({ ...base, title: 'ab', description: 'short', annualRentKobo: 0, state: null, imageCount: LIMITS.minPhotos - 1 }).map((i) => i.field);
    expect(f).toEqual(['title', 'description', 'rent', 'location', 'media']);
  });
  it('treats the untitled placeholder as no name', () => expect(publishIssues({ ...base, title: 'Untitled lodge' })[0]?.field).toBe('title'));
  it('wants the total above the Paystack minimum', () => expect(publishIssues({ ...base, annualRentKobo: 5_000 }).map((i) => i.field)).toEqual(['total']));
});

describe('browse query', () => {
  it('sends only what is set, with 20 per page', () => {
    expect(browseQuery(filters)).toBe('sort=new&limit=20');
    expect(browseQuery({ ...filters, q: ' ifite ', roomType: 'flat', minNaira: '1000', maxNaira: '5000.50', sort: 'price_asc' }, 'abc')).toBe('q=ifite&roomType=flat&minPrice=100000&maxPrice=500050&sort=price_asc&limit=20&cursor=abc');
  });
  it('drops a price that is not a number', () => expect(browseQuery({ ...filters, minNaira: 'abc' })).toBe('sort=new&limit=20'));
});

describe('labels', () => {
  it('cover every status the server can send', () => {
    for (const s of ['draft', 'pending_review', 'active', 'rejected', 'paused', 'rented', 'expired', 'archived'] as const) {
      expect(STATUS_LABEL[s]).toBeTruthy();
      expect(STATUS_TONE[s]).toBeTruthy();
    }
    for (const s of ['pending_payment', 'held', 'disputed', 'released', 'refunded', 'cancelled'] as const) expect(ESCROW_LABEL[s]).toBeTruthy();
    expect(Object.keys(ROOM_LABEL)).toHaveLength(7);
  });
  it('offers the tabs the server queues answer to', () => {
    expect(ADMIN_TABS.map((t) => t.id)).toEqual(['disputed', 'held', 'refunds', 'history']);
    expect(SELLER_TABS.map((t) => t.id)).toContain('disputed');
  });
});

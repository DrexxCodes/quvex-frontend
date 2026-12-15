import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { SELLER_SECTIONS } from '../src/constants/nav';
import { FRESH_DAYS, isFreshAccount } from '../src/features/tour/fresh';
import { placeCard, pad } from '../src/features/tour/place';
import { accountSteps, storeSteps } from '../src/features/tour/steps';
import { markTour, queueTour, readTourState, tourQueued, tourSeen } from '../src/features/tour/storage';

const memory = new Map<string, string>();
beforeEach(() => {
  memory.clear();
  (globalThis as unknown as { localStorage: Storage }).localStorage = {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, v),
    removeItem: (k: string) => void memory.delete(k),
    clear: () => memory.clear(),
    key: () => null,
    length: 0,
  };
});

describe('tour storage', () => {
  it('starts empty', () => {
    expect(tourSeen('u1', 'account')).toBe(false);
    expect(tourQueued('u1', 'store')).toBe(false);
  });

  it('remembers finished and skipped, per account', () => {
    markTour('u1', 'account', 'skipped');
    markTour('u1', 'store', 'done');
    expect(tourSeen('u1', 'account')).toBe(true);
    expect(tourSeen('u1', 'store')).toBe(true);
    expect(readTourState('u1').done.account?.outcome).toBe('skipped');
    expect(readTourState('u1').done.store?.outcome).toBe('done');
    expect(tourSeen('u2', 'account')).toBe(false); // another person on the same browser
  });

  it('queues the store tour once and clears the queue when it is finished or skipped', () => {
    queueTour('u1', 'store');
    queueTour('u1', 'store');
    expect(readTourState('u1').queued).toEqual(['store']);
    expect(tourQueued('u1', 'store')).toBe(true);
    markTour('u1', 'store', 'skipped');
    expect(tourQueued('u1', 'store')).toBe(false);
  });

  it('does not queue a tour that was already seen', () => {
    markTour('u1', 'store', 'done');
    queueTour('u1', 'store');
    expect(readTourState('u1').queued).toEqual([]);
  });

  it('survives junk in storage', () => {
    memory.set('quvex.tour.v1.u1', '{not json');
    expect(tourSeen('u1', 'account')).toBe(false);
    memory.set('quvex.tour.v1.u1', JSON.stringify({ done: { account: { outcome: 'weird', at: 'x' } }, queued: ['nope', 'store'] }));
    expect(tourSeen('u1', 'account')).toBe(false);
    expect(readTourState('u1').queued).toEqual(['store']);
  });
});

describe('fresh accounts', () => {
  const now = Date.parse('2026-12-15T12:00:00Z');
  it('counts a recent signup as fresh and an old one as not', () => {
    expect(isFreshAccount('2026-12-15T09:00:00Z', now)).toBe(true);
    expect(isFreshAccount(new Date(now - (FRESH_DAYS - 1) * 86_400_000).toISOString(), now)).toBe(true);
    expect(isFreshAccount(new Date(now - (FRESH_DAYS + 1) * 86_400_000).toISOString(), now)).toBe(false);
  });
  it('is not fresh without a date', () => {
    expect(isFreshAccount(undefined, now)).toBe(false);
    expect(isFreshAccount('not a date', now)).toBe(false);
  });
});

describe('placeCard', () => {
  const viewport = { width: 1200, height: 800 };
  const card = { width: 350, height: 200 };

  it('puts the card on the preferred side when it fits', () => {
    const p = placeCard({ target: { top: 100, left: 20, width: 200, height: 40 }, card, viewport, prefer: 'right' });
    expect(p.side).toBe('right');
    expect(p.left).toBe(20 + 200 + 14);
  });

  it('moves to another side when the preferred one has no room', () => {
    const p = placeCard({ target: { top: 700, left: 400, width: 200, height: 60 }, card, viewport, prefer: 'bottom' });
    expect(p.side).toBe('top');
    expect(p.top + card.height).toBeLessThanOrEqual(700);
  });

  it('keeps the card inside the screen', () => {
    const p = placeCard({ target: { top: 100, left: 1150, width: 40, height: 40 }, card, viewport, prefer: 'bottom' });
    expect(p.left + card.width).toBeLessThanOrEqual(viewport.width - 12);
    expect(p.left).toBeGreaterThanOrEqual(12);
  });

  it('centres a step with no target', () => {
    const p = placeCard({ target: null, card, viewport });
    expect(p.side).toBe('center');
    expect(p.left).toBe((1200 - 350) / 2);
    expect(p.top).toBe((800 - 200) / 2);
  });

  it('centres when the target is too big for any side', () => {
    expect(placeCard({ target: { top: 10, left: 10, width: 1180, height: 780 }, card, viewport }).side).toBe('center');
  });

  it('pads the highlight', () => {
    expect(pad({ top: 10, left: 10, width: 100, height: 20 }, 6)).toEqual({ top: 4, left: 4, width: 112, height: 32 });
  });
});

describe('tour steps point at things that exist', () => {
  // every data-tour name written in the app (plus the sidebar's, which are built from the menu)
  const names = new Set<string>();
  const walk = (dir: string) => {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.tsx$/.test(f)) for (const m of readFileSync(p, 'utf8').matchAll(/(?:data-tour|tourId)="([^"]+)"/g)) names.add(m[1]!);
    }
  };
  walk(join(__dirname, '../src'));
  for (const s of SELLER_SECTIONS) for (const i of s.items) names.add(`nav-${i.href.split('/').filter(Boolean).slice(1).join('-') || 'overview'}`);

  const all = [...accountSteps({ store: 'open' }), ...accountSteps({ store: 'own' }), ...accountSteps({ store: 'admin' }), ...storeSteps()];

  it.each(all.filter((s) => s.target).map((s) => [s.target!, s.title]))('%s (%s) exists on a page', (target) => {
    expect(names.has(target), `no data-tour="${target}" in the app`).toBe(true);
  });

  it('has a title and text on every step, and a centred welcome and finish', () => {
    for (const s of all) {
      expect(s.title.length).toBeGreaterThan(2);
      expect(s.body.length).toBeGreaterThan(10);
    }
    for (const list of [accountSteps({ store: 'open' }), storeSteps()]) {
      expect(list[0]!.target).toBeUndefined();
      expect(list.at(-1)!.target).toBeUndefined();
    }
  });

  it('the account tour has no store step when the store is banned', () => {
    expect(accountSteps({ store: 'none' }).some((s) => s.target === 'account-store')).toBe(false);
    expect(accountSteps({ store: 'own' }).some((s) => s.target === 'account-store')).toBe(true);
  });
});

import { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Row = Record<string, unknown> | null;
const state: { userId: string | null; profile: Row; business: Row } = { userId: null, profile: null, business: null };

// A stand-in for the Supabase client: `.from(table).select().eq().maybeSingle()`.
const query = (table: string) => {
  const chain = { select: () => chain, eq: () => chain, maybeSingle: async () => ({ data: table === 'profiles' ? state.profile : state.business }) };
  return chain;
};

vi.mock('@/lib/supabase/proxy', () => ({
  readSession: async () => ({
    response: NextResponse.next(),
    supabase: state.userId ? { from: query } : null,
    userId: state.userId,
  }),
}));

const { proxy } = await import('../src/proxy');

const run = (path: string) => proxy(new NextRequest(new URL(path, 'http://localhost:3000')));
const location = (res: Response) => res.headers.get('location')?.replace('http://localhost:3000', '') ?? null;

const as = (role: 'user' | 'seller' | 'admin' | null, status?: string) => {
  state.userId = role ? 'u1' : null;
  state.profile = role ? { role } : null;
  state.business = status ? { status } : null;
};

describe('proxy: guests', () => {
  beforeEach(() => as(null));

  it.each(['/account', '/dashboard', '/dashboard/products', '/admin', '/admin/settings', '/orders'])('sends %s to login with ?next', async (path) => {
    const res = await run(path);
    expect(res.status).toBe(307);
    expect(location(res)).toBe(`/login?next=${encodeURIComponent(path)}`);
  });

  it('keeps the query string in next', async () => {
    expect(location(await run('/account?tab=orders'))).toBe(`/login?next=${encodeURIComponent('/account?tab=orders')}`);
  });

  it.each(['/', '/categories', '/lodges', '/cart', '/login', '/signup', '/forgot-password', '/reset-password', '/seller/@someone'])('lets guests view %s', async (path) => {
    const res = await run(path);
    expect(res.status).toBe(200);
    expect(res.headers.get('location')).toBeNull();
  });

  it('sends /checkout to login and keeps the Buy now query so they come back to it', async () => {
    expect(location(await run('/checkout'))).toBe(`/login?next=${encodeURIComponent('/checkout')}`);
    expect(location(await run('/checkout?now=1'))).toBe(`/login?next=${encodeURIComponent('/checkout?now=1')}`);
    expect(location(await run('/checkout/'))).toMatch(/^\/login\/?\?next=%2Fcheckout/); // a trailing slash is no way round
  });

  it('leaves the Paystack return page open', async () => {
    const res = await run('/checkout/return?reference=ord_abc');
    expect(res.status).toBe(200);
    expect(res.headers.get('location')).toBeNull();
  });

  it('does not confuse /administrator or /accounting with protected prefixes', async () => {
    expect((await run('/administrator')).status).toBe(200);
    expect((await run('/accounting')).status).toBe(200);
  });
});

describe('proxy: buyers', () => {
  beforeEach(() => as('user'));

  it('can open account', async () => expect((await run('/account')).status).toBe(200));
  it('is sent to onboarding from the seller dashboard', async () => {
    expect(location(await run('/dashboard'))).toBe('/dashboard/onboarding');
    expect(location(await run('/dashboard/products'))).toBe('/dashboard/onboarding');
  });
  it('can open onboarding', async () => expect((await run('/dashboard/onboarding')).status).toBe(200));
  it('gets a 404 for the admin area, not a redirect that reveals it', async () => {
    const res = await run('/admin');
    expect(res.status).toBe(404);
    expect(res.headers.get('location')).toBeNull();
  });
  it('is bounced away from login to the home page', async () => expect(location(await run('/login'))).toBe('/'));
  it('can open checkout', async () => {
    expect((await run('/checkout')).status).toBe(200);
    expect((await run('/checkout?now=1')).status).toBe(200);
  });
  it('is sent on to checkout from login, and ignores an unsafe next', async () => {
    expect(location(await run(`/login?next=${encodeURIComponent('/checkout?now=1')}`))).toBe('/checkout?now=1');
    expect(location(await run(`/signup?next=${encodeURIComponent('//evil.com')}`))).toBe('/');
  });
  it('can still use reset-password (recovery session)', async () => expect((await run('/reset-password')).status).toBe(200));
});

describe('proxy: sellers', () => {
  it.each(['pending', 'active', 'suspended'])('a %s seller reaches the dashboard', async (status) => {
    as('seller', status);
    expect((await run('/dashboard')).status).toBe(200);
    expect((await run('/dashboard/wallet')).status).toBe(200);
  });
  it('a banned seller is blocked from the seller area', async () => {
    as('seller', 'banned');
    expect(location(await run('/dashboard'))).toBe('/account?seller=banned');
  });
  it('a seller with a business cannot reopen onboarding', async () => {
    as('seller', 'pending');
    expect(location(await run('/dashboard/onboarding'))).toBe('/dashboard');
  });
  it('is sent to the dashboard after login', async () => {
    as('seller', 'active');
    expect(location(await run('/login'))).toBe('/dashboard');
  });
  it('gets a 404 for admin', async () => {
    as('seller', 'active');
    expect((await run('/admin')).status).toBe(404);
  });
});

describe('proxy: admins', () => {
  beforeEach(() => as('admin'));
  it('does not carry an admin on to checkout from login', async () => {
    expect(location(await run(`/login?next=${encodeURIComponent('/checkout')}`))).toBe('/admin');
  });
  it('reaches admin', async () => expect((await run('/admin/settings')).status).toBe(200));
  it('is sent to admin from the seller dashboard and from login', async () => {
    expect(location(await run('/dashboard'))).toBe('/admin');
    expect(location(await run('/signup'))).toBe('/admin');
  });

  describe('store addresses', () => {
    it('sends /seller/name to /seller/@name for anyone', async () => {
      as(null);
      const res = await run('/seller/Ada_Store?sort=popular');
      expect(res.status).toBe(308);
      expect(location(res)).toBe('/seller/@ada_store?sort=popular');
    });
    it('leaves the canonical address alone', async () => {
      as(null);
      expect(location(await run('/seller/@ada_store'))).toBeNull();
    });
  });
});

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AUTH_ONLY_PATHS, GUEST_ONLY_PATHS, HOME_FOR_ROLE, PROTECTED_PREFIXES } from '@/features/auth/constants';
import { safeNext } from '@/features/auth/redirect';
import type { BusinessStatus, Role } from '@/features/auth/types';
import { needsStoreRedirect } from '@/features/seller/lib/username';
import { readSession } from '@/lib/supabase/proxy';

/**
 * Session guard for the (user), (seller) and (admin) route groups.
 * UX-level protection only. The backend and RLS enforce the same rules independently.
 */
const matches = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // /seller/name has one canonical address, /seller/@name. Must run before the public early return below.
  const store = needsStoreRedirect(pathname);
  if (store) {
    const url = request.nextUrl.clone();
    url.pathname = store;
    return NextResponse.redirect(url, 308);
  }
  const bare = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const needsAuth = PROTECTED_PREFIXES.some((p) => matches(pathname, p)) || AUTH_ONLY_PATHS.some((p) => p === bare);
  const guestOnly = GUEST_ONLY_PATHS.some((p) => matches(pathname, p));

  const session = await readSession(request);
  if (!needsAuth && !guestOnly) return session.response; // public page: only refresh the cookie

  const go = (path: string, params?: Record<string, string>) => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = '';
    for (const [k, v] of Object.entries(params ?? {})) url.searchParams.set(k, v);
    const res = NextResponse.redirect(url);
    session.response.cookies.getAll().forEach((c) => res.cookies.set(c)); // keep refreshed tokens
    return res;
  };

  if (!session.userId || !session.supabase) {
    return needsAuth ? go('/login', { next: `${pathname}${search}` }) : session.response;
  }

  const [{ data: profile }, { data: business }] = await Promise.all([
    session.supabase.from('profiles').select('role').eq('id', session.userId).maybeSingle(),
    session.supabase.from('businesses').select('status').eq('owner_id', session.userId).maybeSingle(),
  ]);
  const role: Role = (profile?.role as Role | undefined) ?? 'user';
  const status = business?.status as BusinessStatus | undefined;

  if (guestOnly) {
    // Already signed in (say, in another tab) and sent to login from checkout: carry on to where they were going. Admins cannot buy, so they go home.
    const next = role === 'admin' ? null : request.nextUrl.searchParams.get('next');
    const target = next ? safeNext(next, HOME_FOR_ROLE[role]) : HOME_FOR_ROLE[role];
    const url = new URL(target, request.nextUrl.origin);
    const res = NextResponse.redirect(url);
    session.response.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  }

  if (matches(pathname, '/admin') && role !== 'admin') {
    // Do not reveal that the admin area exists.
    return NextResponse.rewrite(new URL('/not-found-admin', request.url), { status: 404 });
  }

  if (matches(pathname, '/dashboard')) {
    if (role === 'admin') return go('/admin');
    if (role !== 'seller') return pathname === '/dashboard/onboarding' ? session.response : go('/dashboard/onboarding');
    if (status === 'banned') return go('/account', { seller: 'banned' });
    if (pathname === '/dashboard/onboarding') return go('/dashboard'); // already has a business
  }

  return session.response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|manifest.webmanifest|brand/|auth/|icons/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|map)$).*)'],
};

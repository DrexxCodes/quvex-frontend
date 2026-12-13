/** Pages of the app an admin message can send people to. Every path is a real route; the picker shows them by name. */
export interface AppPage {
  label: string;
  path: string;
}
export interface AppPageGroup {
  group: string;
  pages: AppPage[];
}

export const APP_PAGES: AppPageGroup[] = [
  {
    group: 'Shopping',
    pages: [
      { label: 'Home', path: '/' },
      { label: 'Categories', path: '/categories' },
      { label: 'Search', path: '/search' },
      { label: 'Lodges', path: '/lodges' },
      { label: 'Roommate finder', path: '/lodges/roommates' },
      { label: 'Cart', path: '/cart' },
    ],
  },
  {
    group: 'Account',
    pages: [
      { label: 'My account', path: '/account' },
      { label: 'My orders', path: '/orders' },
      { label: 'My lodge bookings', path: '/account/lodges' },
      { label: 'My roommate posts', path: '/account/roommates' },
      { label: 'Get verified', path: '/account/verify' },
      { label: 'Referrals', path: '/account/referrals' },
      { label: 'Notifications', path: '/notifications' },
    ],
  },
  {
    group: 'Seller dashboard',
    pages: [
      { label: 'Overview', path: '/dashboard' },
      { label: 'Orders', path: '/dashboard/orders' },
      { label: 'Products', path: '/dashboard/products' },
      { label: 'Inventory', path: '/dashboard/inventory' },
      { label: 'Lodge bookings', path: '/dashboard/lodge-bookings' },
      { label: 'Wallet', path: '/dashboard/wallet' },
      { label: 'Verification', path: '/dashboard/verification' },
    ],
  },
];

export type LinkMode = 'none' | 'page' | 'url';

/** The link to send, or an error text. `none` means no link. */
export function buildLink(mode: LinkMode, page: string, url: string): { link?: string; error?: string } {
  if (mode === 'none') return {};
  if (mode === 'page') return page ? { link: page } : { error: 'Pick a page' };
  const u = url.trim();
  try {
    const parsed = new URL(u);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password || !parsed.hostname.includes('.')) throw new Error('bad');
    return { link: u };
  } catch {
    return { error: 'Enter a full web address starting with https://' };
  }
}

export const GROUP_LABEL = { buyers: 'All buyers', sellers: 'All sellers', staff: 'Admins with any privilege', all: 'Everyone' } as const;

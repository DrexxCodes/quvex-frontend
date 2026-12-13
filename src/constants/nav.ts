import { BadgeCheck, Bell, UserSearch, BedDouble, Gift, ShieldPlus, Boxes, ClipboardCheck, Flag, Landmark, ScrollText, MapPin, CalendarDays, Gauge, Home, Undo2, LayoutGrid, Package, Settings, ShoppingBag, ShoppingCart, Store, User, Users, Wallet, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Admin pages only: the scope that opens the page. The menu hides the item, and the page is gated, without it. */
  scope?: string;
}

/** Mobile glass bottom nav: Home, Categories, Lodges, Cart, Account. */
export const BOTTOM_NAV: NavItem[] = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Categories', href: '/categories', icon: LayoutGrid },
  { label: 'Lodges', href: '/lodges', icon: Store },
  { label: 'Cart', href: '/cart', icon: ShoppingCart },
  { label: 'Account', href: '/account', icon: User },
];

export interface NavSection {
  heading: string;
  items: NavItem[];
}

/** Sidebar groups, headed like the inspo ("GENERAL", "HELP & SETTINGS"). */
export const SELLER_SECTIONS: NavSection[] = [
  {
    heading: 'General',
    items: [
      { label: 'Overview', href: '/dashboard', icon: Gauge },
      { label: 'Products', href: '/dashboard/products', icon: Package },
      { label: 'Inventory', href: '/dashboard/inventory', icon: Boxes },
      { label: 'Orders', href: '/dashboard/orders', icon: ShoppingBag },
      { label: 'Lodges', href: '/dashboard/lodges', icon: BedDouble },
      { label: 'Lodge bookings', href: '/dashboard/lodge-bookings', icon: Landmark },
      { label: 'Verification', href: '/dashboard/verification', icon: BadgeCheck },
      { label: 'Wallet', href: '/dashboard/wallet', icon: Wallet },
    ],
  },
  { heading: 'Help & settings', items: [{ label: 'Settings', href: '/dashboard/settings', icon: Settings }] },
];

export const ADMIN_SECTIONS: NavSection[] = [
  {
    heading: 'General',
    items: [
      { label: 'Overview', href: '/admin', icon: Gauge, scope: 'overview.view' },
      { label: 'Approvals', href: '/admin/approvals', icon: ClipboardCheck, scope: 'approvals.view' },
      { label: 'Lodge approvals', href: '/admin/lodge-approvals', icon: BedDouble, scope: 'lodge_approvals.view' },
      { label: 'Escrow', href: '/admin/escrow', icon: Landmark, scope: 'escrow.view' },
      { label: 'Verifications', href: '/admin/verifications', icon: BadgeCheck, scope: 'verifications.view' },
      { label: 'Roommates', href: '/admin/roommates', icon: Users, scope: 'roommates.view' },
      { label: 'Reports', href: '/admin/reports', icon: Flag, scope: 'reports.view' },
      { label: 'Locations', href: '/admin/locations', icon: MapPin, scope: 'locations.view' },
      { label: 'Businesses', href: '/admin/businesses', icon: Store, scope: 'businesses.view' },
      { label: 'Refunds', href: '/admin/refunds', icon: Undo2, scope: 'refunds.view' },
      { label: 'Catalogue', href: '/admin/catalogue', icon: LayoutGrid, scope: 'catalogue.view' },
      { label: 'Money', href: '/admin/money', icon: Wallet, scope: 'money.view' },
      { label: 'Payout controls', href: '/admin/payout-controls', icon: CalendarDays, scope: 'payouts.view' },
      { label: 'Users', href: '/admin/users', icon: UserSearch, scope: 'users.view' },
      { label: 'Notifications', href: '/admin/notifications', icon: Bell, scope: 'notifications.view' },
      { label: 'Referrals', href: '/admin/referrals', icon: Gift, scope: 'referrals.view' },
      { label: 'Teams', href: '/admin/teams', icon: ShieldPlus, scope: 'team.view' },
      { label: 'Audit log', href: '/admin/audit', icon: ScrollText, scope: 'audit.view' },
    ],
  },
  {
    heading: 'Help & settings',
    items: [
      { label: 'Settings', href: '/admin/settings', icon: Wrench, scope: 'settings.view' },
    ],
  },
];

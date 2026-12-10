import { BadgeCheck, BedDouble, Boxes, ClipboardCheck, Flag, Landmark, ScrollText, MapPin, CalendarDays, Gauge, Home, Undo2, LayoutGrid, Package, Settings, ShoppingBag, ShoppingCart, Store, User, Users, Wallet, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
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
      { label: 'Overview', href: '/admin', icon: Gauge },
      { label: 'Approvals', href: '/admin/approvals', icon: ClipboardCheck },
      { label: 'Lodge approvals', href: '/admin/lodge-approvals', icon: BedDouble },
      { label: 'Escrow', href: '/admin/escrow', icon: Landmark },
      { label: 'Verifications', href: '/admin/verifications', icon: BadgeCheck },
      { label: 'Roommates', href: '/admin/roommates', icon: Users },
      { label: 'Reports', href: '/admin/reports', icon: Flag },
      { label: 'Locations', href: '/admin/locations', icon: MapPin },
      { label: 'Businesses', href: '/admin/businesses', icon: Store },
      { label: 'Refunds', href: '/admin/refunds', icon: Undo2 },
      { label: 'Catalogue', href: '/admin/catalogue', icon: LayoutGrid },
      { label: 'Money', href: '/admin/money', icon: Wallet },
      { label: 'Payout controls', href: '/admin/payout-controls', icon: CalendarDays },
      { label: 'Audit log', href: '/admin/audit', icon: ScrollText },
    ],
  },
  {
    heading: 'Help & settings',
    items: [
      { label: 'Settings', href: '/admin/settings', icon: Wrench },
    ],
  },
];

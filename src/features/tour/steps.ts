import type { TourStep } from './types';

/**
 * Account page tour: what each part of the page is for. `store` says what the store tile shows for this person.
 * Targets are `data-tour` attributes on the page; a step whose target is not on screen is skipped.
 */
export function accountSteps({ store }: { store: 'open' | 'own' | 'admin' | 'none' }): TourStep[] {
  const storeStep: TourStep | null =
    store === 'open'
      ? { target: 'account-store', placement: 'top', title: 'Open a store', body: 'Want to sell? Opening a store takes a few minutes. Your store gets its own page, a seller dashboard and a wallet for your earnings.' }
      : store === 'own'
        ? { target: 'account-store', placement: 'top', title: 'Your store', body: 'Your seller dashboard is one tap away: products, orders, stock and your wallet.' }
        : store === 'admin'
          ? { target: 'account-store', placement: 'top', title: 'Admin dashboard', body: 'The control room for running the platform.' }
          : null;

  return [
    { title: 'Welcome to Quvex', body: 'This is your account page. Here is a quick look at what everything is for. It takes about a minute, and you can skip any time.' },
    { target: 'account-header', placement: 'bottom', title: 'Your profile', body: 'Your name, your email and what kind of account you have.' },
    { target: 'account-details', placement: 'right', title: 'Your details', body: 'Keep your name and phone number up to date. They fill in checkout for you, and sellers may call the number to deliver.' },
    { target: 'main-nav', placement: 'bottom', when: 'wide', title: 'Find your way around', body: 'Browse categories and lodges from here.' },
    { target: 'bottom-nav', placement: 'top', when: 'narrow', title: 'Find your way around', body: 'Use this bar to move between Home, Categories, Lodges, your Cart and your Account.' },
    { target: 'topbar-actions', placement: 'bottom', title: 'Cart, messages and alerts', body: 'Switch between light and dark, open your cart, read your chats and see your notifications.' },
    { target: 'account-orders', placement: 'bottom', title: 'My orders', body: 'Follow what you have bought, confirm when it arrives, or ask for a refund if something is wrong.' },
    { target: 'account-lodges', placement: 'bottom', title: 'My lodge bookings', body: 'Your lodge bookings and where each one stands.' },
    { target: 'account-verify', placement: 'bottom', title: 'Get verified', body: 'Verify your account to earn a verified badge. It helps people trust you.' },
    { target: 'account-roommates', placement: 'bottom', title: 'My roommate posts', body: 'Manage the roommate posts you have shared.' },
    { target: 'account-referrals', placement: 'top', title: 'Referrals', body: 'Get your own link and invite friends to Quvex. You can see how many have joined.' },
    ...(storeStep ? [storeStep] : []),
    { target: 'account-devices', placement: 'top', title: 'Your devices', body: 'See where you are signed in and which devices get your notifications. Sign out any device you do not recognise.' },
    { target: 'account-signout', placement: 'top', title: 'Sign out', body: 'Finished on a shared phone or computer? Sign out here.' },
    { title: 'You are all set', body: 'You can replay this tour any time with the Take the tour button at the top of this page.' },
  ];
}

/** Seller dashboard tour, started after a store is created. Wide screens walk the sidebar; narrow screens point at the menu button. */
export function storeSteps(): TourStep[] {
  return [
    { title: 'Your store is ready', body: 'Here is where everything lives in your seller dashboard. It takes about a minute, and you can skip any time.' },
    { target: 'store-card', placement: 'right', when: 'wide', title: 'Your store', body: 'Your store name and link. Buyers find you at this address.' },
    { target: 'nav-overview', placement: 'right', when: 'wide', title: 'Overview', body: 'Your earnings, orders and sales over any dates you choose.' },
    { target: 'nav-products', placement: 'right', when: 'wide', title: 'Products', body: 'Add, edit and publish what you sell. Start here.' },
    { target: 'nav-inventory', placement: 'right', when: 'wide', title: 'Inventory', body: 'Keep an eye on stock and get alerts when an item runs low.' },
    { target: 'nav-orders', placement: 'right', when: 'wide', title: 'Orders', body: 'Process, ship and deliver orders, and answer refund requests.' },
    { target: 'nav-lodges', placement: 'right', when: 'wide', title: 'Lodges', body: 'List lodges and hostels, and see the bookings that come in. Lodge agents use these two.' },
    { target: 'nav-verification', placement: 'right', when: 'wide', title: 'Verification', body: 'Get verified to show buyers you are a trusted seller.' },
    { target: 'nav-wallet', placement: 'right', when: 'wide', title: 'Wallet', body: 'Your balance, payouts and withdrawals.' },
    { target: 'nav-settings', placement: 'right', when: 'wide', title: 'Settings', body: 'Change your logo and banner, and set a pickup address if buyers can collect from you.' },
    { target: 'nav-view-store', placement: 'right', when: 'wide', title: 'View my store', body: 'See your store the way buyers see it. It opens in a new tab.' },
    { target: 'status-card', placement: 'right', when: 'wide', title: 'Store status', body: 'Where your store stands. New stores wait for approval: save drafts now, and publish once an admin approves.' },
    { target: 'menu-button', placement: 'bottom', when: 'narrow', title: 'Your menu', body: 'Tap here to open your menu: Overview, Products, Inventory, Orders, Lodges, Verification, Wallet and Settings, plus a link to your public store.' },
    { target: 'add-product', placement: 'bottom', title: 'Add a product', body: 'Ready to sell? Add your first product here.' },
    { target: 'sales-range', placement: 'bottom', title: 'Your sales', body: 'Pick the dates you want to look at. Your earnings, orders and charts appear below.' },
    { target: 'alerts', placement: 'bottom', title: 'Messages and notifications', body: 'Buyers\' chats and alerts about your orders show up here.' },
    { title: 'You are all set', body: 'You can replay this tour any time with the question mark at the top of the page.' },
  ];
}

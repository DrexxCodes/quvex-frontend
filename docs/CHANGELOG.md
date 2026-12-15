# Changelog

## Guided tour (15 Dec 2026)

Frontend only. No new packages, no backend change.

- **Account tour for new signups.** A new account (made in the last 14 days) is walked around the account page the first time it opens it: profile, details, orders, lodge bookings, verification, roommate posts, referrals, the store tile, devices and sign out, plus the menus (top bar on wide screens, bottom bar on phones). A plain signup now lands on `/account` (a signup from checkout still goes back to checkout).
- **Store tour.** Right after a store is created, the seller dashboard walks through the sidebar (store card, Overview, Products, Inventory, Orders, Lodges, Verification, Wallet, Settings, View my store, store status), then Add product, the sales dates and messages. On phones it points at the menu button instead.
- **Remembered in the browser.** Finished or skipped is saved per account in `localStorage` (`quvex.tour.v1.<userId>`), so it does not start again by itself.
- **Replay.** "Take the tour" at the top of the account page, and a compass button in the seller header (it goes to the dashboard first if you are on another seller page).
- Keyboard: Right and Left arrows, Escape skips. It follows the page while scrolling, keeps the card on screen on phones, and respects reduced motion.

## Account required to check out (15 Dec 2026)

Needs the backend change of the same date. No database change.

- **No guest checkout.** Guests can still browse and fill a basket, but `/checkout` now needs an account. Tapping Checkout (basket, cart page) or Buy now sends a guest to `/login?next=/checkout` (or `/checkout?now=1`), and after signing in they land back on checkout with the same items.
- **Items are kept.** The basket was already kept in the browser. The Buy now product is now also kept in the browser for a day, so it is still there when the confirmation email opens in a new tab.
- **Login and signup keep the way back.** The "Create an account" and "Sign in" links, the email confirmation link, the resend button and Google sign-in all carry `next`. Both pages say "Your items are saved" when you arrive from checkout.
- **Proxy.** `/checkout` is protected (exact path, `/checkout/return` stays open). A signed-in person who opens `/login?next=...` is sent on to `next` instead of home.
- The "Checking out as a guest" banner is gone. `CheckoutScreen` also redirects to login if the session ends while it is open.

## Reviews: editing, admin removal, lodge reviews (14 Dec 2026)

Needs the backend change of the same date (run `sql/049_review_edit_remove_lodge.sql`).

- **Edit your review.** On your order or lodge booking, "Your review" has an **Edit** button while the admin's edit window is open, with "you can edit this until ..." underneath. Editing reuses the same stars-and-words form (Save changes, Cancel). An edited review shows "edited" on the store page. Once the time is up the button goes away.
- **Admin:** in Settings, a new **Review edit window** field (hours, 0 turns editing off). Opening a business now shows its **Reviews** under its history: the average and total, then every review with the reviewer's name and email, the order or booking number, what was bought and when. **Remove** asks for a reason (the reviewer reads it), then takes the review down; removed reviews stay listed in grey with the reason.
- **If a review is removed,** the buyer's order or booking says "Your review was removed" with the reason, and it cannot be changed or posted again. The seller never sees it.
- **Lodges:** once a booking is released, the student sees "How was {agent}?" on the booking page, and can edit it the same way. Lodge reviews appear on the store's Reviews tab as "Booked: {lodge}", linked while the listing is live.
- No seller replies, by design.
- New: `ReviewEditor` (the shared form), `AdminBusinessReviews`; `ReviewPrompt` now takes a `target` (order or lodge).

## Feature: ratings and reviews (14 Dec 2026)

Needs the backend change of the same date (run `sql/048_seller_reviews.sql`).

- **Rate a seller.** Once an order is delivered or completed, the buyer's order page (and the guest track page) shows "How was {store}?": five tappable stars (keyboard friendly, with "Poor" to "Excellent" underneath), then an optional review box with a counter, then Submit. One review per order. After sending, the order shows "Your review"; the seller sees "The buyer's review" on their copy of the order.
- **Stars you can read.** The new `Stars` component fills to the exact value (4.3 shows four and a bit stars).
- **Store pages** have two tabs, **Products** and **Reviews (n)**, each with its own address (`?tab=reviews`). Reviews show the average and total, then each review newest first (first name and last initial, date, stars, text) with "Bought: {product}" linking to the product while it is still listed. More load as you scroll; the first page is rendered on the server.
- The rating on the store header and on the product page's seller card now shows real numbers (and the store header's rating links to the reviews). "No ratings yet" until the first review.
- **Admin settings:** a new "Auto-confirm delivery" field (days).
- New `features/reviews` (types, api, constants, `Stars`, `StarInput`, `ReviewPrompt`, `OrderReview`, `ReviewCard`, `StoreReviews`, a paging hook, a server loader).

## Lodge booking: real logo on the agent card (14 Dec 2026)

- The agent card shows the store's real logo when it has one, otherwise the generated picture for that username (the same `Avatar` the rest of the app uses). The student card, shown to agents and admins, uses the student's generated avatar instead of initials.
- Needs the backend change of the same date (`agent.logoUrl`).

## UI: lodge booking page touch-up (14 Dec 2026)

Same screen for students, agents and admins (`BookingScreen`); the rules for who can do what are unchanged (still `booking.can` from the server).

- **Header:** bigger photo (a placeholder when there is none), status badge, the booking number as a small chip, the location with a pin, and the total on its own with a "Total paid" label (it says "To pay" while unpaid). The title wraps instead of being cut off.
- **Progress tracker:** Paid, Held in escrow, Released. A disputed booking shows "Frozen by dispute" in red. Hidden for refunded and cancelled bookings.
- **Status message:** an icon, a short headline and the explanation, with an "N days left" chip for the automatic release while the money is held.
- **Actions:** full-width buttons on phones, side by side from `sm`. The warning under "Confirm I got value" is now a soft note with an icon.
- **Large screens:** two columns. Status, actions, dispute and timeline on the left; money and the other party in a sticky right column. Phones keep a single column (status, actions, money, people, timeline).
- **People card:** initials avatar, Call and WhatsApp as two equal buttons, and a clear locked note before payment.
- **Timeline:** the latest event is highlighted, older ones are muted, and the dots line up with the line.
- Split into `BookingHeader`, `EscrowProgress`, `BookingStatus`, `PartyCard` and `BookingTimeline` (new); `BookingScreen` now only handles data and actions. No backend changes.

## Fix: notifications page uses the width on large screens (14 Dec 2026)

- On `lg` and up the page is now two columns: a sticky left column (title, unread count, Mark all read / Delete read, the alerts-on-this-device card, All/Unread filter) and the notification list on the right, which takes the rest of the width. Before, everything sat in one narrow centred column.
- Phones and tablets are unchanged (single column, same order). The signed-out message keeps its narrow centred layout.
- Only `features/notifications/components/NotificationsScreen.tsx` changed. No backend changes.

## Feature: "In escrow" on the wallet, seller dashboard and admin overview (14 Dec 2026)

- New shared `EscrowCard` (`features/wallet`): the amount of lodge money paid by students but not released yet, how many bookings, the earliest release date, and a **View** link to Lodge bookings. A tiny info button explains escrow in one line. It appears only while something is in escrow, so it never clutters an empty state.
- Shown on the **seller wallet** (above the calendar) and the **seller dashboard** (under the summary tiles). The amount is **after the Quvex fee**, i.e. what the seller receives on release. Money frozen by a dispute is called out and marked as able to change (a partial refund).
- **Admin overview**: the Escrow tile now says how much money is held and how much of it is disputed.
- It is not added to "Pending", "Ready to withdraw" or the sales totals: those still move when the money is released, exactly as before.
- Needs the backend change of the same date (new `escrow` fields on `/wallet/summary`, `/seller/analytics/overview` and `/admin/summary`). No database changes.

## Feature: PIN reset by notification, devices and sessions (13 Dec 2026)

- **Forgot PIN:** the sheet now says the reset link is sent to your notifications (button: "Send me a reset link"). The reset page and its messages refer to the notification link. The link opens `/dashboard/wallet/reset-pin?token=...` as before.
- **Devices card** (new `features/devices`), on **Settings** (sellers) and **Account** (everyone):
  - *Logged in*: every login session with browser and system ("Chrome on Windows"), IP and last active. **Sign out** on any other device, and **Sign out all others**.
  - *Receiving your notifications*: every device with notifications on, with **Remove**. This browser is marked "This device" (found by hashing its push token with SHA-256; the token is never sent).
  - Your own device cannot be revoked from the list; sign out is its own button.
- Tests: `tests/devices.test.ts` (8).
- Needs the backend changes below (`046_devices.sql` and the new `/account/*` endpoints).

## Fix: bank picker duplicate keys and search (13 Dec 2026)

- **Console error "two children with the same key":** Paystack lists some bank codes twice, and the picker used the code as the React key. The list is now de-duplicated by code (`uniqueBanks`), so keys are unique. Duplicates were also why the list could look wrong while typing, because React reuses or drops rows when keys clash.
- **Search:** every typed word must appear in the name, in any order, ignoring case, accents and punctuation ("opay dig" finds OPay Digital Services). Names starting with the text come first, then names with a word starting with it. Results are capped at 30 rows so typing stays quick. New `features/wallet/lib/bank-search.ts`.
- **List only while typing:** the bank list is hidden until the seller types. Choosing a bank closes the list and shows it as a chip with a clear button. The picker is now a proper combobox for screen readers.
- `DaySheet` needed no change.

## Fix: seller list cards, inventory order links, PIN setup link (12 Dec 2026)

**Changed**
- Seller Orders, Lodges and Lodge bookings: the one big backdrop around the whole list is gone. Search and tabs sit on the page, and every order, lodge or booking has its own card. (`BookingsList` is shared, so the buyer and admin booking lists get the same cards.)

**Added**
- Inventory stock history: a sale note ("Sold in order QV-XXXX") now links each order number to that order. It opens `/dashboard/orders?open=QV-XXXX`, which opens the order's sheet (the seller order view is a sheet, not a separate page). The number is looked up through the existing order search, then the param is dropped so closing the sheet does not reopen it. No backend change. New: `inventory/lib/order-refs.ts`, `orders/hooks/use-open-from-link.ts`.
- Wallet day sheet: when the PIN is not set, "transaction PIN and security questions" in the blocked message is a link that closes the sheet and opens the PIN setup sheet.

**Notes**
- The orders page is wrapped in `Suspense` because it now reads the query string.

## Feature: admin Users page, faster "Turn on" (12 Dec 2026)

**Added**
- `/admin/users` (scope `users.view`): search by email, then identity header with the account actions (switch off / on with a reason, send password reset; each confirms in place, no pop-ups), and a plain card grid: profile, store, referrals, then notification devices beside the withdrawals (10 at a time, "Load more"). One column on phones, three on `lg`.
- `/auth/confirm` route: swaps the one-time token in an admin-sent reset link for a session, then opens the reset page. Only recovery links are accepted.

**Changed**
- Turning notifications on only waits for the browser's permission prompt. The switch flips at once; creating the token and registering it happen in the background (a failure turns the switch back off and shows the reason). `lib/registration.ts` skips re-registering the same token for the same person within 12 hours.
- Tests: device label and registration throttle.

## Fix + feature: working web push, admin notifications page, delete and cache in the list (12 Dec 2026)

**Fixed**
- `public/firebase-messaging-sw.js` rewritten without CDN scripts: it shows the push itself and opens the link. Before, the Firebase SDK's own click handler ran first and stopped ours, so taps did nothing on http or without an https link; it also depended on a pinned gstatic version differing from the installed `firebase` package. A new worker replaces the old one at once.
- Registration uses one plain worker URL with `updateViaCache: 'none'`.

**Added**
- `/admin/notifications` (scope `notifications.view`; sending needs `notifications.send`): push status card, compose form (one person by email, buyers, sellers, admins, everyone; title, message; link = nothing, a page picked from a list, or an https address; optional "also add to inbox"; a confirm step) and send history.
- Notification list: delete one (trash button) and "Delete read" (with confirm). External links open in a new tab.
- **Cache**: the first 20 notifications are saved on the device per person (1 day) and shown at once, then replaced by the server's answer; only 20 load at first, 20 more on scroll. The copy is cleared on sign-out. `hooks/use-notifications.ts`, `lib/cache.ts`.
- `lib/pages.ts` (page picker, link builder), `tests/notifications.test.ts` (13 tests, including the service worker in a sandbox).

**Notes**
- Pushes shown while the site is open also appear as a system notification.
- iOS only supports web push for the site added to the Home Screen.

## Change: home page, recent products and horizontal categories (11 Dec 2026)

**Added**
- **Recently added** on the home page: the 20 newest listed products in the usual product grid, with a *See all* link to search. It reads `GET /catalog/recent`, which the API caches in Redis for 5 minutes (the page itself also refreshes every 30 s). If the API is down the section simply hides.
- `CategoryRow`: categories in one horizontal, swipeable, snapping row.

**Changed**
- *Shop by category* on the home page uses `CategoryRow` (up to 12 categories) instead of the wrapping grid. The category chips under the search box no longer wrap on wide screens: always one scrolling row.
- `catalogApi.recent()` and `loadRecentProducts()`.

**Removed**
- The three "pillar" cards (One cart, many sellers / Escrow for lodges / Verified sellers) from the home page.

## Fix: page flashed before the launch animation (11 Dec 2026)

**Fixed**
- When the installed app opened, the home page could show for a split second before the splash. The cover relied on a stylesheet file and on the boot script both being applied first. Now the splash carries its own inline `<style>` (`splash-css.ts`, replaces `splash.css`, which is deleted), and in an installed app it is up by default through a `(display-mode: standalone)` media query, so it is covering the screen in the very first paint. The boot script now only switches it **off** (`data-splash="off"`) for a launch that already played or for reduced motion.
- Remove the old `src/components/splash/splash.css` from your copy.

## Change: PWA launch animation and pinch-zoom lock (11 Dec 2026)

**Added**
- **Launch animation** for the installed app (`src/components/splash/`). Full Quvex fades in, *Quality*, *Verified*, *Exchange* slide down from the top one after another, the words leave and "uvex" tucks behind the Q while the Q glides to the centre, then the Q zooms in until its opening fills the screen and the home page is there. About 4.2 s; tap to skip.
  - Runs only when the app is opened from the home screen (standalone display mode, or iOS "Add to Home Screen"), once per launch (`sessionStorage`), and not for people who asked for reduced motion. Add `?splash=1` to any URL to preview it in a browser tab.
  - Plain server-rendered markup plus CSS keyframes, switched on by a tiny boot script before first paint (`boot-script.ts`), so there is no flash of the page and no wait for React. The Q is a vector traced from `public/brand/quvex-mark.png` (`q-paths.ts`), so it stays sharp at 60x. Dark mode uses the white ink.
  - All timings live in `src/constants/splash.ts`.
- `public/brand/quvex-uvex.png` and `quvex-uvex-light.png`: the "uvex" part of the wordmark, cut out for the animation.
- **Pinch-zoom lock**: `maximumScale: 1` and `userScalable: false` in the viewport, `touch-action: pan-x pan-y` on `<html>` (no pinch, no double-tap zoom), and `useZoomLock` (`src/hooks/use-zoom-lock.ts`, mounted by `ZoomLock`) which cancels iOS Safari's `gesture*` events and two-finger touch moves.

**Changed**
- `src/app/layout.tsx`: mounts `SplashScreen`, `ZoomLock` and the boot script; viewport as above.
- `src/app/globals.css`: `touch-action` on `html`.

## Fix: paid item came back into the cart (11 Dec 2026)

**Fixed**
- After paying, the item could reappear in the cart. Coming back from Paystack is a full page load, so the signed-in cart sync (merging the browser's saved lines into the account cart) started at the same moment the payment was being confirmed. When its answer arrived after the cart had been cleared, it put the old lines back. A sync that was started before a local change (clear, add, remove) is now ignored, so what the buyer just did always wins.

## Change: payment success screen (11 Dec 2026)

**Changed**
- After a successful payment the return page shows the order-confirmed illustration (`public/illustrations/order-confirmed.svg`) beside the "Payment received" text (stacked on phones), with no card behind it. The other states (waiting, failed, sold out) are unchanged.

## Fix: cart, Order ID, category cards, dark mode (11 Dec 2026)

**Added**
- **Add to cart on product cards**: a round cart button beside the store name on every card (categories, search, store pages). One tap adds one and shows a tick. A product with a required option (size, colour...) shows an options button that opens the product page instead; a sold-out product has it disabled. Category pages already load 20 at a time and load more on scroll.
- **One Order ID per purchase**: *My orders* groups a multi-seller purchase under one Order ID (seller orders listed inside, with the combined total). The order page and the track page show the same Order ID, with each seller's own order number underneath.

**Fixed**
- **Cart after a sale**: the bought lines now leave the cart even if the buyer never came back from Paystack. The payment is remembered and checked on the next visit (`PendingPaymentSync`); the return page still empties the cart at once. The server also empties the saved cart on payment.
- **Dark mode**: the home *Search* button no longer disappears on hover. The *Used* / *Refurbished* and *Sold out* labels on product photos have a solid background so they read clearly in both themes.

**Changed**
- `ProductCardData` has `needsOptions`; `OrderSummary` has `checkoutId` and `checkoutNumber`; `OrderDetail` has `checkoutNumber`.
- 2 new tests (`tests/order-group.test.ts`).

## Fix: Save draft spinning forever (11 Dec 2026)

**Fixed**
- Every backend call made through `api()` now gives up after 30 s (`timeoutMs` option) and shows "The server took too long to respond. Check your connection and try again." instead of leaving a spinner running. A caller's own abort signal (search-as-you-type) is untouched.
- **Save draft** always clears its loading state, even if something unexpected is thrown.

**Notes**
- Pairs with the backend fix to the product update, where a failed validation could leave the request unanswered.

## Fix: description editor lists (11 Dec 2026)

**Fixed**
- Pressing **Enter** inside a bulleted or numbered item now continues the list (`- ` or the next number) instead of dropping to a plain line. Splitting an item mid-text works, and later numbers are renumbered.
- **Enter** on an empty item, or **Backspace** right after an empty marker, ends the list.
- The toolbar list buttons now toggle: tapping again on lines that are already that list turns them back into plain text. Switching between bullets and numbers still works, and numbering skips blank lines.

**Changed**
- List editing logic lives in a new pure module, `features/product/richtext-edit.ts`; `RichTextEditor` only wires keys and buttons to it.
- Stored markup and the renderer are unchanged, so existing descriptions are unaffected.
- 7 new tests in `tests/richtext.test.ts`.

## Stage 11: Referrals, Teams and scopes (11 Dec 2026)

**Referrals**
- **Account > Referrals** (`/account/referrals`, new link on the account page): generate your link once (`qvx-` + 6 letters or digits, e.g. `qvx-a93c4d`), copy or share `/signup?ref=qvx-a93c4d`, see your all-time total and a last-7-days bar graph (plain CSS bars, no chart library).
- **Signup** reads `?ref=` and pre-fills an editable "Referral code (optional)" field; a malformed code is refused with a clear message. The code travels in the signup metadata. For **Google** sign-in it rides in a one-day cookie and `/auth/callback` claims it once the session exists (never blocks the sign-in).
- **Admin > Referrals** (scope `referrals.view`): the 20 newest codes, more as you scroll; tap one for a drawer with its numbers, the last 7 days and the people who signed up with it (20 at a time, more on scroll; "Email not confirmed" ones are marked).

**Teams and scopes**
- **Admin > Teams** (scope `team.view`): responsive list of everyone with admin access (cards on phones, two columns from `lg`). Tap a person to switch their access on or off and toggle every scope (grouped by page, drawer on large screens). Super admins also add teammates (by the email of an existing account) and remove the admin role.
- The admin layout asks the backend's **IAM endpoint** (`/iam/me`) what the admin may do, then hides menu items they lack, gates the page (a locked page shows a "no access" card with links to the pages they can open) and shows a clear screen when their access is switched off or the permissions cannot be loaded. The Paystack card in Settings needs `paystack.view`.
- `useCan('scope')`, `<Can scope="...">` and `useScopes()` are available to every admin screen.
- Toggling mirrors the server: turning an action on turns its View on; turning View off turns its actions off. Without super powers you can only toggle scopes you hold yourself.

**Changed**
- `DashboardShell` takes `scopes` and filters the admin menu; the Overview item is matched exactly even when it is hidden.
- `NavItem` gained an optional `scope`; every admin item names one.
- 7 new tests (`tests/stage11.test.ts`); 168 in total.

**Notes**
- The backend is the lock (every `/admin` request is checked against the scope table). Menu and page gating here is layout only. Individual buttons on older admin screens are not hidden per scope yet: a missing scope answers 403 with a clear message.
## Stage 10: Moderation and notifications (10 Dec 2026)

**Added**
- Live store banner: an admin's suspend, ban or restore shows within a moment (Supabase realtime), with the reason, end date and whether publishing is blocked. The page refreshes so the rest follows.
- Notification bell with a live unread count (shop header and seller/admin header) and the `/notifications` page: newest first, unread filter, mark all read, new ones appear live.
- Web push: "Get alerts on this device" on the notifications page (Firebase), service worker `public/firebase-messaging-sw.js`, token removed on sign-out.
- Admin: **Businesses** (search, filter, suspend with reason and length, ban, restore, approve, history), **Reports** (all report types in one queue, dismiss or take down), **Audit log** (filters by area, admin, dates and text); overview tiles for open reports and suspended stores.
- "Report this store" and "Report this product" buttons (lodges and roommate posts already had one).

**Changed**
- The roommate admin no longer has a Reports tab; it links to Reports.
- Removed the admin nav link to the old `/admin/verification` (it 404'd; `Verifications` is the real page).

**Setup**
- Run `pnpm add firebase` (already in `package.json` here) and fill the `NEXT_PUBLIC_FIREBASE_*` values. Without them the push switch is hidden.



## Stage 9: Locations, verification and roommates (9 Dec 2026)

**Added**
- Lodges tab is now two sides with a switch: **Agent Lodges** (`/lodges`) and **Roommate Finder** (`/lodges/roommates`).
- Roommate Finder: feed with same-gender matching ("I am looking as", remembered on the device), filters (place, poster gender, budget, move-in dates with the custom date picker), post page with a safety banner, sign-in-gated contact (Call and a ready-written WhatsApp message), report; post and edit form (`/lodges/roommates/new`, `/account/roommates/[id]`), My roommate posts with free renew and mark as filled.
- Verification: `/account/verify` and `/dashboard/verification` (document choice, ID photo, **live selfie camera**, address or office details, privacy notice and consent), status and rejection reason, one-tap delete of ID photos, Alumni / NYSC switch. Admin queue `/admin/verifications` with ID and selfie side by side.
- Locations: cascading State > School > Campus > Zone picker used on lodges, roommate posts and filters; admin `/admin/locations` (add, rename, switch off, city hubs).
- Lodge page: agreement checkbox that unlocks Call and WhatsApp, and a Report button.
- Colour-coded verified badges on product seller blocks, store pages, lodge cards and pages, bookings and orders.
- Admin: Roommates (approvals and reports), Verifications, Locations; two overview tiles; new settings toggles (ID verification for new stores, roommate approvals) and fields (photo retention, roommate expiry).
- The pending-store banner now says "Verify to start selling" with a link.
- 12 new tests, 159 in total. `next build` passes.

**Changed**
- `MediaUploader` takes `maxImages` and `allowVideo` (roommate posts use 5 photos, no video).
- Lodge form uses the zone picker; free-text place fields only show under "My area is not in the list".
- Lodge browse filter uses the zone picker instead of two text boxes.

## Stage 8: Lodges and escrow (7 Dec 2026)

**Added**
- Student: `/lodges` browse with filters and infinite scroll, `/lodges/[slug]` page with itemised price, safety banner and escrow explainer, booking sheet (account required, agreement checkbox), `/lodges/return`, `/account/lodges` and a booking screen (confirm, dispute, notes, withdraw, agent contact after payment).
- Agent: `/dashboard/lodges` (status tabs, search), create and edit with the itemised price, location, amenities, photos and a 15 s video, publish checklist, free renew, pause, mark rented, archive; `/dashboard/lodge-bookings`.
- Admin: `/admin/escrow` (Disputes, Held, Refunds to send, History) with a resolve sheet (pay the agent, split, refund) and refund retry; `/admin/lodge-approvals` queue and review sheet; two new overview tiles.
- Nav: Lodges and Lodge bookings (agent), Lodge approvals and Escrow (admin), My lodge bookings on the account page.
- Wallet day sheet marks lodge sales with a "Lodge" tag.
- 8 new tests (`lodge.test.ts`), 147 in total. `next build` passes.

**Changed**
- `MediaUploader` takes an optional `maxVideoSeconds` (lodges use 15, products keep 60).
- Settings copy for "Review lodges before they go live" no longer says it arrives in Stage 8.
- `/lodges` is no longer a Coming Soon page.

## Stage 7: Storefront, seller dashboard charts, inventory (6 Dec 2026)

- `/seller/@username`: server rendered header and first 20 products, URL-driven sort and search, infinite scroll in batches of 20 with an end-of-list marker, `content-visibility: auto` on cards. `/seller/name` redirects to `/seller/@name` in the proxy; banned or unknown stores are a 404.
- Product page: `SellerCard` (logo, name, Active marker, kind, products, member since, "No ratings yet").
- Charts: shared Recharts wrappers in `components/charts` (area, bars, donut, radial meter) themed from `--chart-*` tokens in light and dark, each with a screen-reader table.
- Dashboard: date range presets and pickers, KPI tiles with change vs the previous period, sales, orders, status, category and fee charts, top products, low-stock card. Replaces `SellerOverview`.
- Inventory (`/dashboard/inventory`): tabs with counts, search, per-product stock sheet with history, bulk edit sheet (changed numbers only, max 100), low-stock alerts.
- `useProductPages` takes an optional fetcher so storefronts reuse it.
- Tests: 139: username and range helpers, percent maths, inventory diff, proxy redirect.
- Not yet: ratings, alert email and push (Stage 10). Card lists use `content-visibility`, not a JS windowing library.

## Stage 6: Payouts and seller wallet (6 Dec 2026)

- Seller `/dashboard/wallet`: balance tiles, the sales calendar (one request per month, Monday first, five states shown with a colour, a letter and a word), a day sheet with the full breakdown, bank picker with Paystack name check, PIN pad, history, fee mode with a price calculator.
- Withdraw flow: pick a bank, type the account number, see the account name, enter the PIN. A retry reuses the same key, so a double tap cannot pay twice; if the day changed meanwhile the sheet reloads with the new amount.
- PIN: setup with 3 security questions, change, forgot (emailed link opens `/dashboard/wallet/reset-pin`). The PIN is never typed into an input field.
- Our own `DatePicker` (`components/ui`), no native date input anywhere, and shared `lib/calendar-math` (UTC string maths, so no device time zone can move a sale day).
- Admin `/admin/money` (tiles, approval queue with approve and reject-with-reason, ledger) and `/admin/payout-controls` (freezes, fee tiers and flat override, security questions, seller PIN unlock).
- `features/orders` now also exports `useAuthedApi`, `usePaged`, `errorText` for other features.
- Tests: 123 (was 116). Lint and typecheck clean.
- Saved bank accounts show a masked number, so the seller retypes it before each withdrawal (on purpose).
- Not browser-checked against the live backend yet.

## Stage 5: Checkout and orders (5 Dec 2026)

- Cart: `CartProvider` in the root layout (guest cart in the browser, mirrored to the account when signed in, merged on login), header cart button with a count badge, cart sheet (opens after Add to cart) and `/cart` grouped per seller. Prices always come from the server quote.
- Product page `/product/[id]`: gallery, option chips with sold-out flags, live price, quantity capped by stock, low-stock badge, floating Add to cart / Buy now.
- Checkout `/checkout` (guests welcome): contact and delivery, summary per seller, one Pay button for one Paystack payment, idempotent double tap, clear messages for sold out, changed cart and the NGN 100 minimum. `/checkout/return` verifies, clears the cart only once paid, and explains an automatic refund if an item sold out meanwhile.
- Orders: `/orders`, `/orders/[id]`, guest `/track/[checkoutId]?token=`; confirm receipt, ask for a refund (items, units, reason, photos when signed in), escalate to Quvex.
- Seller `/dashboard/orders`: tabs with counts, search, next-step button with tracking note, refund approve (with restock) or decline.
- Admin `/admin/refunds` queue plus direct refund by order number, a Refunds tile on the overview and a nav item. Settings gain Refund window and Seller response time.
- Account page links to My orders. Tests: 116 (was 102). Production build passes.
- Not browser-checked against live Paystack yet: do one test-mode multi-seller payment end to end, then a refund.
- Guests cannot attach refund photos (they have no storage folder); the sheet says so.

## Stage 4: Admin settings and Paystack (4 Dec 2026)

- Admin `/admin` overview (pending approvals, Paystack state, upload fee, platform fee tiles), `/admin/settings` and `/admin/approvals`, plus an Approvals nav item.
- Settings: approval toggles, upload fee toggle and amount, and a "Money and timing" card for the other rules. Toggles save the moment they are flipped and show the server's answer (for example "needs Paystack keys").
- Paystack card: masked key hints, mode badge, Test connection, and a keys sheet that tests before saving. Keys are never shown again after saving.
- Approvals: oldest first with search and infinite scroll, a review sheet (photos, price, description, options, store) with Approve and Reject (reason required).
- Seller flow follows the rules without a reload: `usePublicSettings` refetches on mount and tab focus. Button reads "Submit for review" when approvals are on; a 402 opens the upload fee sheet; Paystack returns to the edit page, the payment is verified and publishing continues. New "In review" and "Rejected" tabs, a submitted notice, and an in-review banner on the product.
- `ApiError` now carries `details`. Tests: 102 (was 96).
- Not browser-checked against a live Paystack account yet: do one test-mode payment end to end.

## Stage 3: Seller products (3 Dec 2026)

- Restyled Stages 0 to 2 to the inspo set: mint canvas with white rounded cards, soft shadows, pill chips and buttons, a new `soft` button variant and `--soft` token.
  Seller and admin shell now has a store card, "General" and "Help & settings" sections, a greeting header with the user pill, and a status card. Product and category cards follow the Trendora look.
  Home has the pill search and category pills. Login and signup got the underlined headline accent and an optional Google button (`NEXT_PUBLIC_ENABLE_GOOGLE_AUTH=true`, hidden by default).
  The full-image auth screens from the PRD were kept on purpose instead of the split card in the inspo.
- Seller `/dashboard` overview (greeting hero, count tiles from the product list; sales charts wait for Stage 7).
- `/dashboard/products`: table from 768px up, cards below. Status tabs with counts, search, low stock filter, cursor infinite scroll, row action sheet
  (edit, publish or resume, pause, mark sold out, duplicate, archive or restore, delete draft) with confirmation sheets.
- `/dashboard/products/new` and `/[id]/edit` in the SalesSync layout: General information (rich text description, condition, tags, SKU, delivery note),
  Variations (groups, required switch, options with added price, quantity or SKU suffix, Size presets, live price range), Pricing and stock (price, compare-at, track quantity, low stock alert),
  photo card (compressed to WebP in the browser, uploaded to `product-media/<user id>/`, cover, reorder, remove, 8 photos and one video up to 25 MB and 60 s), category and sub category, publish checklist.
  Save draft and Publish in the header, glass action bar on phones, unsaved changes warning. Publish is disabled with the reason while the store is pending or publishing is blocked.
- Buyer preview sheet: gallery, option chips, quantity stepper and live price using the same pricing rule as the server.
- `features/product`: types, api, `pricing.ts` and `readiness.ts` (mirror the backend), `form.ts` (form to API body), safe Markdown subset (`richtext.ts`, rendered as React elements, never HTML).
- `lib/format`: `nairaToKobo`, `isMoney`, `koboToNairaText` (no floating point).
- Tests: 96 (was 57): pricing parity (5,000 + XL 1,000 = 6,000), naira parsing, readiness and form mapping, rich text.
- Not run in a browser against a real Supabase project yet: uploads and the full publish flow need the migrations 009 to 013 and an approved store (`pnpm business-status`).
- Not in this stage: public product page (Stage 5 and 7), stock history screen (Stage 7), fee preview (Stage 4 and 6).

## Stage 2: Catalogue (2 Dec 2026)

- Public: `/categories` (all categories with live stored counts), `/categories/[slug]` (first 20 products rendered on the server, then infinite scroll with a cursor),
  `/search` (site wide). Home page now has a "Shop by category" section from the same one-query categories call.
- Filters live in a bottom sheet (also on large screens): price range in naira (sent as kobo), condition, in stock only, sort. Sub category chips, a search box,
  removable active-filter pills and a sort select sit above the grid. All filter state is in the URL, so results are shareable and survive refresh.
  The category's product count shows when no filter is active.
- Product cards (image, sold out and condition badges, price with compare-at, seller link with DiceBear fallback avatar), skeleton grid, empty and error states.
  An unreachable API shows a friendly state instead of crashing a page; the first page is retried from the browser.
- Admin `/admin/catalogue`: add, edit, hide and delete categories; icon picker; optional image upload (compressed in the browser, admin-only bucket);
  sub category sheet (add, rename, hide, delete, reorder); drag to reorder or use the arrows (keyboard and touch); delete refused with the reason when products use it;
  **Recount** repair button; product counts update live through Supabase Realtime (admin screen only, so shoppers do not hold a socket open).
- UI kit: `Switch`. Shared: `useInView` (infinite scroll), `plural()` in `lib/format`. `features/auth` now also exports `useSession` and `useSupabase`.
- New feature folder `features/catalog` (types, constants, filters, schemas, api, hooks, components, `server.ts` loaders). Public pages use short data caching (30s categories, 15s first product page).
- Removed the `loading.tsx` idea on the category page on purpose: streaming a skeleton sends status 200 before `notFound()` runs, which would make unknown categories soft 404s.
- Tests: 57 (was 45): URL filter parsing and building (including naira to kobo), reorder helper, category form schema.
- Not run in a browser yet: the admin screen and Realtime need a real Supabase project. Product links point at `/product/:id`, which arrives with the product pages (Stage 3 and 7).

## Onboarding layout and typings fix (10 Dec 2026)

- `/dashboard/onboarding` no longer sits in a narrow centred column on large screens: the page uses the full width of the shell, with store name + username and phone + WhatsApp paired side by side from `md` up. Mobile is unchanged (single column).
- `useRouter` TS2305 in `OnboardingForm.tsx`: no code change needed. `next/navigation` exports it and `tsc --noEmit` passes on a clean install (Next 16.4.6); the error is a stale editor TypeScript server. Run **TypeScript: Restart TS Server** (or reload the window / reinstall deps).

## Account page layout (10 Dec 2026)

- `/account` now uses the full width on large screens: details form on the left, shortcut tiles (orders, lodge bookings, verification, roommate posts, admin or store link, sign out) in a two-column grid on the right. Mobile stays a single column.
- New `features/auth/components/AccountLink.tsx` replaces five copies of the same link markup.

## Admin shell polish (10 Dec 2026)

- Scrollbars are thin and use the brand emerald (translucent) across the app, set once in `globals.css` (`scrollbar-width` and `scrollbar-color`, so it follows the theme).
- Collapsed sidebar no longer shows a horizontal scrollbar: the nav clips sideways overflow and hides its own scrollbar while collapsed (it still scrolls with wheel and touch).
- The admin card now shows the Quvex **Q** mark instead of a shield icon. `Logo` gained an `imgClassName` prop for sizing.

## Seller dashboard: "Where the money goes" ring (10 Dec 2026)

- The caption inside the ring ("Share of gross sales taken as fees") was wider than the ring and spilled over its edge. It is now short ("of sales taken as fees"), smaller, balanced across lines and limited to the ring's inner width (`RadialMeter`).

## Sidebar scrolling bug (10 Dec 2026)

- Fixed: at the bottom of a page the admin/seller sidebar slid up and left blank space under it. Cause: something extended the page below the shell, so the sticky sidebar ran out of room (reproduced in a headless browser: the sidebar was lifted by exactly the extra height). The shell root now uses `overflow-clip`, which stops anything poking out from making the page taller and, unlike `overflow-hidden`, keeps sticky working.
- The sidebar nav uses `overscroll-contain`: scrolling the menu no longer drags the page once the menu reaches its end (most noticeable when collapsed, where the scrollbar is hidden).

## Report as a right-hand drawer on large screens (10 Dec 2026)

- **Every `Sheet` in the app** (report, cart, filters, order and refund details, lodge booking, wallet day sheet, PIN pads, admin sheets, date picker and the rest) is now a full-height drawer from the right from `lg` (1024px) up: left corners rounded, no drag handle, no drag-down. Phones and tablets keep the bottom sheet. Focus trap, Escape, backdrop click and scroll lock are unchanged.
- Drawer width follows the sheet's `size` (sm 28rem, md 32rem, lg 42rem, xl 48rem), so a wide sheet is not a wall-to-wall panel.
- `drawerOnLarge={false}` on a `Sheet` keeps the old centred bottom sheet on large screens, if one ever suits better.

## Full-width store cover (10 Dec 2026)

- `/seller/@username`: the cover now runs edge to edge on every screen size (it breaks out of the page container), with no rounded card or border behind the profile. Name, badges, bio and stats sit directly on the page background, aligned with the product grid below.
- Cover height is capped (20rem) on very wide screens so it never takes over the page; the image is cropped from the centre.
- `body { overflow-x: clip }` so the full-width section cannot cause a horizontal scrollbar next to the page scrollbar.

## Store cover, logo fix, View my store (10 Dec 2026)

- **Logo hidden by the cover:** the cover box was positioned and painted over the avatar that overlaps it. The avatar row now sits above it (`relative z-10`).
- **Store cover:** pages show the seller's cover, or the new default (`public/brand/default-cover.webp`, 1600x400) when none is set. The cover uses a fixed 3:1 (phone) and 4:1 (larger) shape instead of fixed heights.
- **Settings (`/dashboard/settings`, was a dead link):** new *Store appearance* card to add, change or reset the cover and the logo. Covers are centre-cropped in the browser to 1600x400 WebP (recommended size shown), logos compressed to 512 px. Saves on upload. New `cropImage` in `lib/image`, `authApi.updateStore`, `features/seller/components/StoreAppearance`.
- **View my store:** sidebar and phone menu item that opens `/seller/@username` in a new tab (sellers only).
- **Console error "script tag while rendering React component":** harmless in practice (the theme script still ran on the server HTML and stopped the light/dark flash), but it was noise. `ThemeScript` now uses `next/script` with `beforeInteractive`, which React does not warn about.
- Session loader and `BusinessBanner` also read `banner_url`.
- Needs the backend change below (`PATCH /auth/seller/store`). No SQL migration: `banner_url` and the `business-media` bucket already exist.

## Stage 1: Auth and roles (2 Dec 2026)

- Full-image auth screens (login, signup, forgot, reset, verify email): headline directly on the image, no card, translucent inputs, emerald button.
- Session proxy (`src/proxy.ts`) guards `/account`, `/orders`, `/dashboard`, `/admin` by role. Buyers are sent to onboarding, banned sellers out, non-admins get a 404 for `/admin`.
- Seller dashboard moved to `/dashboard/*` so `/seller/@username` stays free for the public profile (Stage 7).
- Seller onboarding with live username check and compressed logo upload. Account page with name and phone editing.
- DiceBear avatars (`lorelei` for buyers by email, `thumbs` for sellers by username). Transparent logo files replace the white-background blend trick.
- Pending and suspended business banners on seller pages. Public pages stay static (header reads the session on the client).
- Vitest added: 45 tests (proxy routing per role, open-redirect guard, schemas).

## Stage 0: Foundation (1 Dec 2026)

- Next.js 16 + React 19 + Tailwind 4. Route groups `(public) (auth) (user) (seller) (admin)` with placeholder pages.
- `APP_ENV` switch (`scripts/with-env.mjs`): `dev|build|start` for `local` and `prod`.
- Design tokens: emerald, navy, soft gray, status colours, 16-24px radii, glass utility, dark mode, reduced motion.
- Reusable `Sheet` (bottom-sliding on all sizes, focus trap, Escape, drag to dismiss, scroll lock, non-dismissible mode).
- UI kit: Button, Chip, Badge, Card, Skeleton. Layout: TopBar, glass BottomNav, collapsible DashboardShell, Logo, ThemeToggle.
- `lib`: typed API client, Supabase browser and server clients, kobo and Africa/Lagos formatters.
- Web manifest and app icons from the supplied logo. `/design` showcase (local only).
- ESLint, typecheck, CI workflow. TypeScript is held at 6.0.x until typescript-eslint supports 7.x.

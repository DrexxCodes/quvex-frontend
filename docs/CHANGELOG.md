# Changelog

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

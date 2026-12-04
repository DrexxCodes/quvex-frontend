# Changelog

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

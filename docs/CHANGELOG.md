# Changelog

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

# Frontend architecture

## Folders

- `src/app/` holds routes only. Pages stay thin: fetch, then render a feature component.
  Route groups: `(public)`, `(auth)`, `(user)`, `(seller)`, `(admin)`. The session guard (proxy) arrives in Stage 1.
- `src/features/<name>/` owns everything for one feature: `components/`, `hooks/`, `types.ts`, `constants.ts`,
  `api.ts` (data layer). Other features import it through its `index.ts` only.
- `src/components/` is shared and feature-agnostic: `ui` (Button, Chip, Badge, Card, Skeleton), `sheet`, `layout`,
  `charts` (themed Recharts wrappers, Stage 5+), `avatars` (DiceBear, Stage 1).
- `src/lib/` holds `api` (typed fetch to the backend), `supabase` (browser and server clients), `format`, `env`, `cn`.

## Data rules

- All writes, payments and uploads of record go through the backend (`lib/api.ts`). The Supabase client is for
  sessions, realtime and signed uploads only.
- Money is integer kobo. Format with `formatNaira(kobo)` at the edge. Dates use Africa/Lagos (`formatDate`, `lagosDay`).

## Design system

- Colours, radii, shadows and the glass surface are tokens in `src/app/globals.css`. Components use semantic
  classes (`bg-background`, `text-muted-foreground`, `bg-primary`, `rounded-card`), never raw hex.
- Dark mode: `data-theme="dark"` on `<html>`, set before paint by `ThemeScript`, toggled by `ThemeToggle`.
- The primary fill is emerald-700 (`#047857`) so white text passes WCAG AA (5.5:1). Brand emerald `#059669`
  (`bg-brand`, `text-brand`) is for accents, icons and large display text.
- Status is never colour alone: pair `Badge` with a label or icon.
- Touch targets are at least 44px (`tap` utility). Breakpoints are Tailwind defaults: 640, 768, 1024, 1280.
- Never use the browser date input. The custom `DatePicker` ships with the sales calendar (Stage 6).

## Sheet

`<Sheet open onOpenChange title ...>` is the single bottom sheet for cart, filters, variation picker, order details,
the withdrawal day sheet and confirmations. Slides up from the bottom on every screen size, centered with a max
width on large screens (`size`: sm, md, lg, xl). Provides focus trap and restore, Escape, backdrop click, drag
to dismiss, body scroll lock and reduced-motion support. `dismissible={false}` blocks every dismissal path while a
payment or payout is in flight. Pass primary actions via `footer`.

## Environments

`APP_ENV` picks `.env.local` or `.env.prod`. Only `NEXT_PUBLIC_*` values reach the browser. `/design` is hidden when
`APP_ENV=prod`.

## Auth and routing

- Sign-in, sign-up and password reset call Supabase Auth from the browser. Roles and the business profile come from the backend (`/auth/me`).
- `src/proxy.ts` is UX-level protection only. The backend and RLS enforce the same rules.
- Server Components read the session with `getSessionContext()` (`features/auth/server.ts`). Client components use `useSession()` / `useMe()`.
- Redirect targets pass through `safeNext()` so `?next=` cannot leave the site.
- URLs: seller dashboard `/dashboard/*`, admin `/admin/*`, public store `/seller/@username`.

## Catalogue

- Browse pages render the first page of products on the server and fetch the rest from the browser with a cursor. The grid remounts when the query changes (React `key`), so scroll state never leaks between searches.
- Do not add `loading.tsx` to a route that calls `notFound()` and must return a real 404 status.
- Realtime subscriptions are for admin screens only. Public pages rely on short caches.

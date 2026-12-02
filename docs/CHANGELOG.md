# Changelog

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

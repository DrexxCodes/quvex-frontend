# Changelog

## Stage 0: Foundation (1 Dec 2026)

- Next.js 16 + React 19 + Tailwind 4. Route groups `(public) (auth) (user) (seller) (admin)` with placeholder pages.
- `APP_ENV` switch (`scripts/with-env.mjs`): `dev|build|start` for `local` and `prod`.
- Design tokens: emerald, navy, soft gray, status colours, 16-24px radii, glass utility, dark mode, reduced motion.
- Reusable `Sheet` (bottom-sliding on all sizes, focus trap, Escape, drag to dismiss, scroll lock, non-dismissible mode).
- UI kit: Button, Chip, Badge, Card, Skeleton. Layout: TopBar, glass BottomNav, collapsible DashboardShell, Logo, ThemeToggle.
- `lib`: typed API client, Supabase browser and server clients, kobo and Africa/Lagos formatters.
- Web manifest and app icons from the supplied logo. `/design` showcase (local only).
- ESLint, typecheck, CI workflow. TypeScript is held at 6.0.x until typescript-eslint supports 7.x.

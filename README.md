# quvex-frontend

Next.js (App Router) + Tailwind 4 + Supabase for Quvex. Mobile first, PWA ready.

## Quick start

```bash
pnpm install
cp .env.example .env.local     # Supabase URL + anon key, API url
pnpm dev:local                 # http://localhost:3000
```

Open `/design` (local only) for tokens, components and the Sheet.

## Scripts

| Script | What it does |
|---|---|
| `dev:local` / `dev:prod` | dev server loading `.env.local` / `.env.prod` |
| `build:local` / `build:prod` | production build for that environment |
| `start:local` / `start:prod` | serve the build |
| `typecheck`, `lint` | CI checks |

`scripts/with-env.mjs` selects the file from `APP_ENV`. Real process env vars win over file values.

> Next.js also reads `.env.local` on its own. For `*:prod` the wrapper loads `.env.prod` first so its values win,
> but anything missing from `.env.prod` would fall back to `.env.local`. Keep `.env.prod` complete.

## Layout

```
src/app/(public) (auth) (user) (seller) (admin)   route groups
src/components/ui layout sheet charts avatars     shared components
src/features/<name>/                              one folder per feature
src/hooks  src/lib (api, supabase, format, env)   shared code
src/constants  src/types  src/data
docs/                                             ARCHITECTURE.md, CHANGELOG.md
```

See `docs/ARCHITECTURE.md` for the conventions.

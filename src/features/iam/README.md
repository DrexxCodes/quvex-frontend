# iam (Teams and scopes)

Stage 11. What an admin may do is a set of **scopes** (one `view` per admin page, one per action). The backend decides (`/admin/*` is checked against `route-scopes.ts` on every request); this feature only shapes the screen.

- `server.ts` `getIam()`: the admin layout calls the backend's `/iam/me` and gets the scopes plus the catalogue.
- The layout filters the menu by `NavItem.scope`, wraps the page in `ScopeProvider` + `ScopeGate` (a locked page shows "no access" with links to the pages the admin can open).
- `useCan('settings.manage')` / `<Can scope=...>` hide controls the admin cannot use.
- `components/TeamAdmin`: the Teams page (cards on phones, two columns from `lg`), `MemberSheet` (scopes, on/off, remove) and `AddMemberSheet` (super admin only).
- `lib/scopes.ts`: toggling rules (an action brings its View, View off takes its actions off) and path-to-scope lookup. Mirrors the backend; the backend wins.

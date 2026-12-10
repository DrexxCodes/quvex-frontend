# seller

Public seller pages and the seller dashboard numbers (Stage 7).

- `SellerCard`: block on the product page. `StoreHeader` and `StoreProducts`: the `/seller/@username` page (20 per page, infinite scroll, URL sort and search).
- `SellerDashboard`: range, KPI deltas and charts from `GET /seller/analytics/overview`; children render below (the dashboard page passes the product count tiles).
- `server.ts`: loaders for the storefront page (never throw; a down API gives a friendly page, a missing store a 404).
- `lib/username.ts`: parse `@name`, `%40name`, `name`; canonical path; the proxy redirect rule. `lib/range.ts` and `lib/stats.ts`: Lagos day maths and percent change.
- Charts come from `@/components/charts`. Other features import this one only through `index.ts`.

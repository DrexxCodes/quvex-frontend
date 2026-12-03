# catalog

Category browsing, filtered product search, and the admin catalogue screen.

```
api.ts            catalogApi (public) and adminCatalogApi (admin, needs a token)
types.ts          Category, SubCategory, ProductCardData, BrowseFilters ...
constants.ts      icon map, sort and condition options, PAGE_SIZE
filters.ts        URL <-> filters <-> API query (naira in the UI, kobo on the wire)
schemas.ts        category form validation, slug suggestion
reorder.ts        moveItem for drag and arrow ordering
server.ts         server-only loaders that never throw (pages degrade, they do not crash)
hooks/            use-product-pages (cursor paging), use-admin-catalogue, use-live-categories (Realtime)
components/       CategoryCard/Grid, ProductCard/Grid, ProductBrowser, FilterSheet, ActiveFilters, StateCard
components/admin/ CatalogueManager and its sheets (form, sub categories, delete), IconPicker, image upload
```

- Pages stay thin: `/categories`, `/categories/[slug]`, `/search`, `/admin/catalogue`.
- Import from `@/features/catalog` (client safe). Server components may also import `@/features/catalog/server`.
- Filters are URL state: `q`, `sub`, `min`, `max` (naira), `cond` (comma list), `stock=1`, `sort`. Defaults are omitted.
- Counts come from the stored `productCount` on the category. Never count products in the browser.

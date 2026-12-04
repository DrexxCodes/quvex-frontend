# admin

Stage 4. Admin screens: `AdminOverview`, `SettingsScreen` (with `PaystackCard` and `PaystackKeysSheet`), `ApprovalsQueue` and `ReviewSheet`.

- `api.ts` is the data layer (`adminApi`). Hooks (`use-settings`, `use-paystack`, `use-approvals`) own loading, paging and refetching; they use `useAdminApi` for a live access token.
- `settings-fields.ts` holds the numeric setting limits and the naira, percent and days parsing. It mirrors the backend registry, and the server checks again.
- Settings are saved as partial patches; the server's merged copy replaces local state.
- Import across features only through `index.ts`.

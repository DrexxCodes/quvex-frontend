# inventory

The seller stock screen (`/dashboard/inventory`, Stage 7).

- `InventoryScreen`: tabs (all, low, out, not tracked) with counts, search, infinite list. Tap a row for `StockSheet` (edit each counted number, note, history). `BulkSheet` edits many at once.
- `lib/lines.ts`: turns items into editable lines and drafts into the request. Only changed, valid numbers are sent (max 100); the API saves all or nothing.
- `AlertsCard`: open low-stock alerts, also shown on the dashboard. An alert opens once when stock reaches the limit and clears on restock.

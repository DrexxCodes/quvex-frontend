# orders

Everything after the payment, for three people.

- Buyer: `/orders` (list), `/orders/[id]`, and `/track/[checkoutId]?token=` for guests (also works from the link saved in this browser). Actions: I received it, ask for a refund (pick items and units, reason, up to 3 photos for signed-in buyers), take a declined or unanswered refund to Quvex.
- Seller: `/dashboard/orders`: status tabs with counts, search, a detail sheet with the next step (process, ship with a tracking note, deliver) and refund decisions (approve with a restock switch, or decline with a reason).
- Admin: `/admin/refunds`: needs a decision, in progress, history, plus a direct refund by order number.
- `OrderView` is the one read-only view of an order, used by all three. `can` on every order and refund comes from the server, so screens never guess what is allowed.
- `usePaged` is the keyset list hook (restarts when the tab or search changes, ignores late answers).

# lodge (Stage 8)

Agent Lodges and escrow, for the student, the agent and the admin. The server decides everything; these screens only ask and show.

**Student**
- `/lodges` browse (`LodgeBrowser`): search, room-type chips, filter sheet (campus, zone, price, sort), infinite scroll 20 at a time.
- `/lodges/[slug]` (`LodgePage`): gallery, itemised price, safety banner, escrow explainer, agent card. Availability (available / reserved / rented / expired) comes from the server.
- `BookingSheet`: needs an account (guests see a sign-in prompt), name + phone + agreement checkbox, one idempotency key per open sheet, then Paystack.
- `/lodges/return` (`LodgeReturn`): asks the server where the payment stands and retries while it is pending.
- `/account/lodges` and `/account/lodges/[id]`: my bookings; confirm I got value, open a dispute, add notes, withdraw.

**Agent** (`/dashboard/lodges`, `/dashboard/lodges/new`, `/dashboard/lodges/[id]`, `/dashboard/lodge-bookings`)
- `SellerLodges` list with status tabs; `LodgeEditor` + `LodgeForm` (itemised price, location text, amenities, photos and a 15 s video via the shared `MediaUploader`); publish checklist mirrors the server (`readiness.ts`); status actions: publish, pause, mark rented, list again, renew (free), archive, restore, delete draft.
- `BookingsList mode="seller"`; the same `BookingScreen` shows the buyer's contact, the platform fee and the agent's net.

**Admin** (`/admin/escrow`, `/admin/escrow/[id]`, `/admin/lodge-approvals`)
- Escrow centre queues: Disputes, Held, Refunds to send, History (search by LG- number or email). `ResolveSheet`: pay the agent, split, or refund; a reason is required.
- `LodgeApprovals` queue with a review sheet (approve, or reject with a reason).

`BookingScreen` is one screen for all three sides. What each side may do comes from `booking.can`, never from the client.
Evidence photos go to the `refund-evidence` bucket, lodge media to `product-media`, both into the person's own folder.

**Stage 9 additions:** `LodgesSwitch` (Agent Lodges / Roommate Finder), `ContactBox` (the agreement checkbox unlocks Call and WhatsApp, signed in, logged), the zone picker in `LodgeForm` and the browse filter, report button, verified badges.

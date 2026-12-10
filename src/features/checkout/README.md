# checkout

`/checkout` collects contact and delivery, shows the cart grouped per seller, and makes ONE payment on Paystack for every seller. Guests are welcome.

- The browser sends lines (no prices) plus an idempotency key. `idempotency.ts` keeps one key per distinct attempt: a double tap sends the same key (the server returns the same payment page), editing the cart or details makes a new key.
- The server's answer decides everything: 409 `OUT_OF_STOCK` / `CART_CHANGED` re-quote the cart, 422 `BELOW_MINIMUM` (NGN 100) is shown before paying.
- `/checkout/return` (Paystack's callback) calls `POST /checkout/verify` until the payment settles, clears the cart only when it is paid, and links to tracking. A payment that cannot be kept (sold out in the meantime) is refunded automatically and the screen says so.
- Guests keep each purchase's signed order link token in `localStorage` (`quvex.orderLinks.v1`, last 20). It only opens that one purchase.

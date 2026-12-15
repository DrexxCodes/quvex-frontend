# checkout

`/checkout` collects contact and delivery, shows the cart grouped per seller, and makes ONE payment on Paystack for every seller. **Checkout needs an account.** Guests can browse and fill a basket, but cannot pay.

- The browser sends lines (no prices) plus an idempotency key. `idempotency.ts` keeps one key per distinct attempt: a double tap sends the same key (the server returns the same payment page), editing the cart or details makes a new key.
- The server's answer decides everything: 409 `OUT_OF_STOCK` / `CART_CHANGED` re-quote the cart, 422 `BELOW_MINIMUM` (NGN 100) is shown before paying.
- `/checkout/return` (Paystack's callback) calls `POST /checkout/verify` until the payment settles, clears the cart only when it is paid, and links to tracking. A payment that cannot be kept (sold out in the meantime) is refunded automatically and the screen says so.
- Guests keep each purchase's signed order link token in `localStorage` (`quvex.orderLinks.v1`, last 20). It only opens that one purchase.

## Account required

- `src/proxy.ts` treats `/checkout` (exact path, via `AUTH_ONLY_PATHS`) as protected: a guest is redirected to `/login?next=<the checkout address>` (`?now=1` kept for Buy now). `/checkout/return` stays open.
- The thing being bought is kept in the browser before the redirect: the basket is already in `localStorage` (`quvex.cart.v1`) and is merged into the account on login; a Buy now product is saved in `sessionStorage` and also in `localStorage` for a day (`quvex.buyNow.kept.v1`), so it survives the confirmation email opening in a new tab. It is cleared once the payment page is opened.
- The login and signup pages pass `next` to each other (`withNext`), `verify-email` and the resend button keep it, and the email confirmation link (`/auth/callback?next=`) lands back on checkout.
- `CheckoutScreen` also sends the person to login if the session ends while the page is open. The backend answers 401 to `POST /checkout` without a token.
- Opening the confirmation email on a different browser or device cannot bring the basket back, since a guest basket only exists in the browser it was made in.

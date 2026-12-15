# cart

Guest cart lives in the browser (guests can fill it but need an account to check out) (`localStorage`, key `quvex.cart.v1`). Signed in, the same lines are mirrored to the account shortly after each change, and the first time a session appears the guest lines are merged into the saved cart (`POST /cart/merge`).

- `CartProvider` (mounted once in the root layout) owns the lines; `useCart()` gives `add`, `setQuantity`, `remove`, `clear`, `replaceAll` and the sheet controls.
- The browser stores `{ productId, quantity, valueIds }` only. Every price comes from `POST /cart/quote` (`useQuote`), so a tampered cart cannot change what is charged.
- `CartButton` (header), `CartSheet` (opens after Add to cart), `CartScreen` (`/cart`), `CartLines` (grouped per seller, reused by checkout).
- `lines.ts` is pure and tested: it matches the server's line key and caps (99 per line, 50 lines).

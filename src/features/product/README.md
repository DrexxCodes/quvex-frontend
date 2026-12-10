# product

Seller side of products (Stage 3) and the public product page (Stage 5).

- `public/`: `/product/[id]` (`ProductPage`, `selection.ts`, `server.ts`). Option chips with sold-out flags, live unit price (base + adjustments, the server recomputes it), quantity capped by the product and chosen options, a floating Add to cart / Buy now bar. Buy now adds to the cart and goes straight to checkout.

- `api.ts`: calls to `/seller/products*` (token passed per call, see `hooks/use-seller-api.ts`).
- `form.ts`: the form model (everything is text until saving) and `toPayload` / `toForm` / `formErrors`.
- `pricing.ts`, `readiness.ts`: mirrors of the backend rules (`lib/pricing.ts`, `modules/products/readiness.ts`) for instant feedback. The server has the final say.
- `richtext.ts`: descriptions are a safe subset (paragraphs, lists, bold, italic) parsed to data and rendered by `components/RichText.tsx`. Never use `dangerouslySetInnerHTML`.
- `components/`: `ProductForm`, `ProductList`, `MediaUploader`, `VariationsEditor`, `PublishChecklist`, `BuyerPreviewSheet`, `EditProduct`.
- Money is integer kobo in the API and naira text in the form; convert only with `lib/format`.

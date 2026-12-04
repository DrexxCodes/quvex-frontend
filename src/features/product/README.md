# product

Seller side of products (Stage 3). Public product pages arrive in Stages 5 and 7.

- `api.ts`: calls to `/seller/products*` (token passed per call, see `hooks/use-seller-api.ts`).
- `form.ts`: the form model (everything is text until saving) and `toPayload` / `toForm` / `formErrors`.
- `pricing.ts`, `readiness.ts`: mirrors of the backend rules (`lib/pricing.ts`, `modules/products/readiness.ts`) for instant feedback. The server has the final say.
- `richtext.ts`: descriptions are a safe subset (paragraphs, lists, bold, italic) parsed to data and rendered by `components/RichText.tsx`. Never use `dangerouslySetInnerHTML`.
- `components/`: `ProductForm`, `ProductList`, `MediaUploader`, `VariationsEditor`, `PublishChecklist`, `BuyerPreviewSheet`, `SellerOverview`, `EditProduct`.
- Money is integer kobo in the API and naira text in the form; convert only with `lib/format`.

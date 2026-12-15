/** What the browser stores and sends. Prices are never part of it: the server prices every line. */
export interface CartLine {
  productId: string;
  quantity: number;
  valueIds: string[];
}

export const MAX_LINE_QUANTITY = 99;
export const MAX_CART_LINES = 50;

export type IssueCode = 'unavailable' | 'sold_out' | 'insufficient_stock' | 'missing_option' | 'invalid_option' | 'own_product';

export interface LineIssue {
  code: IssueCode;
  message: string;
  available?: number;
}

export interface QuoteSeller {
  businessId: string;
  username: string;
  storeName: string;
  logoUrl: string | null;
}

export interface QuoteLine {
  key: string;
  productId: string;
  title: string;
  coverUrl: string | null;
  sku: string | null;
  quantity: number;
  basePriceKobo: number;
  unitPriceKobo: number;
  lineTotalKobo: number;
  selections: Array<{ groupId: string; group: string; valueId: string; label: string; adjustmentKobo: number }>;
  seller: QuoteSeller;
  maxQuantity: number | null;
  issues: LineIssue[];
}

export interface QuoteGroup {
  seller: QuoteSeller;
  feeMode: 'absorb' | 'pass';
  /** Where the buyer collects. Null = this store does not offer pickup. */
  pickupAddress: string | null;
  lines: QuoteLine[];
  subtotalKobo: number;
  serviceFeeKobo: number;
  totalKobo: number;
}

export interface Quote {
  groups: QuoteGroup[];
  itemCount: number;
  subtotalKobo: number;
  serviceFeeKobo: number;
  /** Goods plus service fee. Delivery is added at checkout, only when the buyer picks it. */
  totalKobo: number;
  /** The flat fee one seller order costs when delivered (set by an admin). */
  shippingFeeKobo: number;
  payable: boolean;
}

export interface CheckoutForm {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  landmark: string;
  note: string;
}

export type Fulfilment = 'delivery' | 'pickup';

export interface CheckoutStart {
  checkoutId: string;
  reference: string;
  authorizationUrl: string;
  totalKobo: number;
  accessToken: string;
  orders: Array<{ id: string; orderNumber: string }>;
}

export interface VerifyResult {
  status: 'paid' | 'pending' | 'failed';
  checkoutId: string | null;
  reference: string;
  reason?: 'out_of_stock';
}

export const EMPTY_FORM: CheckoutForm = { name: '', email: '', phone: '', address: '', city: '', state: '', landmark: '', note: '' };

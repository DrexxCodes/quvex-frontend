import { z } from 'zod';
import type { CartLine } from '@/features/cart';
import type { CheckoutForm } from './types';

const text = (min: number, max: number, label: string) => z.string().trim().min(min, `${label} is required`).max(max, `${label} is too long`);

/** Same rules as the server. The server still has the final say. */
export const checkoutFormSchema = z.object({
  name: text(2, 80, 'Your name'),
  email: z.email('Enter a valid email').max(254),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s()-]/g, ''))
    .pipe(z.string().regex(/^\+?\d{7,15}$/, 'Enter a valid phone number')),
  address: text(5, 200, 'Address'),
  city: text(2, 80, 'City'),
  state: text(2, 60, 'State'),
  landmark: z.string().trim().max(120),
  note: z.string().trim().max(300),
});

export type FormErrors = Partial<Record<keyof CheckoutForm, string>>;

export function validateForm(form: CheckoutForm): { ok: true; value: z.output<typeof checkoutFormSchema> } | { ok: false; errors: FormErrors } {
  const r = checkoutFormSchema.safeParse(form);
  if (r.success) return { ok: true, value: r.data };
  const errors: FormErrors = {};
  for (const i of r.error.issues) {
    const k = i.path[0] as keyof CheckoutForm | undefined;
    if (k && !errors[k]) errors[k] = i.message;
  }
  return { ok: false, errors };
}

/** The request body. Lines carry no prices. Empty optional fields are left out. */
export function toBody(idempotencyKey: string, items: CartLine[], v: z.output<typeof checkoutFormSchema>) {
  return {
    idempotencyKey,
    items,
    contact: { name: v.name, email: v.email.toLowerCase(), phone: v.phone },
    delivery: { address: v.address, city: v.city, state: v.state, ...(v.landmark ? { landmark: v.landmark } : {}), ...(v.note ? { note: v.note } : {}) },
  };
}

import { z } from 'zod';
import type { CartLine } from '@/features/cart';
import type { CheckoutForm, Fulfilment } from './types';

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

/** Picking up needs no address: only who is collecting. */
const pickupFormSchema = checkoutFormSchema.pick({ name: true, email: true, phone: true });

type FormValue = z.output<typeof checkoutFormSchema>;

export function validateForm(form: CheckoutForm, fulfilment: Fulfilment = 'delivery'): { ok: true; value: FormValue } | { ok: false; errors: FormErrors } {
  if (fulfilment === 'pickup') {
    const r = pickupFormSchema.safeParse(form);
    if (r.success) return { ok: true, value: { ...r.data, address: '', city: '', state: '', landmark: '', note: form.note.trim().slice(0, 300) } };
    const errors: FormErrors = {};
    for (const i of r.error.issues) {
      const k = i.path[0] as keyof CheckoutForm | undefined;
      if (k && !errors[k]) errors[k] = i.message;
    }
    return { ok: false, errors };
  }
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
export function toBody(idempotencyKey: string, items: CartLine[], v: FormValue, fulfilment: Fulfilment = 'delivery') {
  const contact = { name: v.name, email: v.email.toLowerCase(), phone: v.phone };
  if (fulfilment === 'pickup') return { idempotencyKey, items, contact, fulfilment };
  return {
    idempotencyKey,
    items,
    contact,
    fulfilment,
    delivery: { address: v.address, city: v.city, state: v.state, ...(v.landmark ? { landmark: v.landmark } : {}), ...(v.note ? { note: v.note } : {}) },
  };
}

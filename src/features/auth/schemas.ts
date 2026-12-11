import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email'));

export const password = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(72, 'Use 72 characters or fewer')
  .regex(/[A-Za-z]/, 'Include a letter')
  .regex(/[0-9]/, 'Include a number');

export const loginSchema = z.object({ email, password: z.string().min(1, 'Enter your password') });

export const signupSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your name').max(80),
  email,
  phone: z
    .string()
    .trim()
    .regex(/^(\+?[0-9\s-]{7,16})?$/, 'Enter a valid phone number')
    .optional(),
  password,
  /** Referral code from a shared link or typed in. Empty is fine; anything else must look like qvx-a93c4d. */
  ref: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^(qvx-[a-z0-9]{6})?$/, 'A referral code looks like qvx-a93c4d')
    .optional(),
});

export const forgotSchema = z.object({ email });

export const resetSchema = z
  .object({ password, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'Passwords do not match' });

export const onboardSchema = z.object({
  storeName: z.string().trim().min(2, 'Enter your store name').max(60),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .transform((v) => v.replace(/^@/, ''))
    .pipe(z.string().regex(/^[a-z0-9_]{3,30}$/, 'Use 3 to 30 letters, numbers or underscores')),
  kind: z.enum(['merchant', 'lodge_agent', 'student']),
  bio: z.string().trim().max(500).optional(),
  contactPhone: z.string().trim().regex(/^\+?[0-9\s-]{7,16}$/, 'Enter a valid phone number'),
  whatsapp: z
    .string()
    .trim()
    .regex(/^(\+?[0-9\s-]{7,16})?$/, 'Enter a valid number')
    .optional(),
});

/** First error message per field, for simple inline display. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? '_');
    out[key] ??= issue.message;
  }
  return out;
}

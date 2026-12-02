import { describe, expect, it } from 'vitest';
import { loginSchema, onboardSchema, resetSchema, signupSchema } from '../src/features/auth/schemas';

describe('auth schemas', () => {
  it('normalises email', () => {
    expect(loginSchema.parse({ email: '  Ada@Example.COM ', password: 'x' }).email).toBe('ada@example.com');
  });
  it('requires a letter and a number in passwords', () => {
    const base = { fullName: 'Ada O', email: 'a@b.co' };
    expect(signupSchema.safeParse({ ...base, password: 'abcdefgh' }).success).toBe(false);
    expect(signupSchema.safeParse({ ...base, password: '12345678' }).success).toBe(false);
    expect(signupSchema.safeParse({ ...base, password: 'short1' }).success).toBe(false);
    expect(signupSchema.safeParse({ ...base, password: 'abcdefg1' }).success).toBe(true);
  });
  it('checks reset confirmation', () => {
    expect(resetSchema.safeParse({ password: 'abcdefg1', confirm: 'abcdefg2' }).success).toBe(false);
    expect(resetSchema.safeParse({ password: 'abcdefg1', confirm: 'abcdefg1' }).success).toBe(true);
  });
  it('cleans the store username', () => {
    const r = onboardSchema.parse({ storeName: 'Ada Store', username: ' @Ada_Store ', kind: 'merchant', contactPhone: '08012345678' });
    expect(r.username).toBe('ada_store');
    expect(onboardSchema.safeParse({ storeName: 'x', username: 'bad name', kind: 'merchant', contactPhone: '1' }).success).toBe(false);
  });
});

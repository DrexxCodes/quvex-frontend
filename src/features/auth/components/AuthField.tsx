'use client';

import { Eye, EyeOff } from 'lucide-react';
import { forwardRef, useId, useState } from 'react';
import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | undefined;
}

const input =
  'h-13 w-full rounded-2xl border border-white/25 bg-white/12 px-4 text-base text-white placeholder:text-white/60 ' +
  'transition-colors focus:border-emerald-300 focus:bg-white/18 focus:outline-none focus:ring-2 focus:ring-emerald-300/40 ' +
  'aria-[invalid=true]:border-rose-300 disabled:opacity-60';

/** Translucent filled input for the image background. Autofill keeps the dark look. */
export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(function AuthField({ label, error, type, className, ...props }, ref) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-white/90">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          type={isPassword && shown ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className={cn(input, isPassword && 'pr-14', className)}
          {...props}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? 'Hide password' : 'Show password'}
            aria-pressed={shown}
            className="tap absolute right-1 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-full text-white/75 hover:text-white"
          >
            {shown ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-err`} role="alert" className="text-sm text-rose-200">
          {error}
        </p>
      ) : null}
    </div>
  );
});

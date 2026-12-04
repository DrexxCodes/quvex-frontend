import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

/** Emerald button for the image background. Navy text on emerald-400 gives 8:1 contrast. */
export function AuthButton({ loading, className, children, disabled, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      type="submit"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-emerald-400 px-6 text-base font-semibold text-[#04281d]',
        'shadow-float transition-colors hover:bg-emerald-300 disabled:pointer-events-none disabled:opacity-60',
        className,
      )}
      {...props}
    >
      {loading ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export function AuthNotice({ tone, children }: { tone: 'error' | 'success' | 'info'; children: React.ReactNode }) {
  const tones = {
    error: 'border-rose-300/50 bg-rose-950/50 text-rose-100',
    success: 'border-emerald-300/50 bg-emerald-950/50 text-emerald-100',
    info: 'border-white/30 bg-white/10 text-white',
  } as const;
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('rounded-2xl border px-4 py-3 text-sm backdrop-blur-sm', tones[tone])}>
      {children}
    </div>
  );
}

/** The hand-drawn underline from the inspo headline ("Simplify management with our dashboard."), under one word. */
export function Underlined({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative inline-block">
      {children}
      <svg aria-hidden="true" viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-2.5 w-full text-emerald-300">
        <path d="M2 8 C 40 2, 90 2, 130 6 S 185 9, 198 4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </span>
  );
}

/** "Or continue with" rule, as in the inspo login. */
export function OrDivider({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-sm text-white/75" role="separator">
      <span className="h-px flex-1 bg-white/25" />
      {children}
      <span className="h-px flex-1 bg-white/25" />
    </div>
  );
}

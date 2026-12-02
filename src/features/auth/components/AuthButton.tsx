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

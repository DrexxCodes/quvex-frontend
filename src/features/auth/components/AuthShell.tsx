import Image from 'next/image';
import type { ReactNode } from 'react';
import { Logo } from '@/components/layout/Logo';

interface AuthShellProps {
  title: ReactNode;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Full-viewport image. The headline and subtitle sit DIRECTLY on the image: no card, no backdrop panel.
 * Only the inputs (translucent fill) and the emerald button float on it.
 * The image is darkened at the source (baked into the file) and by a gradient on the IMAGE layer,
 * never behind the text block.
 */
export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="relative isolate min-h-dvh overflow-hidden bg-[#080e1c] text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <Image src="/auth/auth-bg.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-linear-to-b from-black/35 via-transparent to-black/45" />
      </div>

      <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-6 pb-10 pt-8 sm:px-10 lg:flex-row lg:items-center lg:gap-20 lg:py-12">
        <div className="flex flex-col lg:min-h-[34rem] lg:flex-1 lg:justify-between">
          <Logo tone="light" className="self-start" />
          <div className="mt-10 lg:mt-0">
            <h1 className="text-balance text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">{title}</h1>
            <p className="mt-4 max-w-md text-pretty text-base text-white/80 sm:text-lg">{subtitle}</p>
          </div>
        </div>

        <div className="mt-10 w-full max-w-md lg:mt-0 lg:flex-1">
          {children}
          {footer ? <div className="mt-6 text-center text-sm text-white/80">{footer}</div> : null}
        </div>
      </div>
    </div>
  );
}

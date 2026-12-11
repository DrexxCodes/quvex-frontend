'use client';

import { X } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap } from '@/hooks/use-focus-trap';
import { useLockBodyScroll } from '@/hooks/use-lock-body-scroll';
import { cn } from '@/lib/cn';

const DURATION_MS = 300;
const DISMISS_DISTANCE = 110; // px dragged down to close
const DISMISS_VELOCITY = 0.6; // px/ms flick to close

/** Width of the right-hand drawer from `lg` up (these override SIZES there, so a size="xl" sheet is not a wall-to-wall panel). */
const DRAWER_SIZES = {
  sm: 'lg:max-w-md',
  md: 'lg:max-w-lg',
  lg: 'lg:max-w-2xl',
  xl: 'lg:max-w-3xl',
} as const;

const SIZES = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
} as const;

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Always required for screen readers. Use `hideTitle` to keep it visually hidden. */
  title: string;
  description?: string;
  hideTitle?: boolean;
  /** Max width on large screens (a bottom sheet is centered; a drawer is this wide). */
  size?: keyof typeof SIZES;
  /** false blocks backdrop click, Escape and drag (use for payments in flight). */
  dismissible?: boolean;
  /** From the `lg` breakpoint up (default), show as a full-height drawer sliding in from the right. Phones and tablets keep the bottom sheet. Pass false to keep a centred bottom sheet everywhere. */
  drawerOnLarge?: boolean;
  /** Sticky area under the scrolling body: primary actions live here. */
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
}

const noopSubscribe = () => () => {};

/**
 * The one reusable sheet. A bottom sheet on phones and tablets; from `lg` up it is a full-height drawer from the right
 * (set `drawerOnLarge={false}` to keep the centred bottom sheet on large screens).
 * Used for: cart, filters, variation picker, order details, confirmations, the day sheet, PIN pad.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  hideTitle = false,
  size = 'md',
  dismissible = true,
  drawerOnLarge = true,
  footer,
  className,
  children,
}: SheetProps) {
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [mounted, setMounted] = useState(open);
  const [entered, setEntered] = useState(false);
  if (open && !mounted) setMounted(true); // adjust state during render, no effect needed

  // Enter: wait two frames after mount so the transition has a starting point.
  useEffect(() => {
    if (!open) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
      setEntered(false);
    };
  }, [open]);

  // Exit: unmount once the slide-out has finished.
  useEffect(() => {
    if (open) return;
    const t = setTimeout(() => setMounted(false), DURATION_MS);
    return () => clearTimeout(t);
  }, [open]);

  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();
  const visible = open && entered;

  useLockBodyScroll(mounted);
  useFocusTrap(panelRef, open && mounted);

  const close = useCallback(() => {
    if (dismissible) onOpenChange(false);
  }, [dismissible, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, close]);

  // Drag the handle/header down to dismiss.
  const drag = useRef<{ startY: number; lastY: number; lastT: number; velocity: number } | null>(null);

  const onDragStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dismissible || (e.target as HTMLElement).closest('button')) return;
    if (drawerOnLarge && window.matchMedia('(min-width: 1024px)').matches) return; // a side drawer is not dragged down
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startY: e.clientY, lastY: e.clientY, lastT: e.timeStamp, velocity: 0 };
    if (panelRef.current) panelRef.current.style.transition = 'none';
  };
  const onDragMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !panelRef.current) return;
    const dy = Math.max(0, e.clientY - d.startY);
    d.velocity = (e.clientY - d.lastY) / Math.max(1, e.timeStamp - d.lastT);
    d.lastY = e.clientY;
    d.lastT = e.timeStamp;
    panelRef.current.style.transform = `translateY(${dy}px)`;
  };
  const onDragEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    const panel = panelRef.current;
    if (!d || !panel) return;
    const dy = Math.max(0, e.clientY - d.startY);
    panel.style.transition = '';
    panel.style.transform = '';
    if (dy > DISMISS_DISTANCE || d.velocity > DISMISS_VELOCITY) close();
  };

  if (!isClient || !mounted) return null;

  return createPortal(
    <div data-state={visible ? 'open' : 'closed'} className={cn('group fixed inset-0 z-50 flex items-end justify-center', drawerOnLarge && 'lg:items-stretch lg:justify-end')}>
      <div
        aria-hidden="true"
        onClick={close}
        className="absolute inset-0 bg-overlay opacity-0 transition-opacity duration-300 group-data-[state=open]:opacity-100"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={cn(
          'relative flex max-h-[92dvh] w-full translate-y-full flex-col rounded-t-sheet border border-b-0 border-border',
          'bg-card/95 shadow-sheet backdrop-blur-xl outline-none',
          'transition-transform duration-300 ease-sheet group-data-[state=open]:translate-y-0',
          SIZES[size],
          drawerOnLarge && DRAWER_SIZES[size],
          drawerOnLarge &&
            'lg:h-dvh lg:max-h-none lg:translate-y-0 lg:translate-x-full lg:rounded-none lg:rounded-l-sheet lg:border-b-0 lg:border-r-0 lg:border-l group-data-[state=open]:lg:translate-x-0',
          className,
        )}
      >
        <div
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
          className={cn('shrink-0 touch-none select-none px-5 pt-2.5', drawerOnLarge && 'lg:pt-4', dismissible && (drawerOnLarge ? 'cursor-grab active:cursor-grabbing lg:cursor-auto' : 'cursor-grab active:cursor-grabbing'))}
        >
          <div aria-hidden="true" className={cn('mx-auto h-1.5 w-10 rounded-full bg-border', drawerOnLarge && 'lg:hidden')} />
          <div className="flex items-start gap-3 pb-3 pt-3">
            <div className={cn('min-w-0 flex-1', hideTitle && 'sr-only')}>
              <h2 id={titleId} className="text-lg font-semibold leading-tight tracking-tight">
                {title}
              </h2>
              {description ? (
                <p id={descId} className="mt-1 text-sm text-muted-foreground">
                  {description}
                </p>
              ) : null}
            </div>
            {dismissible ? (
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="tap ml-auto inline-flex shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">{children}</div>

        {footer ? (
          <div className="shrink-0 border-t border-border px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">{footer}</div>
        ) : (
          <div className="shrink-0 pb-[env(safe-area-inset-bottom)]" />
        )}
      </div>
    </div>,
    document.body,
  );
}

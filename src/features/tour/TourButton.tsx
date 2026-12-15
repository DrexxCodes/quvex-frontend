'use client';

import { Compass } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useTour } from './TourProvider';
import { storeSteps, accountSteps } from './steps';
import type { TourId, TourStep } from './types';

interface Props {
  tour: TourId;
  /** The page the tour lives on. From any other page the button goes there first (with `?tour=`) and the tour starts on arrival. */
  page: string;
  /** Account tour only: what the store tile shows. */
  store?: Parameters<typeof accountSteps>[0]['store'];
  iconOnly?: boolean;
}

/** "Take the tour": replays a tour by hand, whatever the saved history says. */
export function TourButton({ tour, page, store = 'none', iconOnly = false }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const { start, active } = useTour();

  function replay() {
    if (pathname !== page) return router.push(`${page}?tour=${tour}`);
    const steps: TourStep[] = tour === 'account' ? accountSteps({ store }) : storeSteps();
    start(tour, steps);
  }

  return (
    <Button variant={iconOnly ? 'ghost' : 'outline'} size={iconOnly ? 'icon' : 'sm'} onClick={replay} disabled={active !== null} aria-label={iconOnly ? 'Take the tour' : undefined}>
      <Compass className={iconOnly ? 'size-5' : 'size-4'} aria-hidden="true" />
      {iconOnly ? null : 'Take the tour'}
    </Button>
  );
}

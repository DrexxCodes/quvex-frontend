'use client';

import { RefreshCw, Search, SlidersHorizontal, Users, WifiOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { DatePicker } from '@/components/ui/DatePicker';
import { Field, Input } from '@/components/ui/Input';
import { StateCard } from '@/features/catalog/components/StateCard';
import { LodgeGridSkeleton } from '@/features/lodge/components/LodgeCard';
import { LodgesSwitch } from '@/features/lodge/components/LodgesSwitch';
import { LocationPicker, placeFilter, useLocations } from '@/features/locations';
import { usePaged } from '@/features/orders/hooks/use-paged';
import { useInView } from '@/hooks/use-in-view';
import { plural } from '@/lib/format';
import { roommatesApi } from '../api';
import { EMPTY_FILTERS, GENDER_LABEL } from '../constants';
import { useLookingAs } from '../hooks';
import type { Filters, RoommateCardData } from '../types';
import { RoommateGrid } from './RoommateCard';

const activeCount = (f: Filters) => [f.zoneId || f.campusId, f.gender, f.minNaira, f.maxNaira, f.moveInFrom, f.moveInTo].filter(Boolean).length;

/**
 * The roommate feed. Same-gender matching is the default: say once who you are looking as and the feed only shows women who would share
 * with a woman, or men who would share with a man. The choice is remembered on this device.
 */
export function RoommateFeed() {
  const router = useRouter();
  const [f, setF] = useState<Filters>(EMPTY_FILTERS);
  const [place, setPlace] = useState('');
  const [sheet, setSheet] = useState(false);
  const { all } = useLocations();

  const looking = useLookingAs();
  const filters = useMemo(() => ({ ...f, lookingAs: looking.value }), [f, looking.value]);
  const setLooking = looking.set;

  const load = useCallback((cursor: string | null) => roommatesApi.feed(filters, cursor), [filters]);
  const list = usePaged<RoommateCardData>(load, JSON.stringify(filters), looking.hydrated);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore && !list.more && !list.loading);
  const n = activeCount(filters);
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setF((x) => ({ ...x, [k]: v }));

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <LodgesSwitch active="roommates" />
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1"><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Roommate finder</h1><p className="text-sm text-muted-foreground">Verified students sharing an apartment that is already paid for.</p></div>
        <Button onClick={() => router.push('/lodges/roommates/new')}>Post a bedspace</Button>
      </header>

      <div className="space-y-3 rounded-card bg-soft p-3">
        <p className="text-sm font-medium">I am looking as</p>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Looking as">
          {(['female', 'male'] as const).map((g) => <Chip key={g} selected={filters.lookingAs === g} onClick={() => setLooking(looking.value === g ? '' : g)}>{GENDER_LABEL[g]}</Chip>)}
          <Chip selected={!filters.lookingAs} onClick={() => setLooking('')}>Show everyone</Chip>
          <Button variant="outline" size="sm" className="ml-auto rounded-full" onClick={() => setSheet(true)}><SlidersHorizontal className="size-4" aria-hidden="true" />Filters{n ? ` (${n})` : ''}</Button>
        </div>
        {filters.lookingAs ? <p className="text-xs text-muted-foreground">Showing {GENDER_LABEL[filters.lookingAs].toLowerCase()} posters who would share with a {GENDER_LABEL[filters.lookingAs].toLowerCase()}.</p> : null}
      </div>

      {list.error && !list.items.length ? <StateCard icon={WifiOff} title="Could not load posts" body={list.error} action={<Button variant="outline" onClick={() => void list.refresh()}><RefreshCw className="size-4" aria-hidden="true" />Try again</Button>} />
      : list.loading && !list.items.length ? <LodgeGridSkeleton />
      : !list.items.length ? (n || filters.lookingAs ? <StateCard icon={Search} title="No posts match" body="Try a wider budget or more dates." action={<Button variant="outline" onClick={() => setF({ ...EMPTY_FILTERS })}>Clear filters</Button>} /> : <StateCard icon={Users} title="No posts yet" body="Be the first. Verified students can post a free bedspace here." action={<Link href="/lodges/roommates/new" className="tap font-medium text-primary">Post a bedspace</Link>} />)
      : (
        <div className="space-y-5">
          <p className="text-sm text-muted-foreground" aria-live="polite">{plural(list.items.length, 'post')}{list.hasMore ? '+' : ''}</p>
          <RoommateGrid items={list.items} />
          {list.more ? <LodgeGridSkeleton count={4} /> : null}
          {list.error ? <StateCard icon={WifiOff} title="Could not load more" body={list.error} action={<Button variant="outline" onClick={list.loadMore}>Try again</Button>} /> : null}
          <div ref={sentinel} aria-hidden="true" />
        </div>
      )}

      <Sheet open={sheet} onOpenChange={setSheet} title="Filter posts" footer={<div className="flex gap-3"><Button variant="outline" className="flex-1" onClick={() => { setF({ ...EMPTY_FILTERS }); setPlace(''); }}>Clear</Button><Button className="flex-1" onClick={() => setSheet(false)}>Show results</Button></div>}>
        <div className="space-y-5">
          <div className="space-y-2"><p className="text-sm font-semibold">Where</p><LocationPicker mode="zone" value={f.zoneId || f.campusId || place} onChange={(id) => { setPlace(id); setF((x) => ({ ...x, ...placeFilter(all, id) })); }} /><p className="text-xs text-muted-foreground">Pick a campus to see all its zones, or go one step further to a single zone.</p></div>
          {!filters.lookingAs ? <fieldset className="space-y-2"><legend className="mb-1 text-sm font-semibold">Poster&apos;s gender</legend><div className="flex gap-2"><Chip selected={!f.gender} onClick={() => set('gender', '')}>Any</Chip>{(['female', 'male'] as const).map((g) => <Chip key={g} selected={f.gender === g} onClick={() => set('gender', g)}>{GENDER_LABEL[g]}</Chip>)}</div></fieldset> : null}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Min share (₦)">{(a) => <Input id={a.id} inputMode="numeric" value={f.minNaira} onChange={(e) => set('minNaira', e.target.value.replace(/[^\d.]/g, ''))} placeholder="30000" />}</Field>
            <Field label="Max share (₦)">{(a) => <Input id={a.id} inputMode="numeric" value={f.maxNaira} onChange={(e) => set('maxNaira', e.target.value.replace(/[^\d.]/g, ''))} placeholder="120000" />}</Field>
          </div>
          <div className="grid grid-cols-2 gap-3"><DatePicker label="Move in from" value={f.moveInFrom} onChange={(d) => set('moveInFrom', d)} max={f.moveInTo || undefined} /><DatePicker label="Move in until" value={f.moveInTo} onChange={(d) => set('moveInTo', d)} min={f.moveInFrom || undefined} /></div>
        </div>
      </Sheet>
    </div>
  );
}

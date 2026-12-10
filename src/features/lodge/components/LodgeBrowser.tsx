'use client';

import { BedDouble, RefreshCw, Search, SlidersHorizontal, WifiOff } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { LocationPicker, placeFilter, useLocations } from '@/features/locations';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Field, Input } from '@/components/ui/Input';
import { StateCard } from '@/features/catalog/components/StateCard';
import { useInView } from '@/hooks/use-in-view';
import { plural } from '@/lib/format';
import { ROOM_LABEL, ROOM_TYPES, SORT_LABEL } from '../constants';
import { useDebounced } from '../hooks/use-debounced';
import { useLodgePages } from '../hooks/use-lodge-pages';
import type { BrowseFilters, LodgeSort, RoomType } from '../types';
import { LodgeGrid, LodgeGridSkeleton } from './LodgeCard';
import { LodgesSwitch } from './LodgesSwitch';

const EMPTY: BrowseFilters = { q: '', roomType: '', campusId: '', zoneId: '', minNaira: '', maxNaira: '', sort: 'new' };
const activeCount = (f: BrowseFilters) => [f.roomType, f.campusId || f.zoneId, f.minNaira, f.maxNaira].filter(Boolean).length;

/** Agent lodges: search, room-type chips, a filter sheet (place and price) and infinite scroll, 20 at a time. */
export function LodgeBrowser() {
  const [draft, setDraft] = useState<BrowseFilters>(EMPTY);
  const [sheet, setSheet] = useState(false);
  const [place, setPlace] = useState('');
  const { all } = useLocations();
  const typed = useDebounced(draft);
  const filters = useMemo(() => typed, [typed]);
  const list = useLodgePages(filters);
  const sentinel = useInView<HTMLDivElement>(list.loadMore, list.hasMore && !list.more && !list.loading);
  const n = activeCount(draft);
  const set = <K extends keyof BrowseFilters>(k: K, v: BrowseFilters[K]) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <header className="space-y-3">
        <LodgesSwitch active="lodges" />
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Lodges near you</h1>
        <p className="text-sm text-muted-foreground">Pay through Quvex and your money is held in escrow until you confirm the lodge is as described.</p>
      </header>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input aria-label="Search lodges" type="search" placeholder="Search by name, zone or campus" className="rounded-full pl-10" value={draft.q} onChange={(e) => set('q', e.target.value)} />
        </div>
        <Button variant="outline" className="rounded-full" onClick={() => setSheet(true)} aria-label="Filters">
          <SlidersHorizontal className="size-4" aria-hidden="true" />Filters{n ? ` (${n})` : ''}
        </Button>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Room type">
        <Chip selected={!draft.roomType} onClick={() => set('roomType', '')}>All</Chip>
        {ROOM_TYPES.filter((t) => t !== 'other').map((t) => <Chip key={t} selected={draft.roomType === t} onClick={() => set('roomType', draft.roomType === t ? '' : t)}>{ROOM_LABEL[t]}</Chip>)}
      </div>

      {list.error && !list.items.length ? (
        <StateCard icon={WifiOff} title="Could not load lodges" body={list.error} action={<Button variant="outline" onClick={() => void list.refresh()}><RefreshCw className="size-4" aria-hidden="true" />Try again</Button>} />
      ) : list.loading && !list.items.length ? (
        <LodgeGridSkeleton />
      ) : !list.items.length ? (
        n || filters.q ? (
          <StateCard icon={Search} title="No lodges match" body="Try a wider price range or a different zone." action={<Button variant="outline" onClick={() => setDraft(EMPTY)}>Clear filters</Button>} />
        ) : (
          <StateCard icon={BedDouble} title="No lodges listed yet" body="Agents are still adding lodges. Check back soon." />
        )
      ) : (
        <div className="space-y-5">
          <p className="text-sm text-muted-foreground" aria-live="polite">{plural(list.items.length, 'lodge')}{list.hasMore ? '+' : ''}</p>
          <LodgeGrid items={list.items} />
          {list.more ? <LodgeGridSkeleton count={4} /> : null}
          {list.error ? <StateCard icon={WifiOff} title="Could not load more" body={list.error} action={<Button variant="outline" onClick={list.loadMore}>Try again</Button>} /> : null}
          <div ref={sentinel} aria-hidden="true" />
        </div>
      )}

      <Sheet
        open={sheet}
        onOpenChange={setSheet}
        title="Filter lodges"
        footer={<div className="flex gap-3"><Button variant="outline" className="flex-1" onClick={() => { setPlace(''); setDraft((d) => ({ ...EMPTY, q: d.q })); }}>Clear</Button><Button className="flex-1" onClick={() => setSheet(false)}>Show results</Button></div>}
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-semibold">Where</p>
            <LocationPicker mode="zone" value={place} onChange={(id) => { setPlace(id); setDraft((d) => ({ ...d, ...placeFilter(all, id) })); }} />
            <p className="text-xs text-muted-foreground">Pick a campus to see every zone around it, or a single zone.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Min price (₦)">{(a) => <Input id={a.id} inputMode="numeric" value={draft.minNaira} onChange={(e) => set('minNaira', e.target.value.replace(/[^\d.]/g, ''))} placeholder="100000" />}</Field>
            <Field label="Max price (₦)">{(a) => <Input id={a.id} inputMode="numeric" value={draft.maxNaira} onChange={(e) => set('maxNaira', e.target.value.replace(/[^\d.]/g, ''))} placeholder="400000" />}</Field>
          </div>
          <fieldset className="space-y-2">
            <legend className="mb-1 text-sm font-semibold">Sort by</legend>
            <div className="flex flex-wrap gap-2">{(Object.keys(SORT_LABEL) as LodgeSort[]).map((s) => <Chip key={s} selected={draft.sort === s} onClick={() => set('sort', s)}>{SORT_LABEL[s]}</Chip>)}</div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="mb-1 text-sm font-semibold">Room type</legend>
            <div className="flex flex-wrap gap-2">{ROOM_TYPES.map((t: RoomType) => <Chip key={t} selected={draft.roomType === t} onClick={() => set('roomType', draft.roomType === t ? '' : t)}>{ROOM_LABEL[t]}</Chip>)}</div>
          </fieldset>
        </div>
      </Sheet>
    </div>
  );
}

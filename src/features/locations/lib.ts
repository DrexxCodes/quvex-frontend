import type { LocationNode } from './types';

export const childrenOf = (all: LocationNode[], parentId: string | null, kind?: LocationNode['kind']) => all.filter((l) => l.parentId === parentId && (!kind || l.kind === kind));

/** The chain from a leaf up to its state, root first. Empty if the id is unknown. */
export function chainOf(all: LocationNode[], id: string): LocationNode[] {
  const byId = new Map(all.map((l) => [l.id, l]));
  const out: LocationNode[] = [];
  for (let cur = byId.get(id); cur; cur = cur.parentId ? byId.get(cur.parentId) : undefined) out.unshift(cur);
  return out;
}

export const nameOf = (all: LocationNode[], id: string | null | undefined) => (id ? (all.find((l) => l.id === id)?.name ?? '') : '');

/** A picked place becomes the filter the API understands: a zone filters by zone, a campus by campus, anything higher filters nothing yet. */
export function placeFilter(all: LocationNode[], id: string): { zoneId: string; campusId: string } {
  const kind = all.find((l) => l.id === id)?.kind;
  return { zoneId: kind === 'zone' ? id : '', campusId: kind === 'campus' ? id : '' };
}

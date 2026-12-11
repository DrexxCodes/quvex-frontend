import type { CatalogItem } from '../types';

/** Scopes a person would also need for this one (Approve needs View). */
const requiredBy = (catalog: readonly CatalogItem[], scope: string) => catalog.find((c) => c.scope === scope)?.requires ?? null;

/**
 * Switch a scope on or off in a set. On: its required scope comes with it. Off: everything that depends on it goes too
 * (turning "View" off turns "Approve" off). Mirrors the backend rule, which is the one that counts.
 */
export function toggleScope(catalog: readonly CatalogItem[], current: readonly string[], scope: string, on: boolean): string[] {
  const next = new Set(current);
  if (on) {
    next.add(scope);
    const need = requiredBy(catalog, scope);
    if (need) next.add(need);
  } else {
    next.delete(scope);
    let changed = true;
    while (changed) {
      changed = false;
      for (const c of catalog) {
        if (c.requires && !next.has(c.requires) && next.has(c.scope)) {
          next.delete(c.scope);
          changed = true;
        }
      }
    }
  }
  return [...next].sort();
}

export interface ScopeGroup {
  group: string;
  items: CatalogItem[];
}

/** The catalogue grouped by admin page, in catalogue order. */
export function groupCatalog(catalog: readonly CatalogItem[]): ScopeGroup[] {
  const groups: ScopeGroup[] = [];
  for (const item of catalog) {
    const g = groups.find((x) => x.group === item.group);
    if (g) g.items.push(item);
    else groups.push({ group: item.group, items: [item] });
  }
  return groups;
}

export const sameScopes = (a: readonly string[], b: readonly string[]) => a.length === b.length && [...a].sort().every((s, i) => s === [...b].sort()[i]);

/** The scope a path needs: the longest nav entry whose address matches it, or null when nothing in the menu covers it. */
export function scopeForPath(pathname: string, entries: ReadonlyArray<{ href: string; scope?: string }>): string | null {
  const exactOnly = entries[0]?.href; // "Overview" owns only /admin itself
  const hit = entries
    .filter((e) => e.scope && (e.href === exactOnly ? pathname === e.href : pathname === e.href || pathname.startsWith(`${e.href}/`)))
    .sort((a, b) => b.href.length - a.href.length)[0];
  return hit?.scope ?? null;
}

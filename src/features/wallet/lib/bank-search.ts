import type { Bank } from '../types';

/** Most rows the picker ever draws. Keeps typing instant even on a long list. */
export const BANK_RESULT_LIMIT = 30;

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

/** Paystack can list one code twice. The code is what we pay to, so keep the first of each. */
export function uniqueBanks(banks: Bank[]): Bank[] {
  const seen = new Set<string>();
  const out: Bank[] = [];
  for (const b of banks) {
    if (seen.has(b.code)) continue;
    seen.add(b.code);
    out.push(b);
  }
  return out;
}

/**
 * Every typed word must appear in the name ("opay dig" finds "OPay Digital Services"), in any order.
 * Names that start with what was typed come first, then names with a word that starts with it, then the rest.
 */
export function searchBanks(banks: Bank[], query: string): Bank[] {
  const q = norm(query);
  if (!q) return [];
  const words = q.split(' ');
  const scored: Array<{ bank: Bank; rank: number }> = [];
  for (const bank of banks) {
    const name = norm(bank.name);
    if (!words.every((w) => name.includes(w))) continue;
    const rank = name.startsWith(q) ? 0 : name.split(' ').some((part) => part.startsWith(words[0]!)) ? 1 : 2;
    scored.push({ bank, rank });
  }
  return scored.sort((a, b) => a.rank - b.rank || a.bank.name.localeCompare(b.bank.name)).slice(0, BANK_RESULT_LIMIT).map((s) => s.bank);
}

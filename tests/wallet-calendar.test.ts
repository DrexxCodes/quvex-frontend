import { describe, expect, it } from 'vitest';
import { clampDay, dayLabel, daysInMonth, firstWeekday, isRealDay, makeDay, monthGrid, monthLabel, monthOf, shiftMonth } from '../src/lib/calendar-math';
import { compactNaira } from '../src/features/wallet/components/SalesCalendar';

describe('calendar maths', () => {
  it('counts days incl. leap years', () => {
    expect(daysInMonth('2026-02')).toBe(28);
    expect(daysInMonth('2028-02')).toBe(29);
    expect(daysInMonth('2026-12')).toBe(31);
  });
  it('validates days', () => {
    expect(isRealDay('2026-02-29')).toBe(false);
    expect(isRealDay('2026-13-01')).toBe(false);
    expect(isRealDay('2026-3-1')).toBe(false);
    expect(isRealDay('2026-12-31')).toBe(true);
  });
  it('shifts across year ends', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-03', 0)).toBe('2026-03');
    expect(shiftMonth('2026-03', -15)).toBe('2024-12');
  });
  it('starts weeks on Monday', () => {
    expect(firstWeekday('2026-12')).toBe(1); // 1 Dec 2026 is a Tuesday
    expect(firstWeekday('2026-06')).toBe(0); // Monday
    expect(dayLabel('2026-12-06')).toBe('Sun 6 Dec 2026');
  });
  it('builds full weeks with padding', () => {
    const g = monthGrid('2026-12');
    expect(g.every((w) => w.length === 7)).toBe(true);
    expect(g.flat().filter(Boolean)).toHaveLength(31);
    expect(g[0]![0]).toBeNull();
    expect(g[0]![1]).toBe('2026-12-01');
    expect(g.at(-1)!.at(-1)).toBeNull();
  });
  it('small helpers', () => {
    expect(monthLabel('2026-03')).toBe('March 2026');
    expect(monthOf('2026-03-09')).toBe('2026-03');
    expect(makeDay('2026-03', 9)).toBe('2026-03-09');
    expect(clampDay('2026-01-01', '2026-02-01', '2026-03-01')).toBe('2026-02-01');
    expect(clampDay('2026-05-01', '2026-02-01', '2026-03-01')).toBe('2026-03-01');
  });
});

describe('compact naira', () => {
  it('shortens for calendar cells', () => {
    expect(compactNaira(50_000)).toBe('₦500');
    expect(compactNaira(1_250_000)).toBe('₦12.5k');
    expect(compactNaira(10_000_000)).toBe('₦100k');
    expect(compactNaira(150_000_000)).toBe('₦1.5M');
    expect(compactNaira(-250_000)).toBe('-₦2.5k');
    expect(compactNaira(0)).toBe('₦0');
  });
});

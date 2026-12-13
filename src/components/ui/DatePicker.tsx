'use client';

import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useId, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { WEEKDAYS, dayLabel, monthGrid, monthLabel, monthOf, shiftMonth } from '@/lib/calendar-math';
import { cn } from '@/lib/cn';
import { lagosDay } from '@/lib/format';

export interface DatePickerProps {
  /** `YYYY-MM-DD` or empty */
  value: string;
  onChange: (day: string) => void;
  label: string;
  min?: string;
  max?: string;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  /** Extra classes for the field button, e.g. `h-12` to line up with text inputs. */
  className?: string;
}

/** Our own date picker (no native input): a field that opens a month sheet. Works in `YYYY-MM-DD` strings so no time zone can move the day. */
export function DatePicker({ value, onChange, label, min, max, placeholder = 'Pick a date', disabled, invalid, className }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => monthOf(value || lagosDay(new Date())));
  const id = useId();
  const today = lagosDay(new Date());

  function show() {
    setMonth(monthOf(value || today));
    setOpen(true);
  }
  const outOfRange = (d: string) => Boolean((min && d < min) || (max && d > max));

  return (
    <>
      <button
        type="button"
        id={id}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-label={`${label}: ${value ? dayLabel(value, true) : 'not chosen'}`}
        onClick={show}
        className={cn(
          'flex h-11 w-full items-center justify-between gap-2 rounded-card bg-input px-3 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
          invalid && 'ring-2 ring-danger',
          className,
        )}
      >
        <span className={value ? '' : 'text-muted-foreground'}>{value ? dayLabel(value) : placeholder}</span>
        <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
      </button>
      <Sheet open={open} onOpenChange={setOpen} title={label} size="sm">
        <div className="space-y-3 pb-2">
          <div className="flex items-center justify-between">
            <button type="button" aria-label="Previous month" onClick={() => setMonth((m) => shiftMonth(m, -1))} className="grid size-10 place-items-center rounded-full hover:bg-muted"><ChevronLeft className="size-5" /></button>
            <p className="font-semibold" aria-live="polite">{monthLabel(month)}</p>
            <button type="button" aria-label="Next month" onClick={() => setMonth((m) => shiftMonth(m, 1))} className="grid size-10 place-items-center rounded-full hover:bg-muted"><ChevronRight className="size-5" /></button>
          </div>
          <div role="grid" aria-label={monthLabel(month)} className="grid grid-cols-7 gap-1 text-center text-sm">
            {WEEKDAYS.map((w) => <div key={w} className="py-1 text-xs text-muted-foreground">{w}</div>)}
            {monthGrid(month).flat().map((d, i) =>
              d ? (
                <button
                  key={d}
                  type="button"
                  role="gridcell"
                  disabled={outOfRange(d)}
                  aria-selected={d === value}
                  aria-label={dayLabel(d, true)}
                  onClick={() => { onChange(d); setOpen(false); }}
                  className={cn(
                    'grid aspect-square place-items-center rounded-full tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-30',
                    d === value ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
                    d === today && d !== value && 'ring-1 ring-primary',
                  )}
                >
                  {Number(d.slice(8, 10))}
                </button>
              ) : <span key={`pad-${i}`} />,
            )}
          </div>
          <div className="flex justify-between text-sm">
            <button type="button" className="text-primary underline-offset-2 hover:underline disabled:opacity-40" disabled={outOfRange(today)} onClick={() => { onChange(today); setOpen(false); }}>Today</button>
            {value ? <button type="button" className="text-muted-foreground hover:underline" onClick={() => { onChange(''); setOpen(false); }}>Clear</button> : null}
          </div>
        </div>
      </Sheet>
    </>
  );
}

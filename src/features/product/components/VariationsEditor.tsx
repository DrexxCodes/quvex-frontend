'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { formatNaira, nairaToKobo } from '@/lib/format';
import { GROUP_SUGGESTIONS, LIMITS, SIZE_PRESETS } from '../constants';
import { emptyGroup, emptyValue } from '../form';
import type { GroupForm } from '../form';
import { priceRangeKobo } from '../pricing';

interface Props {
  groups: GroupForm[];
  onChange: (g: GroupForm[]) => void;
  basePrice: string;
  trackQuantity: boolean;
  errors: Record<string, string>;
  disabled?: boolean;
}

/** "Variations" card: groups (Size, Color…) with values that add to the base price. Shows the price range shoppers will see. */
export function VariationsEditor({ groups, onChange, basePrice, trackQuantity, errors, disabled }: Props) {
  const setGroup = (gi: number, patch: Partial<GroupForm>) => onChange(groups.map((g, i) => (i === gi ? { ...g, ...patch } : g)));
  const setValue = (gi: number, vi: number, patch: Partial<GroupForm['values'][number]>) =>
    setGroup(gi, { values: groups[gi]!.values.map((v, i) => (i === vi ? { ...v, ...patch } : v)) });

  const base = nairaToKobo(basePrice);
  const priced = groups
    .filter((g) => g.name.trim())
    .map((g) => ({ required: g.required, values: g.values.filter((v) => v.label.trim()).map((v) => ({ priceAdjustmentKobo: nairaToKobo(v.adjustment) ?? 0 })) }));
  const range = base !== null && priced.some((g) => g.values.length) ? priceRangeKobo(base, priced) : null;

  return (
    <div className="space-y-4">
      {groups.length === 0 ? <p className="text-sm text-muted-foreground">Sell sizes, colours or storage options? Add a variation. Each option can add to the price.</p> : null}

      {groups.map((g, gi) => {
        const isSize = g.name.trim().toLowerCase() === 'size';
        return (
          <fieldset key={g.key} disabled={disabled} className="space-y-3 rounded-card border border-border/70 bg-soft p-4">
            <div className="flex items-start gap-2">
              <div className="grow space-y-1">
                <Input aria-label={`Variation ${gi + 1} name`} value={g.name} maxLength={40} placeholder="Name, e.g. Size" aria-invalid={Boolean(errors[`g${gi}`]) || undefined} onChange={(e) => setGroup(gi, { name: e.target.value })} />
                {errors[`g${gi}`] ? <p role="alert" className="text-sm text-danger">{errors[`g${gi}`]}</p> : null}
              </div>
              <Button variant="ghost" size="icon" aria-label={`Remove ${g.name || 'variation'}`} onClick={() => onChange(groups.filter((_, i) => i !== gi))}>
                <Trash2 className="size-4" aria-hidden="true" />
              </Button>
            </div>

            {!g.name.trim() ? (
              <div className="flex flex-wrap gap-2">
                {GROUP_SUGGESTIONS.filter((s) => !groups.some((x) => x.name.toLowerCase() === s.toLowerCase())).map((s) => (
                  <Chip key={s} onClick={() => setGroup(gi, { name: s })}>
                    {s}
                  </Chip>
                ))}
              </div>
            ) : null}

            {isSize ? (
              <div className="flex flex-wrap gap-2" aria-label="Size presets">
                {SIZE_PRESETS.map((s) => {
                  const on = g.values.some((v) => v.label.toLowerCase() === s.toLowerCase());
                  return (
                    <Chip
                      key={s}
                      selected={on}
                      onClick={() => {
                        const kept = on ? g.values.filter((v) => v.label.toLowerCase() !== s.toLowerCase()) : [...g.values.filter((v) => v.label.trim()), emptyValue(s)];
                        setGroup(gi, { values: kept.length ? kept : [emptyValue()] });
                      }}
                    >
                      {s}
                    </Chip>
                  );
                })}
              </div>
            ) : null}

            <ul className="space-y-2">
              {g.values.map((v, vi) => (
                <li key={v.key} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1.2fr_1fr_5rem_auto]">
                  <div className="space-y-1">
                    <Input aria-label="Option" value={v.label} maxLength={60} placeholder="Option, e.g. XL" aria-invalid={Boolean(errors[`g${gi}v${vi}`]) || undefined} onChange={(e) => setValue(gi, vi, { label: e.target.value })} />
                    {errors[`g${gi}v${vi}`] ? <p role="alert" className="text-xs text-danger">{errors[`g${gi}v${vi}`]}</p> : null}
                  </div>
                  <Button variant="ghost" size="icon" className="sm:order-last" aria-label={`Remove option ${v.label || vi + 1}`} onClick={() => setGroup(gi, { values: g.values.length > 1 ? g.values.filter((_, i) => i !== vi) : [emptyValue()] })}>
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                  <div className="col-span-2 grid grid-cols-2 gap-2 sm:contents">
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">+₦</span>
                      <Input aria-label="Added price in naira" inputMode="decimal" value={v.adjustment} className="pl-10" aria-invalid={Boolean(errors[`g${gi}v${vi}a`]) || undefined} onChange={(e) => setValue(gi, vi, { adjustment: e.target.value })} />
                    </div>
                    {trackQuantity ? (
                      <Input aria-label="Quantity" inputMode="numeric" value={v.quantity} placeholder="Qty" aria-invalid={Boolean(errors[`g${gi}v${vi}q`]) || undefined} onChange={(e) => setValue(gi, vi, { quantity: e.target.value })} />
                    ) : (
                      <Input aria-label="SKU suffix" value={v.skuSuffix} maxLength={32} placeholder="SKU end" onChange={(e) => setValue(gi, vi, { skuSuffix: e.target.value })} />
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button variant="soft" size="sm" disabled={g.values.length >= LIMITS.valuesPerGroup} onClick={() => setGroup(gi, { values: [...g.values, emptyValue()] })}>
                <Plus className="size-4" aria-hidden="true" /> Add option
              </Button>
              <span className="flex items-center gap-1 text-sm">
                <span id={`req-${g.key}`}>Shopper must choose</span>
                <Switch checked={g.required} onCheckedChange={(c) => setGroup(gi, { required: c })} aria-labelledby={`req-${g.key}`} />
              </span>
            </div>
          </fieldset>
        );
      })}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" disabled={disabled || groups.length >= LIMITS.groups} onClick={() => onChange([...groups, emptyGroup()])}>
          <Plus className="size-4" aria-hidden="true" /> Add variation
        </Button>
        {range ? (
          <p className="text-sm text-muted-foreground" aria-live="polite">
            Shoppers see <strong className="text-foreground">{range.min === range.max ? formatNaira(range.min) : `${formatNaira(range.min)} – ${formatNaira(range.max)}`}</strong>
          </p>
        ) : null}
      </div>
    </div>
  );
}

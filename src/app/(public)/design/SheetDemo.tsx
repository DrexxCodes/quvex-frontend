'use client';

import { useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';

const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export function SheetDemo() {
  const [open, setOpen] = useState(false);
  const [locked, setLocked] = useState(false);
  const [size, setSize] = useState('M');
  const [qty, setQty] = useState(1);

  return (
    <div className="flex flex-wrap gap-3">
      <Button onClick={() => setOpen(true)}>Open variation sheet</Button>
      <Button variant="outline" onClick={() => setLocked(true)}>
        Open non-dismissible sheet
      </Button>

      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Men's Pullover Hoodie"
        description="Pick a size and quantity."
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setOpen(false)}>
              Add to cart
            </Button>
            <Button className="flex-1" onClick={() => setOpen(false)}>
              Buy now
            </Button>
          </div>
        }
      >
        <p className="text-sm font-medium">Size</p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Size">
          {sizes.map((s) => (
            <Chip key={s} selected={s === size} onClick={() => setSize(s)}>
              {s}
            </Chip>
          ))}
        </div>
        <p className="mt-5 text-sm font-medium">Quantity</p>
        <div className="mt-2 inline-flex items-center gap-3 rounded-full border border-border p-1">
          <Button variant="secondary" size="icon" aria-label="Decrease" onClick={() => setQty((q) => Math.max(1, q - 1))}>
            −
          </Button>
          <span className="w-6 text-center tabular-nums" aria-live="polite">
            {qty}
          </span>
          <Button variant="secondary" size="icon" aria-label="Increase" onClick={() => setQty((q) => q + 1)}>
            +
          </Button>
        </div>
        <div className="mt-6 space-y-2 text-sm text-muted-foreground">
          {Array.from({ length: 8 }, (_, i) => (
            <p key={i}>The body scrolls inside the sheet while the header and footer stay put. Drag the handle down, press Escape or tap outside to close.</p>
          ))}
        </div>
      </Sheet>

      <Sheet
        open={locked}
        onOpenChange={setLocked}
        title="Processing payment"
        description="This sheet cannot be dismissed until the work finishes."
        dismissible={false}
        size="sm"
        footer={<Button className="w-full" onClick={() => setLocked(false)}>Done</Button>}
      >
        <p className="text-sm text-muted-foreground">Use this mode while a payment or withdrawal is in flight.</p>
      </Sheet>
    </div>
  );
}

'use client';

// One row of the gift packing picker: label, price per pack and a −/+ stepper
// with a typeable count, so "5 with box" is one tap on the number, not five.

import { Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MAX_GIFT_PACKS } from '@/lib/config/pricing';

export function GiftPackStepper({
  label,
  price,
  qty,
  disabled,
  onChange,
}: {
  label: string;
  price: number;
  qty: number;
  disabled?: boolean;
  onChange: (qty: number) => void;
}) {
  const active = qty > 0;
  return (
    <div
      className={`flex items-center justify-between gap-2 rounded-md px-2 py-1.5 transition-colors ${
        active ? 'bg-brand-green/10 ring-1 ring-brand-green/40' : 'bg-card'
      }`}
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold leading-tight">{label}</p>
        <p className="text-[11px] text-muted-foreground">₹{price} per pack</p>
      </div>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          size="icon"
          variant="outline"
          className="h-8 w-8"
          aria-label={`One less ${label.toLowerCase()} pack`}
          disabled={disabled || qty === 0}
          onClick={() => onChange(qty - 1)}
        >
          <Minus className="h-3.5 w-3.5" />
        </Button>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={MAX_GIFT_PACKS}
          aria-label={`${label} packs`}
          value={qty}
          disabled={disabled}
          onFocus={(e) => e.target.select()}
          onChange={(e) => onChange(parseInt(e.target.value, 10) || 0)}
          className="h-8 w-11 rounded-md border bg-background text-center text-sm font-bold tabular-nums [appearance:textfield] focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 [&::-webkit-inner-spin-button]:appearance-none"
        />
        <Button
          type="button"
          size="icon"
          variant="outline"
          className={`h-8 w-8 ${active ? 'border-brand-green bg-brand-green text-white hover:bg-brand-green/90 hover:text-white' : ''}`}
          aria-label={`One more ${label.toLowerCase()} pack`}
          disabled={disabled || qty >= MAX_GIFT_PACKS}
          onClick={() => onChange(qty + 1)}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

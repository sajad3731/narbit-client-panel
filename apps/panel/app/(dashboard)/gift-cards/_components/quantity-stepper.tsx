"use client";

import React, { useState } from "react";
import { cn } from "@narbit/uikit";
import { Minus, Plus } from "lucide-react";

const STEP_BUTTON_CLASS =
  "flex size-9 touch-manipulation items-center justify-center rounded-lg text-primary transition-[color,background-color,transform] duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-90 disabled:text-muted-foreground/40 disabled:hover:bg-transparent disabled:active:scale-100 motion-reduce:transition-none motion-reduce:active:scale-100";

/**
 * A count that rolls like a counter wheel: a higher number comes up from
 * below and pushes the old one out the top, a lower one the other way. The
 * direction says which way the value went before the digits are read.
 */
function RollingCount({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [rising, setRising] = useState(true);
  // A new value arrived: keep the old one on screen long enough to roll out
  // (render-time adjustment, no effect).
  if (value !== shown) {
    setLeaving(shown);
    setRising(value > shown);
    setShown(value);
  }
  return (
    <span className="relative block overflow-hidden">
      {leaving !== null && (
        <span
          key={`out-${leaving}`}
          aria-hidden="true"
          onAnimationEnd={() => setLeaving(null)}
          className={cn(
            "absolute inset-0 animate-out duration-200 ease-in fade-out-0 fill-mode-forwards motion-reduce:hidden",
            rising ? "slide-out-to-top-4" : "slide-out-to-bottom-4"
          )}
        >
          {leaving.toLocaleString("fa-IR")}
        </span>
      )}
      <span
        key={shown}
        className={cn(
          "block motion-safe:animate-in motion-safe:duration-200 motion-safe:ease-out motion-safe:fade-in-0",
          rising
            ? "motion-safe:slide-in-from-bottom-4"
            : "motion-safe:slide-in-from-top-4"
        )}
      >
        {shown.toLocaleString("fa-IR")}
      </span>
    </span>
  );
}

export function QuantityStepper({
  value,
  onChange,
  max,
}: {
  value: number;
  onChange: (value: number) => void;
  max: number;
}) {
  return (
    <div className="flex w-full items-center justify-between">
      <span
        id="gift-card-qty-label"
        className="text-sm font-bold text-primary lg:text-base"
      >
        تعداد
      </span>
      <div
        role="group"
        aria-labelledby="gift-card-qty-label"
        className="flex items-center gap-2 rounded-xl border border-muted px-2 py-0.5 lg:p-2"
      >
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label="افزایش تعداد"
          id="gift-card-qty-increase"
          data-attr="gift-card-qty-increase"
          className={STEP_BUTTON_CLASS}
        >
          <Plus aria-hidden="true" className="size-[18px] lg:size-5" />
        </button>
        <output
          aria-live="polite"
          className="min-w-6 text-center text-base font-bold text-primary tabular-nums lg:text-lg"
        >
          <RollingCount value={value} />
        </output>
        <button
          type="button"
          onClick={() => onChange(Math.max(1, value - 1))}
          disabled={value <= 1}
          aria-label="کاهش تعداد"
          id="gift-card-qty-decrease"
          data-attr="gift-card-qty-decrease"
          className={STEP_BUTTON_CLASS}
        >
          <Minus aria-hidden="true" className="size-[18px] lg:size-5" />
        </button>
      </div>
    </div>
  );
}

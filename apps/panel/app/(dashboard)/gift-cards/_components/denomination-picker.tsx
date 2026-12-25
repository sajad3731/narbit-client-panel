"use client";

import React from "react";
import { cn } from "@narbit/uikit";
import type { GiftCardDenominationDTO } from "@narbit/data/gift-card";
import { formatFaceValue } from "../_lib/format";

interface DenominationPickerProps {
  denominations: GiftCardDenominationDTO[];
  currency: string;
  /** Selected `gift_card_denomination_uuid`. */
  value: string;
  onChange: (value: string) => void;
}

/** Face values the catalogue offers; only these can be ordered. */
export function DenominationPicker({
  denominations,
  currency,
  value,
  onChange,
}: DenominationPickerProps) {
  return (
    <fieldset className="w-full">
      <legend className="mb-2 text-sm font-bold text-primary lg:mb-4 lg:text-base">
        مبلغ کارت
      </legend>
      <div
        role="radiogroup"
        aria-label="مبلغ کارت"
        className="grid grid-cols-3 gap-2 lg:gap-4"
      >
        {denominations.map((d) => {
          const selected = value === d.gift_card_denomination_uuid;
          return (
            <button
              key={d.gift_card_denomination_uuid}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(d.gift_card_denomination_uuid)}
              id={`gift-card-amount-${d.gift_card_denomination_uuid}`}
              data-attr="gift-card-amount-chip"
              className={cn(
                "flex h-12 touch-manipulation items-center justify-center rounded-xl px-2 text-base font-bold text-primary transition-[color,background-color,border-color,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.97] motion-reduce:transition-none lg:h-14 lg:text-lg",
                selected
                  ? "border-2 border-[#ff5c00] bg-[rgba(255,92,0,0.08)]"
                  : "border border-muted bg-background hover:border-muted-foreground/40"
              )}
            >
              <span dir="ltr" className="truncate">
                {formatFaceValue(d.face_value, currency)}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

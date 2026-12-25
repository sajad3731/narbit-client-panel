"use client";

import React from "react";
import { cn } from "@narbit/uikit";
import type { GiftCardCategoryType } from "@narbit/data/gift-card";

export interface CategoryChip {
  /** `null` is "all". */
  id: GiftCardCategoryType | null;
  label: string;
  count: number;
}

interface CategoryChipsProps {
  chips: CategoryChip[];
  value: GiftCardCategoryType | null;
  onChange: (value: GiftCardCategoryType | null) => void;
}

/** Category filter; each chip carries how many brands it holds. */
export function CategoryChips({ chips, value, onChange }: CategoryChipsProps) {
  return (
    <div
      role="radiogroup"
      aria-label="دسته‌بندی"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0"
    >
      {chips.map(({ id, label, count }) => {
        const active = value === id;
        return (
          <button
            key={id ?? "all"}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(id)}
            id={`gift-card-category-${id ?? "all"}`}
            data-attr="gift-card-category-chip"
            className={cn(
              "flex shrink-0 touch-manipulation items-center justify-center gap-1.5 rounded-[10px] border px-4 py-2 text-xs font-medium whitespace-nowrap transition-[color,background-color,border-color,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.97] motion-reduce:transition-none lg:h-10 lg:min-w-20 lg:rounded-lg lg:px-4 lg:text-sm",
              active
                ? "border-[#ff5c00] bg-[rgba(255,92,0,0.08)] text-[#ff5c00] lg:border-border lg:bg-background"
                : "border-muted text-muted-foreground hover:bg-muted/60 lg:border-border lg:text-primary"
            )}
          >
            {label}
            {/* The count is a detail of the label, not part of its name. */}
            <span className="text-[11px] tabular-nums opacity-60 lg:text-xs">
              ({count.toLocaleString("fa-IR")})
            </span>
          </button>
        );
      })}
    </div>
  );
}

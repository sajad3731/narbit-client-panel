"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@narbit/uikit";
import { Plus } from "lucide-react";
import type { VirtualCard } from "@narbit/data/card";
import { useBalanceVisibility } from "@/lib/balance-visibility";
import { CardMini } from "./card-visual";
import { formatUsd } from "../_lib/format";

interface CardSwitcherProps {
  cards: VirtualCard[];
  selectedUuid: string;
  onSelect: (uuid: string) => void;
  /** False once the user holds every product. */
  canAddMore: boolean;
}

/**
 * Horizontal rail of the user's cards (one per product) plus an "add" tile.
 * Tabs semantics: the selected card drives the panel below.
 */
export function CardSwitcher({
  cards,
  selectedUuid,
  onSelect,
  canAddMore,
}: CardSwitcherProps) {
  const isVisible = useBalanceVisibility((s) => s.isBalanceVisible);

  return (
    <div
      role="tablist"
      aria-label="کارت‌های من"
      className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
    >
      {cards.map((card) => {
        const selected = card.uuid === selectedUuid;
        return (
          <button
            key={card.uuid}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onSelect(card.uuid)}
            id={`card-switcher-${card.productId}`}
            className={cn(
              "flex shrink-0 snap-start items-center gap-3 rounded-2xl border-2 py-2 ps-2 pe-4 text-right transition-colors",
              selected
                ? "border-orange-500 bg-background"
                : "border-transparent bg-primary-foreground hover:border-border lg:bg-background"
            )}
          >
            <CardMini
              network={card.network}
              theme={card.theme}
              last4={card.last4}
              frozen={card.status === "FROZEN"}
              className="w-14"
            />
            <span className="flex flex-col gap-0.5">
              <span
                dir="ltr"
                className="text-right text-xs font-bold whitespace-nowrap text-foreground"
              >
                {card.productName}
              </span>
              <span
                dir="ltr"
                className="text-right text-[11px] text-muted-foreground tabular-nums"
              >
                {isVisible ? `$${formatUsd(card.balanceUsd)}` : "*****"}
              </span>
            </span>
          </button>
        );
      })}

      {canAddMore && (
        <Link
          href="/card/issue"
          className="flex shrink-0 snap-start items-center gap-2 rounded-2xl border-2 border-dashed border-border px-4 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-orange-500 hover:text-orange-600"
          id="card-switcher-add"
          data-attr="card-switcher-add"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-muted">
            <Plus className="size-4" />
          </span>
          کارت جدید
        </Link>
      )}
    </div>
  );
}

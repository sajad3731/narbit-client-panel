"use client";

import React, { useState } from "react";
import { cn, Skeleton } from "@narbit/uikit";
import { Check, Sparkles } from "lucide-react";
import type { CardNetwork, CardProduct } from "@narbit/data/card";
import { CardVisual, faceFromProduct } from "./card-visual";
import { formatUsd, formatUsdt } from "../_lib/format";

type NetworkFilter = "ALL" | CardNetwork;

const FILTERS: Array<{ key: NetworkFilter; label: string }> = [
  { key: "ALL", label: "همه" },
  { key: "VISA", label: "ویزا" },
  { key: "MASTERCARD", label: "مسترکارت" },
];

/** `10000` → `10K` for compact stat chips. */
function compactUsd(value: string): string {
  const n = Number(value);
  return n >= 1000
    ? `${formatUsd(n / 1000).replace(/\.00$/, "")}K`
    : formatUsd(n);
}

interface ProductTileProps {
  product: CardProduct;
  selected: boolean;
  owned: boolean;
  onSelect?: () => void;
}

function ProductTile({ product, selected, owned, onSelect }: ProductTileProps) {
  const interactive = Boolean(onSelect) && !owned;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-disabled={owned}
      disabled={!interactive}
      onClick={onSelect}
      id={`card-product-${product.id}`}
      data-attr={`card-product-${product.id}`}
      className={cn(
        "group relative flex flex-col gap-3 rounded-2xl border-2 bg-background p-3 text-right transition-all",
        selected
          ? "border-orange-500 shadow-[0_8px_30px_-12px_rgba(234,88,12,0.45)]"
          : "border-transparent bg-primary-foreground lg:bg-background",
        interactive && !selected && "hover:border-border",
        owned && "opacity-55"
      )}
    >
      <div className="relative">
        <CardVisual
          face={faceFromProduct(product)}
          interactive={false}
          className="transition-transform duration-300 group-hover:-translate-y-0.5"
        />
        {selected && (
          <span className="absolute -top-1.5 -left-1.5 flex size-6 items-center justify-center rounded-full bg-orange-500 text-white shadow">
            <Check className="size-4" strokeWidth={3} />
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1 px-1">
        <div className="flex items-center justify-between gap-2">
          <span dir="ltr" className="text-sm font-bold text-foreground">
            {product.name}
          </span>
          {owned ? (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
              صادر شده
            </span>
          ) : product.recommended ? (
            <span className="flex items-center gap-0.5 rounded-full bg-orange-500/10 px-2 py-0.5 text-[10px] font-bold text-orange-600">
              <Sparkles className="size-3" />
              محبوب
            </span>
          ) : null}
        </div>
        <span className="text-xs leading-5 text-muted-foreground">
          {product.bestForFa}
        </span>
      </div>

      <dl className="grid grid-cols-3 gap-1 px-1 text-center">
        {[
          ["هر تراکنش", `$${compactUsd(product.limits.perTransactionUsd)}`],
          ["ماهانه", `$${compactUsd(product.limits.monthlyUsd)}`],
          ["صدور", `${formatUsdt(product.issueFeeUsdt)} USDT`],
        ].map(([label, value]) => (
          <div
            key={label}
            className="flex flex-col gap-0.5 rounded-lg bg-muted/60 py-1.5"
          >
            <dt className="text-[10px] text-muted-foreground">{label}</dt>
            <dd dir="ltr" className="text-[11px] font-bold text-foreground">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </button>
  );
}

interface ProductPickerProps {
  products: CardProduct[] | undefined;
  isLoading?: boolean;
  /** Product ids the user already holds — shown but not selectable. */
  ownedIds?: ReadonlySet<string>;
  selectedId?: string | null;
  onSelect?: (productId: string) => void;
  /** Layout density: `grid` for the wizard, `rail` for horizontal scroll. */
  layout?: "grid" | "rail";
}

export function ProductPicker({
  products,
  isLoading,
  ownedIds,
  selectedId,
  onSelect,
  layout = "grid",
}: ProductPickerProps) {
  const [filter, setFilter] = useState<NetworkFilter>("ALL");
  const visible = (products ?? []).filter(
    (p) => filter === "ALL" || p.network === filter
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2" role="tablist" aria-label="فیلتر شبکه‌ی کارت">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            role="tab"
            aria-selected={filter === f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              filter === f.key
                ? "border-foreground bg-foreground text-background"
                : "border-border text-muted-foreground hover:bg-muted"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div
        role="radiogroup"
        aria-label="نوع کارت"
        className={cn(
          layout === "grid"
            ? "grid grid-cols-1 gap-3 sm:grid-cols-2"
            : "-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&>*]:w-[240px] [&>*]:shrink-0 [&>*]:snap-start"
        )}
      >
        {isLoading && !products
          ? Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-[260px] rounded-2xl" />
            ))
          : visible.map((p) => (
              <ProductTile
                key={p.id}
                product={p}
                selected={selectedId === p.id}
                owned={ownedIds?.has(p.id) ?? false}
                onSelect={onSelect ? () => onSelect(p.id) : undefined}
              />
            ))}
      </div>
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { cn, Skeleton, GiftCardVisual } from "@narbit/uikit";
import { ShoppingBag } from "lucide-react";
import type { GiftCardBrandDTO } from "@narbit/data/gift-card";
import { formatFaceValue, formatUsdtFrom } from "../_lib/format";
import { flagSrc } from "./flag-circle";

interface BrandTileProps {
  brand: GiftCardBrandDTO;
  region: string;
  className?: string;
}

/** `خرید گیفت کارت اپل Apple`; a Persian name that is already Latin stands alone. */
function tileTitle(brand: GiftCardBrandDTO): string {
  const latinAlready = /[A-Za-z]/.test(brand.name_fa);
  return `خرید گیفت کارت ${brand.name_fa}${latinAlready ? "" : ` ${brand.name}`}`;
}

/**
 * One brand in the catalogue. The whole tile is the link; "مشاهده و خرید" is
 * its visible affordance on desktop, not a second control.
 */
export function BrandTile({ brand, region, className }: BrandTileProps) {
  // The starting values are for the country the list was asked for; a brand
  // answered for another country keeps its face free of a wrong amount.
  const sameCountry = !brand.country_code || brand.country_code === region;
  const fromFace =
    sameCountry && brand.min_face_value && brand.currency_code
      ? `${formatFaceValue(brand.min_face_value, brand.currency_code)}+`
      : undefined;
  const fromPrice =
    sameCountry && brand.min_price_usdt
      ? `${formatUsdtFrom(brand.min_price_usdt)} USDT`
      : undefined;
  return (
    <Link
      href={`/gift-cards/${brand.gift_card_brand_uuid}?region=${region}`}
      className={cn(
        "group flex flex-col gap-1 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring lg:gap-6 lg:rounded-xl lg:border lg:border-muted lg:bg-primary-foreground lg:p-4",
        className
      )}
      id={`gift-card-brand-${brand.gift_card_brand_uuid}`}
      data-attr="gift-card-brand-tile"
    >
      <GiftCardVisual
        brandId={brand.slug}
        brandName={brand.name}
        flagSrc={flagSrc(region)}
        regionCode={region}
        amount={fromFace}
        interactive
        // The face carries the amount on mobile only; desktop prints the price
        // under the title instead.
        className="lg:[&_.gcv-amount]:invisible"
      />
      <div className="flex flex-col gap-1 lg:gap-4">
        <span className="text-[13px] font-medium text-primary lg:truncate lg:text-base lg:leading-6 lg:font-semibold lg:text-foreground">
          {tileTitle(brand)}
        </span>
        {fromPrice && (
          <span className="text-[11px] text-muted-foreground lg:hidden">
            شروع قیمت از{" "}
            <span dir="ltr" className="gc-latin">
              {fromPrice}
            </span>
          </span>
        )}
        <span aria-hidden className="hidden h-px w-full bg-muted lg:block" />
        <span className="hidden items-start justify-between gap-2 lg:flex">
          {/* Empty without a price, so the button keeps its edge. */}
          <span className="flex min-w-0 flex-col gap-1">
            {fromPrice && (
              <>
                <span className="text-xs leading-4 text-primary opacity-80">
                  شروع قیمت از
                </span>
                <span
                  dir="ltr"
                  className="gc-latin truncate text-right text-base leading-5 font-bold text-foreground"
                >
                  {fromPrice}
                </span>
              </>
            )}
          </span>
          <span className="flex h-10 min-w-20 items-center justify-center gap-1.5 rounded-lg border border-border px-4 text-sm font-medium text-primary transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground motion-reduce:transition-none">
            <ShoppingBag aria-hidden="true" className="size-4" />
            مشاهده و خرید
          </span>
        </span>
      </div>
    </Link>
  );
}

export function BrandTileSkeleton() {
  return (
    <div
      className="flex flex-col gap-2 lg:gap-6 lg:rounded-xl lg:border lg:border-muted lg:p-4"
      aria-hidden
    >
      <Skeleton className="aspect-[480/290] w-full rounded-xl" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2 lg:hidden" />
      <div className="hidden items-center justify-between lg:flex">
        <Skeleton className="h-9 w-20" />
        <Skeleton className="h-10 w-32" />
      </div>
    </div>
  );
}

export function BrandGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">{children}</div>
  );
}

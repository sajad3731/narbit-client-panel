"use client";

import React, { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  cn,
  GiftCardVisual,
} from "@narbit/uikit";
import type { GiftCardRegion } from "@narbit/data/gift-card";
import { AnnouncementMarkdown } from "@/components/announcements/announcement-markdown";
import {
  DESKTOP_QUERY,
  useMediaQuery,
} from "../../history/_lib/use-media-query";
import { FlagCircle, flagSrc } from "./flag-circle";

interface ProductInfoProps {
  /** Key of the card art: the brand's slug (see `giftCardArtId`). */
  artId: string;
  /** Latin brand name, printed next to the region. */
  brandName: string;
  /** Persian brand name for the heading; the Latin one stands in without it. */
  brandNameFa?: string;
  region: GiftCardRegion | undefined;
  /** Formatted face value shown on the card (`$25`). */
  amount?: string;
  /** One or two sentences on what the card is for; plain text. */
  description?: string | null;
  /** Order pages on mobile print their own heading: card face only there. */
  faceOnlyOnMobile?: boolean;
  className?: string;
}

/**
 * The product side of the brand and order pages: card face, name and region,
 * and what the buyer gets.
 */
export function ProductInfo({
  artId,
  brandName,
  brandNameFa,
  region,
  amount,
  description,
  faceOnlyOnMobile = false,
  className,
}: ProductInfoProps) {
  const details = faceOnlyOnMobile ? "hidden lg:flex" : "flex";
  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <GiftCardVisual
        brandId={artId}
        brandName={brandName}
        flag={region?.flag}
        flagSrc={flagSrc(region?.code)}
        regionCode={region?.code}
        amount={amount}
        size="lg"
        className="lg:max-w-[480px]"
      />

      <div className={cn(details, "min-w-0 flex-col gap-1")}>
        <h1 className="text-lg font-bold text-primary lg:text-[28px]">
          گیفت کارت {brandNameFa ?? brandName}
        </h1>
        <p className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground lg:gap-2 lg:text-base">
          {region && (
            <FlagCircle code={region.code} fallback={region.flag} size={16} />
          )}
          {region && (
            <span>
              {region.nameFa} <span dir="ltr">({region.currency})</span>
            </span>
          )}
          {region && <span aria-hidden>·</span>}
          <span dir="ltr">{brandName}</span>
        </p>
      </div>

      {description?.trim() && (
        <p
          className={cn(
            details,
            "text-[13px] leading-6 text-pretty text-primary lg:text-base lg:leading-7"
          )}
        >
          {description.trim()}
        </p>
      )}
    </div>
  );
}

/**
 * How to redeem the code: the admin's Markdown, rendered as written (the admin
 * numbers the steps). Renders nothing without instructions.
 */
export function RedeemSteps({
  instructions,
  className,
}: {
  instructions: string;
  className?: string;
}) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  // Open on desktop, closed on mobile (and before the client can tell),
  // until the user toggles it.
  const [picked, setPicked] = useState<string | null>(null);
  if (!instructions) return null;
  return (
    <Accordion
      type="single"
      collapsible
      value={picked ?? (isDesktop ? "redeem" : "")}
      onValueChange={setPicked}
      className={cn(
        "rounded-2xl bg-primary-foreground p-4 lg:bg-background lg:p-6",
        className
      )}
    >
      <AccordionItem value="redeem" className="border-b-0">
        <AccordionTrigger className="py-0 text-sm font-bold text-primary hover:no-underline lg:text-base">
          روش استفاده از کد
        </AccordionTrigger>
        <AccordionContent className="pt-4 pb-0 lg:pt-6">
          <AnnouncementMarkdown
            source={instructions}
            className="space-y-4 text-xs leading-6 text-muted-foreground lg:text-sm lg:leading-7 [&_li+li]:mt-4 [&_ol]:list-none [&_ol]:ps-0"
          />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { Button, Skeleton } from "@narbit/uikit";
import { ChevronLeft, Plus } from "lucide-react";
import { decimalize } from "@narbit/utils";
import { useCards } from "@narbit/data/card";
import { useProfileUser } from "@/components/profile";
import { FeatureGate } from "@/components/features";
import { useBalanceVisibility } from "@/lib/balance-visibility";
import { CardMini } from "@/app/(dashboard)/card/_components/card-visual";
import { formatUsd } from "@/app/(dashboard)/card/_lib/format";

/**
 * Dashboard entry to virtual cards: a promo before the first card, then a
 * fanned stack of the user's cards with their combined balance.
 * Gated on the VIRTUAL_CARD feature.
 */
function VirtualCardWidgetInner() {
  const { userUuid } = useProfileUser();
  const cardsQ = useCards(userUuid);
  const isVisible = useBalanceVisibility((s) => s.isBalanceVisible);

  if (cardsQ.isLoading) {
    return <Skeleton className="h-[88px] w-full rounded-2xl" />;
  }

  const cards = cardsQ.data ?? [];

  if (!cards.length) {
    return (
      <Link
        href="/card"
        className="group relative flex items-center gap-4 overflow-hidden rounded-2xl bg-neutral-950 p-4 text-white transition-transform active:scale-[0.99]"
        id="home-virtual-card-promo"
        data-attr="home-virtual-card-promo"
      >
        <div
          aria-hidden
          className="absolute -bottom-16 -left-10 size-48 rounded-full bg-orange-600/50 blur-3xl"
        />
        <div className="relative h-12 w-24 shrink-0">
          <CardMini
            theme="mc-world"
            network="MASTERCARD"
            className="absolute top-0 left-0 w-16 -rotate-12 transition-transform group-hover:-rotate-6"
          />
          <CardMini
            theme="business"
            className="absolute top-1 left-6 w-16 rotate-6 transition-transform group-hover:rotate-0"
          />
        </div>
        <div className="relative flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-sm font-bold">کارت‌های مجازی ناربیت</span>
          <span className="text-xs text-white/60">
            ویزا و مسترکارت، شارژ با تتر.
          </span>
        </div>
        <span className="relative flex shrink-0 items-center gap-0.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-neutral-950">
          انتخاب
          <ChevronLeft className="size-3.5" />
        </span>
      </Link>
    );
  }

  const total = cards.reduce((acc, c) => acc.add(c.balanceUsd), decimalize(0));
  const chargeTarget = cards.find((c) => c.status === "ACTIVE") ?? cards[0];

  return (
    <div className="flex items-center gap-4 rounded-2xl bg-primary-foreground p-4 lg:bg-background">
      <Link
        href="/card"
        className="flex min-w-0 flex-1 items-center gap-4"
        id="home-virtual-card-open"
      >
        <div
          className="relative h-12 shrink-0"
          style={{ width: `${56 + (Math.min(cards.length, 3) - 1) * 14}px` }}
        >
          {cards.slice(0, 3).map((c, i) => (
            <CardMini
              key={c.uuid}
              network={c.network}
              theme={c.theme}
              last4={i === 0 ? c.last4 : undefined}
              frozen={c.status === "FROZEN"}
              className="absolute top-0 w-14 shadow-md"
              // Newest on top, older ones peek out to the left.
              style={{ left: `${i * 14}px`, zIndex: 3 - i }}
            />
          ))}
        </div>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-xs text-muted-foreground">
            {cards.length.toLocaleString("fa-IR")} کارت مجازی
          </span>
          <span
            dir="ltr"
            className="text-right text-lg font-black text-foreground tabular-nums"
          >
            {isVisible ? `$${formatUsd(total.toFixed(2))}` : "*****"}
          </span>
        </div>
      </Link>
      {chargeTarget.status === "ACTIVE" && (
        <Button
          asChild
          size="sm"
          className="shrink-0 gap-1 bg-orange-600 text-white hover:bg-orange-600/90"
        >
          <Link
            href={`/card/charge?card=${chargeTarget.uuid}`}
            id="home-virtual-card-charge"
          >
            <Plus className="size-4" />
            شارژ
          </Link>
        </Button>
      )}
    </div>
  );
}

export default function VirtualCardWidget() {
  return (
    <FeatureGate feature="VIRTUAL_CARD">
      {({ displayType }) =>
        displayType === "VISIBLE" ? <VirtualCardWidgetInner /> : null
      }
    </FeatureGate>
  );
}

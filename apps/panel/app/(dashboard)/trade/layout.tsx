"use client";

/**
 * Trade Layout
 * Gates all trade routes (simple trade form, history, detail) on the TRADE
 * feature toggle. The simple-trade page itself additionally guards
 * TRADE_SIMPLE; the history/detail pages keep their own content.
 */

import React from "react";
import { FeatureGuard } from "@/components/features";
import { TradePageSkeleton } from "./_components/trade-skeletons";

export default function TradeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FeatureGuard feature="TRADE" fallback={<TradePageSkeleton />}>
      {children}
    </FeatureGuard>
  );
}

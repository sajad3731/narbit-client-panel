"use client";

/**
 * Gift cards layout
 * Gates the store on the GIFT_CARD feature toggle. Buying is gated separately
 * inside the brand page, on GIFT_CARD_BUY and on KYC level ONE, so the
 * catalogue stays browsable.
 */

import React from "react";
import { FeatureGuard } from "@/components/features";

export default function GiftCardsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <FeatureGuard feature="GIFT_CARD">{children}</FeatureGuard>;
}

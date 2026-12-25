"use client";

/**
 * Visa card layout
 * Gates every card route on the VIRTUAL_CARD feature toggle, which is off in
 * v1 (the APIs do not exist yet). issue/ and charge/ add their own guards
 * (VIRTUAL_CARD_ISSUE / VIRTUAL_CARD_TOPUP).
 */

import React from "react";
import { FeatureGuard } from "@/components/features";

export default function CardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <FeatureGuard feature="VIRTUAL_CARD">{children}</FeatureGuard>;
}

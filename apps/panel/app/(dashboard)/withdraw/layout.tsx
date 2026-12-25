"use client";

/**
 * Withdraw Layout
 * Gates all withdraw routes on the WITHDRAWAL feature toggle. Sub-routes add
 * their own guards (withdraw/fiat → WITHDRAWAL_FIAT); the backend
 * pre-aggregates parent states, so each guard reads only its own key.
 */

import React from "react";
import { FeatureGuard } from "@/components/features";

export default function WithdrawLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <FeatureGuard feature="WITHDRAWAL">{children}</FeatureGuard>;
}

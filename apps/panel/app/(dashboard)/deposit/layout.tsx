"use client";

/**
 * Deposit Layout
 * Gates all deposit routes on the DEPOSIT feature toggle. Sub-routes add
 * their own, more specific guards (deposit/fiat → DEPOSIT_FIAT, …); the
 * backend pre-aggregates parent states, so each guard reads only its own key.
 * Browser Back always exits to /wallet (DepositBackGuard); the in-app back
 * button follows the back stack.
 */

import React from "react";
import { FeatureGuard } from "@/components/features";
import { DepositBackGuard } from "@/components/deposit/deposit-back-guard";

export default function DepositLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FeatureGuard feature="DEPOSIT">
      <DepositBackGuard>{children}</DepositBackGuard>
    </FeatureGuard>
  );
}

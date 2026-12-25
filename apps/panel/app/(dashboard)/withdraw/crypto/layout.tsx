/**
 * Crypto Withdraw Layout
 * Gates the crypto withdraw routes on the WITHDRAWAL_CRYPTO feature toggle
 * (the parent withdraw/layout.tsx guards WITHDRAWAL).
 *
 * Server component. `FeatureGuard` and `WithdrawRestrictionGuard` are the
 * client pieces here — they are imported as client boundaries and the (still
 * server-rendered) children are passed as a slot, so the layout itself never
 * ships to the browser. `WithdrawRestrictionGuard` auto-opens the withdraw
 * restriction sheet when the user is restricted.
 */

import React from "react";
import { FeatureGuard } from "@/components/features";
import { WithdrawRestrictionGuard } from "./_components/withdraw-restriction-guard";

export default function WithdrawCryptoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FeatureGuard feature="WITHDRAWAL_CRYPTO">
      {children}
      <WithdrawRestrictionGuard />
    </FeatureGuard>
  );
}

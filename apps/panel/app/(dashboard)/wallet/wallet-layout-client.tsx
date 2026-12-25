"use client";

import React from "react";
import { FeatureGuard } from "@/components/features";
import { WalletLoadingShell } from "./_components/wallet-loading-shell";

export function WalletLayoutClient({
  children,
}: {
  children: React.ReactNode;
  /** @deprecated Kept for layout call-site compat; loading shell always uses skeleton. */
  accountsEmpty?: boolean | null;
}) {
  return (
    <FeatureGuard
      feature="WALLET"
      // Shown while the features query is still pending. Always skeleton —
      // never Empty — so funded wallets do not flash empty.
      fallback={<WalletLoadingShell assetsContent="skeleton" />}
    >
      {children}
    </FeatureGuard>
  );
}

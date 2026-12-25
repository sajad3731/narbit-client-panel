/**
 * Crypto Deposit Layout
 * Server component. `FeatureGuard` is the only client piece here — it is
 * imported as a client boundary and receives the (still server-rendered)
 * children as a slot, so the layout itself never ships to the browser.
 */

import React from "react";
import { FeatureGuard } from "@/components/features";

export default function DepositCryptoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <FeatureGuard feature="DEPOSIT_CRYPTO">{children}</FeatureGuard>;
}

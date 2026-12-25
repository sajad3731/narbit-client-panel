/**
 * Wallet Layout
 * Gates the wallet route on the WALLET feature toggle. PnL widgets inside the
 * page are gated by FeatureGate on WALLET_PNL (not a route guard — PnL is not
 * a standalone route).
 *
 * Features resolve in the client query. Prefetching them in this layout runs
 * through React Query, which stamps the result with the current time and
 * blocks the prerender.
 */

import React from "react";
import { WalletLayoutClient } from "./wallet-layout-client";

export default function WalletLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <WalletLayoutClient>{children}</WalletLayoutClient>;
}

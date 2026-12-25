"use client";

import dynamic from "next/dynamic";

/**
 * The wallet-address step pulls in the QR renderer and four modals. It is
 * loaded on demand, and `preloadWalletAddressStep` lets the network step warm
 * the chunk on hover/focus of its CTA so the fetch overlaps the address
 * request instead of queueing behind it.
 */
const importWalletAddressStep = () => import("./WalletAddressStep");

export const WalletAddressStep = dynamic(importWalletAddressStep, {
  ssr: false,
});

export function preloadWalletAddressStep(): void {
  void importWalletAddressStep();
}

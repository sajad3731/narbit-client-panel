"use client";

import React from "react";
import dynamic from "next/dynamic";
import { WithdrawDetailSkeleton } from "./WithdrawFlowSkeleton";

/**
 * The withdraw-detail step pulls in the pickers and the confirm/OTP modals.
 * It is loaded on demand, and `preloadWithdrawDetail` lets the network step
 * warm the chunk on hover/focus of its CTA.
 */
const importWithdrawDetail = () => import("./WithdrawDetail");

export const WithdrawDetail = dynamic(importWithdrawDetail, {
  ssr: false,
  // Same footprint as the form, so the chunk landing does not shift layout.
  loading: () => React.createElement(WithdrawDetailSkeleton),
});

export function preloadWithdrawDetail(): void {
  void importWithdrawDetail();
}

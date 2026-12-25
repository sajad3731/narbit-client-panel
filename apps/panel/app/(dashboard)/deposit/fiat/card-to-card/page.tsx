"use client";

import React from "react";
import { DepositFlowPage } from "../_components/deposit-flow-page";
import { CARD_TO_CARD_TRANSFER_TYPES } from "../_data/platform-account";
import { FeatureGuard } from "@/components/features";

export default function CardToCardDepositPage() {
  // Parent layouts guard DEPOSIT and DEPOSIT_FIAT.
  return (
    <FeatureGuard feature="DEPOSIT_FIAT_CARD">
      <DepositFlowPage
        flowKind="card-to-card"
        transferMethodTypes={[...CARD_TO_CARD_TRANSFER_TYPES]}
        destinationVariant="card"
      />
    </FeatureGuard>
  );
}

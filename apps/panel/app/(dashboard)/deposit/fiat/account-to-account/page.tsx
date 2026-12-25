"use client";

import React from "react";
import { DepositFlowPage } from "../_components/deposit-flow-page";
import { ACCOUNT_TO_ACCOUNT_TRANSFER_TYPES } from "../_data/platform-account";
import { FeatureGuard } from "@/components/features";

export default function AccountToAccountDepositPage() {
  // Parent layouts guard DEPOSIT and DEPOSIT_FIAT.
  return (
    <FeatureGuard feature="DEPOSIT_FIAT_ACCOUNT">
      <DepositFlowPage
        flowKind="account-to-account"
        transferMethodTypes={[...ACCOUNT_TO_ACCOUNT_TRANSFER_TYPES]}
        destinationVariant="account"
      />
    </FeatureGuard>
  );
}

"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { readWizardParams } from "../../../_shared/crypto-flow/url-state";
import { expectedWithdrawStep } from "../_data/withdraw-options";
import { WithdrawFlowSkeleton } from "./WithdrawFlowSkeleton";

/**
 * Route-level skeleton. Reads the query string so a detail deep link gets the
 * detail shape from the first paint instead of the currency list.
 */
export function WithdrawRouteLoading() {
  const searchParams = useSearchParams();
  const { currency, step } = readWizardParams({
    currency: searchParams.get("currency") ?? undefined,
    step: searchParams.get("step") ?? undefined,
  });

  return (
    <div className="w-full">
      <WithdrawFlowSkeleton
        step={expectedWithdrawStep(currency, step)}
        className="mx-auto w-full max-w-[510px] p-4 lg:mt-8 lg:p-0"
      />
    </div>
  );
}

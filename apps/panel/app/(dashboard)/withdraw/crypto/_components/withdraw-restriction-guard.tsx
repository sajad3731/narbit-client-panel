"use client";

import React from "react";
import { useWithdrawRestriction } from "../../_shared/restriction/use-withdraw-restriction";
import { WithdrawRestrictionSheet } from "../../_shared/restriction/withdraw-restriction-sheet";

/**
 * Client boundary mounted in the (server) crypto withdraw layout.
 * The sheet is open for as long as `is_restricted` is true and cannot be
 * dismissed; the only way out is its "back to dashboard" action.
 */
export function WithdrawRestrictionGuard() {
  const { isRestricted, reasonType, expiresAt } = useWithdrawRestriction();

  return (
    <WithdrawRestrictionSheet
      open={isRestricted}
      expiresAt={expiresAt}
      reasonType={reasonType}
      rail="crypto"
    />
  );
}

"use client";

/**
 * Level 2 Verification Layout
 * Gates the level 2 flow based on the user's KYC level and the assess status
 * of the national card / consent document. See VerificationGuard for the rules.
 */

import React from "react";
import { VerificationGuard } from "@/components/auth";
import { FeatureGuard } from "@/components/features";

export default function VerificationLevel2Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FeatureGuard feature="VERIFICATION_TWO">
      <VerificationGuard level={2}>{children}</VerificationGuard>
    </FeatureGuard>
  );
}

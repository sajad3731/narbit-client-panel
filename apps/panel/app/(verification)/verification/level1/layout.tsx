"use client";

/**
 * Level 1 Verification Layout
 * Gates the level 1 flow: only BASIC users may enter, everyone else is
 * redirected to /profile/info.
 */

import React from "react";
import { VerificationGuard } from "@/components/auth";
import { FeatureGuard } from "@/components/features";

export default function VerificationLevel1Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FeatureGuard feature="VERIFICATION_ONE">
      <VerificationGuard level={1}>{children}</VerificationGuard>
    </FeatureGuard>
  );
}

"use client";

import React from "react";
import { FeatureGuard } from "@/components/features";

export default function CardChargeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <FeatureGuard feature="VIRTUAL_CARD_TOPUP">{children}</FeatureGuard>;
}

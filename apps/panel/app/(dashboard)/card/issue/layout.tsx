"use client";

import React from "react";
import { FeatureGuard } from "@/components/features";

export default function CardIssueLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <FeatureGuard feature="VIRTUAL_CARD_ISSUE">{children}</FeatureGuard>;
}

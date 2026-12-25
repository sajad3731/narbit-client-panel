"use client";

/**
 * Feature Badge
 * Renders a backend-driven feature badge (label + intent variant) next to a
 * gated control. Used by `FeatureButton` / `FeatureLink` in their DISABLED
 * branch. Text comes from the API verbatim (no client-side translation);
 * placement uses logical spacing so it works in both RTL and LTR.
 */

import React from "react";
import { Badge } from "@narbit/uikit";
import { mapBadgeVariant, type FeatureState } from "@/lib/features";

interface FeatureBadgeProps {
  badge: NonNullable<FeatureState["badge"]>;
  className?: string;
}

export function FeatureBadge({ badge, className }: FeatureBadgeProps) {
  return (
    <Badge
      variant={mapBadgeVariant(badge.variant)}
      className={className ?? "ms-1 h-5 shrink-0 text-[10px]"}
    >
      {badge.text}
    </Badge>
  );
}

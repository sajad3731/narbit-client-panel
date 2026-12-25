"use client";

/**
 * Feature Gate Component
 * Render-prop UI gate for buttons/links/menu items that navigate to a
 * feature. No `React.cloneElement` injection — fragile and breaks Radix
 * `asChild`; callers receive `{ displayType, badge }` and render accordingly
 * (or use the thin `FeatureButton` / `FeatureLink` wrappers).
 *
 * - Loading → `fallback` (layout-preserving micro-skeleton) or null.
 * - HIDDEN → null (only after features resolve — avoids CLS from guessing).
 * - VISIBLE / DISABLED → children({ displayType, badge }).
 */

import React from "react";
import { useFeature, type FeatureKey, type FeatureState } from "@/lib/features";

export interface FeatureGateRenderProps {
  displayType: "VISIBLE" | "DISABLED";
  badge?: FeatureState["badge"];
}

interface FeatureGateProps {
  feature: FeatureKey;
  children: (props: FeatureGateRenderProps) => React.ReactNode;
  /**
   * Micro-skeleton (or any placeholder) shown while the feature map loads.
   * Must match the live control's box size to keep CLS ≈ 0.
   */
  fallback?: React.ReactNode;
}

export function FeatureGate({
  feature,
  children,
  fallback = null,
}: FeatureGateProps) {
  const { state, isLoading } = useFeature(feature);

  if (isLoading) {
    return <>{fallback}</>;
  }

  switch (state.displayType) {
    case "HIDDEN":
      return null;
    case "VISIBLE":
    case "DISABLED":
      return (
        <>{children({ displayType: state.displayType, badge: state.badge })}</>
      );
    default: {
      const unexpected: never = state.displayType;
      throw new Error(`Unhandled feature display type: ${String(unexpected)}`);
    }
  }
}

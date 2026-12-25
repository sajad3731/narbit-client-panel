"use client";

/**
 * Feature Guard Component
 * Protects a route subtree behind a backend feature toggle (mirrors
 * `AuthGuard`'s loading + gate pattern).
 *
 * - Loading → `fallback` (macro page skeleton) or full-screen spinner.
 * - HIDDEN or DISABLED → Forbidden view in place (URL preserved).
 * - VISIBLE → children.
 *
 * Features resolve from the client query. Keep the fallback a skeleton so a
 * funded wallet does not flash empty while that query is in flight.
 */

import React from "react";
import { Spinner } from "@narbit/uikit";
import { useFeature, type FeatureKey } from "@/lib/features";
import { FeatureForbidden } from "./feature-forbidden";

interface FeatureGuardProps {
  feature: FeatureKey;
  children: React.ReactNode;
  /** Macro skeleton while feature map resolves — preferred over spinner for CLS. */
  fallback?: React.ReactNode;
}

function DefaultGuardFallback() {
  return (
    <div className="m-auto flex h-dvh items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <Spinner className="h-8 w-8 text-primary" />
        <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
      </div>
    </div>
  );
}

export function FeatureGuard({
  feature,
  children,
  fallback,
}: FeatureGuardProps) {
  const { state, isLoading } = useFeature(feature);

  if (isLoading) {
    return <>{fallback ?? <DefaultGuardFallback />}</>;
  }

  switch (state.displayType) {
    case "VISIBLE":
      return <>{children}</>;
    case "DISABLED":
    case "HIDDEN":
      return <FeatureForbidden state={state} />;
    default: {
      const unexpected: never = state.displayType;
      throw new Error(`Unhandled feature display type: ${String(unexpected)}`);
    }
  }
}

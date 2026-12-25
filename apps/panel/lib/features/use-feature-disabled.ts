"use client";

import type { FeatureKey } from "./feature-keys";
import { useFeature } from "./use-feature";

/**
 * Value-gating helper for widgets whose data (not navigation) is toggled — e.g.
 * `WALLET_PNL` (percentage / trend numbers) and `CURRENCY_PRICE` (coin prices).
 * `isGated` is true when the backend marks the feature DISABLED or HIDDEN, in
 * which case the caller renders a placeholder (`-`) or an empty state instead
 * of the value.
 *
 * Fail-open: VISIBLE — and the loading window, and any missing key / query
 * error (via `useFeature`) — resolve to `isGated: false`, so values render
 * normally unless the backend explicitly gates them.
 */
export function useFeatureDisabled(key: FeatureKey): {
  isGated: boolean;
  isLoading: boolean;
} {
  const { state, isLoading } = useFeature(key);
  return {
    isGated: !isLoading && state.displayType !== "VISIBLE",
    isLoading,
  };
}

"use client";

import type { FeatureKey } from "./feature-keys";
import type { FeatureState } from "./feature-types";
import { useFeatures } from "./use-features";

/**
 * Fail-open default: a key absent from the response — and any query error or
 * unavailability — resolves to VISIBLE. The backend hides/disables features
 * explicitly, so absence means unrestricted; the client gate is UX only and
 * must never block the panel because the features call failed.
 */
const VISIBLE_STATE: FeatureState = { displayType: "VISIBLE" };
const HIDDEN_STATE: FeatureState = { displayType: "HIDDEN" };

/**
 * Exceptions to fail-open: unreleased products that stay out of sight unless
 * the backend explicitly shows them. Absent means "not launched" (the
 * VIRTUAL_CARD row does not exist yet) and DISABLED hides the entry points
 * rather than greying them out.
 */
const VISIBLE_ONLY_WHEN_ENABLED: ReadonlySet<FeatureKey> = new Set([
  "GIFT_CARD",
  "VIRTUAL_CARD",
  "VIRTUAL_CARD_ISSUE",
  "VIRTUAL_CARD_TOPUP",
]);

function resolveFeature(
  key: FeatureKey,
  state: FeatureState | undefined
): FeatureState {
  if (!VISIBLE_ONLY_WHEN_ENABLED.has(key)) return state ?? VISIBLE_STATE;
  if (!state) return HIDDEN_STATE;
  return state.displayType === "DISABLED"
    ? { ...state, displayType: "HIDDEN" }
    : state;
}

export function useFeature(key: FeatureKey): {
  state: FeatureState;
  isLoading: boolean;
} {
  const query = useFeatures();
  // Treat dehydrated / cached data as ready even while a background refetch
  // runs — avoids FeatureGuard remounting children (LCP Empty) on enable.
  const isLoading = query.isLoading && query.data === undefined;
  return {
    state: resolveFeature(key, query.data?.[key]),
    isLoading,
  };
}

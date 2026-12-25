/**
 * Feature-Toggle Module Exports
 * Backend-driven display types (SHOW / DISABLE / HIDDEN) for routes and UI.
 */

export { FEATURE_KEYS, FEATURE_ROUTES, isFeatureKey } from "./feature-keys";
export type { FeatureKey } from "./feature-keys";

export type {
  FeatureDisplayType,
  FeatureState,
  FeatureStates,
} from "./feature-types";

export { mapDisplayType, mapFeaturesResponse } from "./map-features";
export { mapBadgeVariant } from "./map-badge-variant";

export { createFeatureSource } from "./feature-source";
export type { FeatureSource, RawFeaturesResponse } from "./feature-source";

export { useFeatures } from "./use-features";
export { useFeature } from "./use-feature";
export { useFeatureDisabled } from "./use-feature-disabled";

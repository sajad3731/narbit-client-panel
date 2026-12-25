import type { QueryFunction } from "@tanstack/react-query";
import {
  apiRouterTypeUSERGetFeatures,
  apiRouterTypeUSERGetUserFeatures,
  getApiRouterTypeUSERGetFeaturesQueryKey,
  getApiRouterTypeUSERGetUserFeaturesQueryKey,
  type apiRouterTypeUSERGetUserFeaturesResponseSuccess,
} from "@narbit/data";

export type RawFeaturesResponse =
  apiRouterTypeUSERGetUserFeaturesResponseSuccess;

export interface FeatureSource {
  queryKey: readonly unknown[];
  queryFn: QueryFunction<RawFeaturesResponse>;
  /** False until the auth state is known, so one source is picked once. */
  enabled: boolean;
}

/**
 * Selects the features data source by auth state. A factory rather than
 * conditional hooks (hooks cannot be called conditionally); both branches use
 * the Orval-generated fetchers and query-key helpers, so everything flows
 * through `customFetch` (auth header, global 401 handling) — no second fetch
 * path.
 */
export function createFeatureSource(params: {
  isAuthInitialized: boolean;
  isAuthenticated: boolean;
  userUuid?: string;
}): FeatureSource {
  const { isAuthInitialized, isAuthenticated, userUuid } = params;

  if (isAuthenticated && userUuid) {
    return {
      queryKey: getApiRouterTypeUSERGetUserFeaturesQueryKey(userUuid),
      queryFn: ({ signal }) =>
        apiRouterTypeUSERGetUserFeatures(userUuid, { signal }),
      enabled: true,
    };
  }

  // Signed-out visitors read the public endpoint. It waits for auth init so a
  // signed-in reload never reads the public toggles before its own.
  return {
    queryKey: getApiRouterTypeUSERGetFeaturesQueryKey(),
    queryFn: ({ signal }) => apiRouterTypeUSERGetFeatures({ signal }),
    enabled: isAuthInitialized,
  };
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/auth";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { createFeatureSource } from "./feature-source";
import { mapFeaturesResponse } from "./map-features";

/** Feature flags stay fresh for 5 minutes; gating doesn't need realtime data. */
const FEATURES_STALE_TIME_MS = 5 * 60 * 1000;

/**
 * The single features query behind every guard/gate. Switching auth state
 * switches the query key, so React Query refetches and caches the two sources
 * separately — on login the private result replaces the public one with no
 * manual invalidation.
 */
export function useFeatures() {
  const isAuthInitialized = useAuthStore((s) => s.isInitialized);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const storeUserUuid = useAuthStore((s) => s.user?.id);
  const userUuid = storeUserUuid ?? getStoredUserUuid() ?? undefined;

  const source = createFeatureSource({
    isAuthInitialized,
    isAuthenticated,
    userUuid,
  });

  return useQuery({
    queryKey: source.queryKey,
    queryFn: source.queryFn,
    enabled: source.enabled,
    staleTime: FEATURES_STALE_TIME_MS,
    select: mapFeaturesResponse,
    // Gating is UX-only; a failed features call must never toast or block.
    meta: { suppressErrorToast: true },
  });
}

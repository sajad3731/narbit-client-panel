"use client";

import { useFeatures } from "@/lib/features";
import { usePasskeySupport } from "./use-passkey-support";

export interface PasskeyAvailability {
  /** `PROFILE_PASSKEY` is explicitly VISIBLE for this visitor. */
  isFeatureVisible: boolean;
  /** WebAuthn outside the app WebView, with a built-in authenticator. */
  isDeviceSupported: boolean;
  /** Both of the above. */
  isAvailable: boolean;
  isLoading: boolean;
}

/**
 * Gate for every passkey surface. `useFeatures` picks the toggle source: the
 * public endpoint on /signin, the user's own features inside the panel.
 *
 * Fails CLOSED, unlike `useFeature`: a `PROFILE_PASSKEY` key absent from the
 * features response means "not rolled out", not "unrestricted", so shipping
 * this client before the backend registers the key shows nothing.
 */
export function usePasskeyAvailability(): PasskeyAvailability {
  const features = useFeatures();
  const support = usePasskeySupport();
  const isFeatureLoading = features.isLoading && features.data === undefined;
  const isFeatureVisible =
    features.data?.PROFILE_PASSKEY?.displayType === "VISIBLE";

  return {
    isFeatureVisible,
    isDeviceSupported: support.isPlatformAvailable,
    isAvailable: isFeatureVisible && support.isPlatformAvailable,
    isLoading: isFeatureLoading || support.isLoading,
  };
}

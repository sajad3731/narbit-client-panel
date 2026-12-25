"use client";

import { useIsClient } from "@/lib/pwa/use-is-client";
import {
  getNativeAppInfo,
  isNativeApp,
  type NativeAppInfo,
} from "./native-app";

const BROWSER_INFO: NativeAppInfo = {
  isApp: false,
  platform: "unknown",
  appVersion: "",
};

/**
 * True only when hydrated AND running inside the Narbit app WebView.
 *
 * Derived during render (not from an effect) so there is no extra paint: the
 * server snapshot is always `false`, which matches the first client paint, and
 * the real value lands with hydration.
 */
export function useIsNativeApp(): boolean {
  const isClient = useIsClient();
  return isClient && isNativeApp();
}

/** Shell identity (platform, app version); browser-shaped default on the web. */
export function useNativeAppInfo(): NativeAppInfo {
  const isClient = useIsClient();
  return isClient ? getNativeAppInfo() : BROWSER_INFO;
}

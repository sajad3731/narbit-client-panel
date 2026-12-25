import { isNativeApp } from "@/lib/native/native-app";

const MOBILE_UA = /Android|iPhone|iPad|iPod|Mobile/i;

/**
 * Phone or tablet, including the Narbit app WebView. Decides which single
 * camera the scanner opens (back on mobile, front on desktop).
 *
 * Plain function, not a hook: only called from the scanner's effect, where
 * `navigator` exists.
 */
export function isMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  if (isNativeApp()) return true;
  if (MOBILE_UA.test(navigator.userAgent)) return true;
  // iPadOS 13+ reports as a Mac; the touch-point count gives it away.
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}

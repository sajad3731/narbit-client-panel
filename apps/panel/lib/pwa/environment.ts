/**
 * Browser/device facts the PWA surfaces branch on.
 *
 * Plain functions, not hooks: every caller reads them either inside an effect
 * or behind `useIsClient`, and they touch `window`/`navigator` directly.
 */

/** Already running as an installed app, so there is nothing to install. */
export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // iOS never adopted `display-mode`; it exposes this instead.
    (window.navigator as unknown as { standalone?: boolean }).standalone ===
      true
  );
}

/**
 * iOS (or iPadOS) running a browser that can actually add to the home screen.
 *
 * Chrome/Firefox/Edge/Opera on iOS are WebKit wrappers without the Share →
 * "Add to Home Screen" entry, so showing them the guide would be a dead end.
 */
export function isIosSafari(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    // iPadOS 13+ reports as a Mac; the touch-point count gives it away.
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!isIos) return false;
  return !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
}

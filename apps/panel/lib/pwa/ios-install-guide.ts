import { isMobileApp } from "@/lib/auth/mobile-bridge";
import { isIosSafari, isStandalone } from "./environment";

/**
 * Shown at most once per browser, ever — this is a one-off orientation for a
 * first-time iOS visitor, not a recurring install nag. Deliberately a separate
 * key from `use-install-prompt`'s 14-day snooze: that one is a "remind me
 * later", this one is "never again".
 */
const SEEN_KEY = "narbit_pwa_guide_seen";

function hasSeen(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    // Private mode / storage blocked. Treat as seen rather than showing the
    // guide on every single visit with no way to remember the dismissal.
    return true;
  }
}

/** Record the guide as shown so it never appears again on this browser. */
export function markIosInstallGuideSeen(): void {
  try {
    localStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Nothing to do — hasSeen() fails closed for the same reason.
  }
}

/**
 * Whether to open the add-to-home-screen guide.
 *
 * Every condition has to hold:
 *   - iOS, in a browser that can actually add to the home screen. Android and
 *     desktop get Chromium's native install prompt instead (`useInstallPrompt`),
 *     so a manual walkthrough would be wrong there.
 *   - Not already installed — a standalone launch means the job is done.
 *   - Not inside the React Native WebView, where the panel is already an app.
 *   - Not shown before on this browser.
 *
 * Call from an effect: it reads `navigator`, `window.matchMedia` and
 * `localStorage`, none of which exist during server render.
 */
export function shouldShowIosInstallGuide(): boolean {
  if (typeof window === "undefined") return false;
  return !isMobileApp() && isIosSafari() && !isStandalone() && !hasSeen();
}

/**
 * Post-login "set up a passkey" nudge — shown at most once per browser.
 *
 * Two flags:
 *   - `PENDING` (sessionStorage): a password sign-in just happened in this tab.
 *     Written by /signin right before it navigates away, read by the nudge
 *     wherever the user lands. sessionStorage because the landing route is
 *     not fixed (`?redirect=`, staged redirect, onboarding) and the flag must
 *     not outlive the tab.
 *   - `SEEN` (localStorage): the nudge has opened on this browser. Same
 *     "never again" shape as `lib/pwa/ios-install-guide.ts`.
 *
 * Both fail closed: with storage blocked the nudge never shows, rather than
 * showing on every sign-in with no way to remember it.
 */

const PENDING_KEY = "narbit_passkey_nudge_pending";
const SEEN_KEY = "narbit_passkey_nudge_seen";

/** Call after a successful password (or 2FA) sign-in, before navigating. */
export function markPasskeyNudgePending(): void {
  try {
    sessionStorage.setItem(PENDING_KEY, "1");
  } catch {
    // Storage blocked — the nudge simply does not show.
  }
}

function isPending(): boolean {
  try {
    return sessionStorage.getItem(PENDING_KEY) === "1";
  } catch {
    return false;
  }
}

function hasSeen(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return true;
  }
}

/** Record the nudge as shown and consume the pending sign-in. */
export function markPasskeyNudgeSeen(): void {
  try {
    localStorage.setItem(SEEN_KEY, "1");
  } catch {
    // hasSeen() fails closed for the same reason.
  }
  try {
    sessionStorage.removeItem(PENDING_KEY);
  } catch {
    // Nothing to do.
  }
}

/**
 * Whether a password sign-in is waiting for its nudge on this browser. The
 * caller still checks the user-level gates (feature visible, device supported,
 * no passkey hint for this account) — those need React state.
 */
export function shouldShowPasskeyNudge(): boolean {
  if (typeof window === "undefined") return false;
  return isPending() && !hasSeen();
}

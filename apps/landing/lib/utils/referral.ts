/**
 * Referral code carried from a landing URL (`?referral=CODE`) to the panel
 * signup form.
 *
 * Landing and panel live on different origins, so localStorage is not shared:
 * the code is kept here and re-attached as `?referral=` on every signup link.
 * The panel's `SignupForm` (`apps/panel/components/auth/signup-form.tsx`) reads
 * that same param and prefills the referral input.
 */

/** Query param name — must match what the panel signup form reads. */
export const REFERRAL_PARAM = "referral";

const STORAGE_KEY = "narbit_referral_code";

/** A stale code should not attribute a signup months later. */
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

/** Same-tab change signal; the native `storage` event only fires cross-tab. */
export const REFERRAL_CHANGE_EVENT = "narbit:referral-change";

const VALID_CODE = /^[A-Za-z0-9_-]{1,64}$/;

interface StoredReferral {
  code: string;
  savedAt: number;
}

function normalize(code: string | null | undefined): string | null {
  const trimmed = code?.trim();
  return trimmed && VALID_CODE.test(trimmed) ? trimmed : null;
}

export function readReferralCode(): string | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as Partial<StoredReferral>;
    const code = normalize(stored.code);
    if (!code || typeof stored.savedAt !== "number") return null;
    if (Date.now() - stored.savedAt > TTL_MS) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return code;
  } catch {
    return null;
  }
}

/** Saves `?referral=` from the current URL, if present. Latest link wins. */
export function captureReferralFromUrl(): void {
  const code = normalize(
    new URLSearchParams(window.location.search).get(REFERRAL_PARAM)
  );
  if (!code) return;
  try {
    const value: StoredReferral = { code, savedAt: Date.now() };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage blocked (private mode, quota): links just go out without it.
    return;
  }
  window.dispatchEvent(new Event(REFERRAL_CHANGE_EVENT));
}

/** Appends `?referral=` to `url` when a code is known. */
export function withReferral(url: string, code: string | null): string {
  if (!code) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}${REFERRAL_PARAM}=${encodeURIComponent(code)}`;
}

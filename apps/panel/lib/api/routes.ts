/**
 * Pathname helpers for 401 reconciliation.
 *
 * Panel is fa-only (no locale URL segment). The global QueryClient toaster and
 * the route-aware `onUnauthorized` read the raw pathname because they run in
 * the root providers, above route trees.
 */

/** Public (auth) route first segments. A 401 here is an in-form credential error. */
const AUTH_SEGMENTS = ["signin", "signup", "forgot-password"];

function segments(pathname: string): string[] {
  return pathname.split("/").filter(Boolean);
}

/**
 * True for `(auth)` routes (signin/signup/forgot-password), where a 401 is a
 * credential/OTP error to render in-form — NOT session expiry. Everywhere else a
 * 401 means the session expired → logout + redirect. See docs/API_ERRORS.md §1.
 */
export function isAuthRoute(pathname: string): boolean {
  const first = segments(pathname)[0] ?? "";
  return AUTH_SEGMENTS.includes(first);
}

/**
 * The `?redirect=` deep-link parameter that landing CTAs append to `/signin`
 * (see `apps/landing/lib/utils/panel-links.ts`).
 */

// The WHATWG URL parser (which the router uses to resolve the target) silently
// drops ASCII tab/LF/CR wherever they appear and trims other C0 controls, so
// `/<TAB>/evil.example` passes a prefix check yet resolves to `//evil.example`.
// No legitimate in-app path carries a raw control character.
function hasControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}

// Fixed base for the same-origin check below. A special (http) scheme, so `\`
// is treated as `/` exactly as it is on the live https origin.
const CHECK_ORIGIN = "http://redirect-check.invalid";

/**
 * Only same-origin absolute paths are accepted. Anything carrying a scheme, and
 * the protocol-relative `//host` / `/\host` forms, would let a crafted link
 * bounce a freshly-authenticated user onto an attacker-controlled page with the
 * panel as the referrer.
 */
export function safeRedirectPath(
  raw: string | null | undefined
): string | null {
  if (!raw) return null;

  let value = raw;
  try {
    value = decodeURIComponent(raw);
  } catch {
    // Malformed percent-encoding — fall through and validate the raw value.
  }

  if (hasControlChar(value)) return null;
  if (!value.startsWith("/")) return null;
  // `//evil.example` and `/\evil.example` are both read as protocol-relative
  // URLs by browsers despite the leading slash.
  if (value.startsWith("//") || value.startsWith("/\\")) return null;

  // Resolve it the way the router will and insist it stays on the base origin.
  try {
    if (new URL(value, CHECK_ORIGIN).origin !== CHECK_ORIGIN) return null;
  } catch {
    return null;
  }

  return value;
}

/**
 * Read and validate the pending redirect from the live URL.
 *
 * Deliberately `window.location` rather than `useSearchParams`: the two readers
 * (GuestGuard, for a visitor who is already signed in, and the sign-in page,
 * after a successful login) both consume this from an event or an effect, where
 * the browser URL is authoritative and always current. Routing it through a
 * hook instead would need a Suspense boundary — and staging it into the store
 * from inside one loses a race against GuestGuard's own effect, which then
 * redirects to the dashboard before the deep link has been recorded.
 *
 * Returns null on the server, where there is no location to read.
 */
export function readRedirectParam(): string | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("redirect");
  return safeRedirectPath(raw);
}

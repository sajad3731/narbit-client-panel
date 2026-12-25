/**
 * Connectivity probing.
 *
 * `navigator.onLine` answers "is there a network interface", not "can I reach
 * anything". It is `true` behind a captive portal, on a filtered connection,
 * and while the API is unreachable. On the networks this panel actually runs on,
 * the origin CDN being reachable while the API is not is a routine state, not an
 * edge case — so the probe reports those separately and the UI says which.
 */

/** Result of a probe, ordered from worst to best. */
export type ReachabilityStatus =
  /** Nothing is reachable — no usable internet. */
  | "offline"
  /** Our own origin answers, but the API does not. Panel loads, nothing works. */
  | "origin-only"
  /** Origin and API both answered. */
  | "online";

const PROBE_TIMEOUT_MS = 5000;

/** Mirrors `getBaseUrl()` in @narbit/data — the API origin is a RUNTIME value. */
function getApiBaseUrl(): string {
  if (typeof window === "undefined") return "";
  // The root layout stamps this on <html>; `__API_BASE_URL__` is the legacy
  // inline-script global, kept as a fallback for older cached HTML.
  const fromAttribute = document.documentElement?.dataset?.apiBaseUrl;
  const injected = (window as unknown as { __API_BASE_URL__?: string })
    .__API_BASE_URL__;
  return fromAttribute || injected || process.env.NEXT_PUBLIC_API_URL || "";
}

export function timeoutSignal(ms: number): AbortSignal | undefined {
  // AbortSignal.timeout is unsupported on older WebKit, which is exactly the
  // browser most likely to be running this as an installed PWA on iOS.
  if (typeof AbortSignal !== "undefined" && "timeout" in AbortSignal) {
    return AbortSignal.timeout(ms);
  }
  if (typeof AbortController === "undefined") return undefined;
  const controller = new AbortController();
  setTimeout(() => controller.abort(), ms);
  return controller.signal;
}

/** Same-origin probe. The SW never serves `/api/*`, so this always hits the network. */
async function canReachOrigin(): Promise<boolean> {
  try {
    const response = await fetch("/api/health", {
      method: "HEAD",
      cache: "no-store",
      signal: timeoutSignal(PROBE_TIMEOUT_MS),
    });
    return response.ok || response.status === 204;
  } catch {
    return false;
  }
}

/**
 * Cross-origin probe. `mode: 'no-cors'` yields an opaque response we cannot
 * read — which is fine, because we only care whether it resolved at all.
 * Resolution means the host answered; rejection means it did not.
 */
async function canReachApi(): Promise<boolean> {
  const base = getApiBaseUrl();
  // No API origin configured (e.g. a static preview) — nothing to assert.
  if (!base) return true;

  try {
    await fetch(base, {
      method: "GET",
      mode: "no-cors",
      cache: "no-store",
      signal: timeoutSignal(PROBE_TIMEOUT_MS),
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Probe both hops. Runs them in parallel — the whole point is to answer a
 * "try again" tap quickly, and serialising doubles the worst case to 10s.
 */
export async function probeReachability(): Promise<ReachabilityStatus> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    // The one case `onLine` is trustworthy: false is a definite negative.
    return "offline";
  }

  const [origin, api] = await Promise.all([canReachOrigin(), canReachApi()]);

  if (!origin && !api) return "offline";
  if (!api) return "origin-only";
  if (!origin) {
    // API reachable but our own origin is not: the app is running from the SW
    // cache while the server is down or blocked. Degraded, not offline.
    return "origin-only";
  }
  return "online";
}

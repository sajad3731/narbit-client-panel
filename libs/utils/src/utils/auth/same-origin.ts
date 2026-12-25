const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export interface SameOriginRequestInfo {
  method: string;
  /** Value of the `Sec-Fetch-Site` request header, if sent. */
  secFetchSite: string | null;
  /** Value of the `Origin` request header, if sent. */
  origin: string | null;
  /** Host the request was addressed to (`Host` header, may include a port). */
  host: string;
}

/**
 * CSRF guard for cookie-authenticated requests.
 *
 * Safe methods always pass. A state-changing method passes only when the
 * browser says the request is same-origin: `Sec-Fetch-Site: same-origin`, or,
 * for browsers that do not send Fetch Metadata, an `Origin` whose host matches
 * `host`. A request carrying neither header is rejected.
 *
 * @example
 * ```ts
 * isSameOriginMutation({ method: "POST", secFetchSite: "same-origin", origin: null, host: "app.example" }) // true
 * isSameOriginMutation({ method: "POST", secFetchSite: "cross-site", origin: "https://app.example", host: "app.example" }) // false
 * ```
 */
export function isSameOriginMutation({
  method,
  secFetchSite,
  origin,
  host,
}: SameOriginRequestInfo): boolean {
  if (SAFE_METHODS.has(method.toUpperCase())) return true;

  if (secFetchSite) return secFetchSite === "same-origin";

  if (!origin || origin === "null") return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

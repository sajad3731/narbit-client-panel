/**
 * Read the `exp` claim (seconds since epoch) from a JWT without verifying its
 * signature. Only use the result for scheduling, such as cookie lifetimes;
 * the backend is the authority on whether a token is valid.
 *
 * @returns `exp` in seconds, or `null` when the token is not a JWT or has no
 * numeric `exp`. Never throws.
 *
 * @example
 * ```ts
 * decodeJwtExp("eyJhbGciOi....eyJleHAiOjE3MDB9.sig") // 1700
 * decodeJwtExp("opaque-token") // null
 * ```
 */
export function decodeJwtExp(token: string | null | undefined): number | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload: unknown = JSON.parse(atob(padded));
    if (
      payload &&
      typeof payload === "object" &&
      "exp" in payload &&
      typeof payload.exp === "number" &&
      Number.isFinite(payload.exp)
    ) {
      return payload.exp;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Seconds until a JWT expires, measured from `nowMs`.
 *
 * @returns Remaining seconds (never negative), or `null` when the token has no
 * readable `exp`.
 */
export function jwtSecondsUntilExpiry(
  token: string | null | undefined,
  nowMs: number = Date.now()
): number | null {
  const exp = decodeJwtExp(token);
  if (exp == null) return null;
  return Math.max(0, Math.floor(exp - nowMs / 1000));
}

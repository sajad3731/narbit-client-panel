import { BFF_COOKIE } from "./cookie-names";

export type AuthMode = "legacy" | "cookie";

/**
 * Server: which auth mode this deployment runs. Runtime env, so the same image
 * can be switched per environment (dev → beta → prod) without a rebuild.
 *
 * - `legacy` (default): tokens in localStorage, browser calls the API origin
 *   directly with a bearer header.
 * - `cookie`: tokens in HttpOnly cookies set by the panel server; the browser
 *   calls the panel origin and `proxy.ts` attaches the bearer.
 */
export function getAuthMode(): AuthMode {
  return process.env.NARBIT_AUTH_MODE === "cookie" ? "cookie" : "legacy";
}

/**
 * Client: whether the server runs cookie auth. Read from the `narbit_bff`
 * cookie that `proxy.ts` keeps in sync on every page request — a static shell
 * cannot carry this, since it is prerendered before the env is known.
 */
export function isCookieAuthMode(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split("; ")
    .some((part) => part === `${BFF_COOKIE.MODE}=1`);
}

/** Client: read a non-HttpOnly cookie by name. */
export function readClientCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${name}=`;
  const match = document.cookie
    .split("; ")
    .find((part) => part.startsWith(prefix));
  if (!match) return null;
  try {
    return decodeURIComponent(match.slice(prefix.length)) || null;
  } catch {
    return null;
  }
}

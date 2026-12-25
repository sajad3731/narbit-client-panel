"use client";

import type { TokenPair } from "./mobile-bridge";
import { SESSION_COOKIE } from "./session-cookie-names";

/**
 * Mirror access token + user uuid into document cookies so Server Components
 * can prefetch authenticated queries. Cleared on logout.
 *
 * When `NEXT_PUBLIC_SESSION_COOKIE_DOMAIN` is set (e.g. `example.com`) the
 * cookies are scoped to the shared parent domain instead of the panel host, so
 * the landing site can tell a signed-in visitor from a signed-out one and swap
 * its sign-in / sign-up buttons for a link into the panel. That widens the
 * token's reach to every sibling subdomain — an accepted trade-off, and the
 * reason nothing but *presence* is read on the landing side.
 *
 * Unset (local dev on localhost) keeps the original host-only behaviour;
 * cookies are already shared across ports on the same host.
 */
const COOKIE_DOMAIN = process.env.NEXT_PUBLIC_SESSION_COOKIE_DOMAIN;

export function syncSessionCookies(tokens: TokenPair | null): void {
  if (typeof document === "undefined") return;

  const domainAttr = COOKIE_DOMAIN ? `; Domain=${COOKIE_DOMAIN}` : "";

  /**
   * A cookie written with a `Domain` attribute cannot be deleted by a write
   * without one, and vice versa. Clearing both variants covers logout after
   * this change *and* host-only cookies left behind by a session that started
   * before it — otherwise a stale token would stay readable on landing and the
   * navbar would keep claiming the visitor is signed in.
   */
  const clear = (name: string) => {
    document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
    if (domainAttr) {
      document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${domainAttr}`;
    }
  };

  if (!tokens) {
    clear(SESSION_COOKIE.ACCESS_TOKEN);
    clear(SESSION_COOKIE.USER_UUID);
    return;
  }

  // Drop any host-only copy first, so a browser that already holds one does not
  // end up serving two cookies of the same name with different scopes.
  if (domainAttr) {
    document.cookie = `${SESSION_COOKIE.ACCESS_TOKEN}=; Path=/; Max-Age=0; SameSite=Lax`;
    document.cookie = `${SESSION_COOKIE.USER_UUID}=; Path=/; Max-Age=0; SameSite=Lax`;
  }

  const maxAge =
    tokens.expiresAt != null
      ? Math.max(0, Math.floor((tokens.expiresAt - Date.now()) / 1000))
      : 60 * 60 * 24 * 7;
  const secure =
    typeof location !== "undefined" && location.protocol === "https:"
      ? "; Secure"
      : "";

  document.cookie =
    `${SESSION_COOKIE.ACCESS_TOKEN}=${encodeURIComponent(tokens.accessToken)}` +
    `; Path=/; Max-Age=${maxAge}; SameSite=Lax${domainAttr}${secure}`;
  document.cookie =
    `${SESSION_COOKIE.USER_UUID}=${encodeURIComponent(tokens.userUuid)}` +
    `; Path=/; Max-Age=${maxAge}; SameSite=Lax${domainAttr}${secure}`;
}

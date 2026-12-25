"use client";

import { useSyncExternalStore } from "react";

/**
 * Presence marker the panel server sets on the shared parent domain while a
 * session exists (`apps/panel/lib/bff/cookies.ts`, cookie auth mode). It
 * carries no data; the tokens themselves are HttpOnly and host-only.
 */
const SESSION_MARKER_COOKIE = "narbit_session";

/**
 * Legacy auth mode: session cookies mirrored by the panel client
 * (`apps/panel/lib/auth/sync-session-cookies.ts`), scoped to the shared parent
 * domain in deployed environments. Only their *presence* is read here — the
 * token value is never parsed, stored, or forwarded. Remove once every panel
 * environment runs cookie auth.
 */
const ACCESS_TOKEN_COOKIE = "narbit_access_token";
const USER_UUID_COOKIE = "narbit_user_uuid";

function hasCookie(name: string): boolean {
  return document.cookie
    .split(";")
    .some((part) => part.trimStart().startsWith(`${name}=`));
}

function readSignedIn(): boolean {
  if (typeof document === "undefined") return false;
  return (
    hasCookie(SESSION_MARKER_COOKIE) ||
    (hasCookie(ACCESS_TOKEN_COOKIE) && hasCookie(USER_UUID_COOKIE))
  );
}

/**
 * `document.cookie` emits no change event. Re-checking on focus and on
 * visibility change covers the case that matters: the visitor signs in or out
 * on the panel in another tab and comes back here.
 */
function subscribe(onChange: () => void): () => void {
  window.addEventListener("focus", onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.removeEventListener("focus", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/**
 * The server snapshot is pinned to `false` on purpose. Landing runs with
 * `cacheComponents: true`, so pages ship a prerendered static shell that cannot
 * have seen a cookie; returning anything else here would make the first client
 * render disagree with that shell and trip a hydration mismatch. Signed-in
 * visitors get the signed-out chrome for one frame and the swap lands on mount.
 */
const getServerSnapshot = () => false;

/** True once the panel's session cookies are visible on this browser. */
export function useSignedIn(): boolean {
  return useSyncExternalStore(subscribe, readSignedIn, getServerSnapshot);
}

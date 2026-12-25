import { jwtSecondsUntilExpiry } from "@narbit/utils";
import { SESSION_COOKIE } from "@/lib/auth/session-cookie-names";
import {
  BFF_COOKIE,
  BFF_COOKIE_SECURE,
  BFF_REFRESH_PATH,
} from "./cookie-names";

/**
 * Server-side Set-Cookie helpers for BFF auth. Used from `proxy.ts` and route
 * handlers only — page JavaScript never writes or reads a token.
 *
 * Headers are appended by hand rather than through `response.cookies` because
 * clearing the legacy cookies needs two Set-Cookie lines for the same name
 * (host-only and parent-domain variants), which a name-keyed map cannot hold.
 */

/** Shared parent domain for the landing presence marker, e.g. `example.com`. */
const SESSION_DOMAIN = process.env.NEXT_PUBLIC_SESSION_COOKIE_DOMAIN || "";

const ACCESS_FALLBACK_SECONDS = 15 * 60;
const REFRESH_FALLBACK_SECONDS = 7 * 24 * 60 * 60;

type CookieOptions = {
  maxAge: number;
  path?: string;
  httpOnly?: boolean;
  sameSite?: "Lax" | "Strict";
  domain?: string;
};

function serializeCookie(
  name: string,
  value: string,
  {
    maxAge,
    path = "/",
    httpOnly = false,
    sameSite = "Lax",
    domain,
  }: CookieOptions
): string {
  return [
    `${name}=${encodeURIComponent(value)}`,
    `Path=${path}`,
    `Max-Age=${Math.max(0, Math.floor(maxAge))}`,
    `SameSite=${sameSite}`,
    domain ? `Domain=${domain}` : null,
    httpOnly ? "HttpOnly" : null,
    BFF_COOKIE_SECURE ? "Secure" : null,
  ]
    .filter(Boolean)
    .join("; ");
}

export type SessionTokens = {
  accessToken: string;
  /** Absent when migrating a legacy session, whose refresh token never left localStorage. */
  refreshToken?: string | null;
  userUuid: string;
};

/** Set the access/refresh pair plus the readable uuid and landing marker. */
export function setSessionCookies(headers: Headers, tokens: SessionTokens) {
  const accessMaxAge =
    jwtSecondsUntilExpiry(tokens.accessToken) ?? ACCESS_FALLBACK_SECONDS;
  // The readable cookies live as long as the session can be renewed, so the
  // UI stays signed in across an access-token expiry that refresh will fix.
  const sessionMaxAge = tokens.refreshToken
    ? (jwtSecondsUntilExpiry(tokens.refreshToken) ?? REFRESH_FALLBACK_SECONDS)
    : accessMaxAge;

  headers.append(
    "Set-Cookie",
    serializeCookie(BFF_COOKIE.ACCESS_TOKEN, tokens.accessToken, {
      maxAge: accessMaxAge,
      httpOnly: true,
    })
  );
  if (tokens.refreshToken) {
    headers.append(
      "Set-Cookie",
      serializeCookie(BFF_COOKIE.REFRESH_TOKEN, tokens.refreshToken, {
        maxAge: sessionMaxAge,
        path: BFF_REFRESH_PATH,
        httpOnly: true,
        sameSite: "Strict",
      })
    );
  }
  headers.append(
    "Set-Cookie",
    serializeCookie(BFF_COOKIE.USER_UUID, tokens.userUuid, {
      maxAge: sessionMaxAge,
    })
  );
  headers.append(
    "Set-Cookie",
    serializeCookie(BFF_COOKIE.SESSION, "1", {
      maxAge: sessionMaxAge,
      domain: SESSION_DOMAIN || undefined,
    })
  );
}

/**
 * Expire the JS-readable cookies written by `sync-session-cookies.ts` in
 * legacy mode, in both their host-only and parent-domain variants — a cookie
 * set with a Domain cannot be deleted by a write without one, and vice versa.
 */
export function clearLegacySessionCookies(headers: Headers) {
  for (const name of [SESSION_COOKIE.ACCESS_TOKEN, SESSION_COOKIE.USER_UUID]) {
    headers.append("Set-Cookie", serializeCookie(name, "", { maxAge: 0 }));
    if (SESSION_DOMAIN) {
      headers.append(
        "Set-Cookie",
        serializeCookie(name, "", { maxAge: 0, domain: SESSION_DOMAIN })
      );
    }
  }
}

/** Expire every session cookie, BFF and legacy. */
export function clearSessionCookies(headers: Headers) {
  headers.append(
    "Set-Cookie",
    serializeCookie(BFF_COOKIE.ACCESS_TOKEN, "", { maxAge: 0, httpOnly: true })
  );
  headers.append(
    "Set-Cookie",
    serializeCookie(BFF_COOKIE.REFRESH_TOKEN, "", {
      maxAge: 0,
      path: BFF_REFRESH_PATH,
      httpOnly: true,
      sameSite: "Strict",
    })
  );
  headers.append(
    "Set-Cookie",
    serializeCookie(BFF_COOKIE.USER_UUID, "", { maxAge: 0 })
  );
  headers.append(
    "Set-Cookie",
    serializeCookie(BFF_COOKIE.SESSION, "", {
      maxAge: 0,
      domain: SESSION_DOMAIN || undefined,
    })
  );
  clearLegacySessionCookies(headers);
}

/** Keep the client's view of the auth mode in sync with the server's. */
export function setModeCookie(headers: Headers, enabled: boolean) {
  headers.append(
    "Set-Cookie",
    serializeCookie(BFF_COOKIE.MODE, enabled ? "1" : "", {
      maxAge: enabled ? 365 * 24 * 60 * 60 : 0,
    })
  );
}

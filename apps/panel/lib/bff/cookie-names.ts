/**
 * Cookie names for HttpOnly cookie auth (BFF mode). Shared by `proxy.ts`, the
 * `/api/v1/auth/*` route handlers, RSC session reads and the client.
 *
 * Production names carry browser-enforced prefixes:
 * - `__Host-` (access token): must be Secure, Path=/ and have no Domain, so a
 *   sibling subdomain or a misconfigured response cannot plant or overwrite it.
 * - `__Secure-` (refresh token): `__Host-` would forbid its narrow Path, so it
 *   gets the weaker prefix that only requires Secure.
 *
 * Dev drops the prefixes and `Secure` so plain `http://` (LAN IP, Safari on
 * localhost) still stores the cookies.
 */
const IS_PROD = process.env.NODE_ENV === "production";

export const BFF_COOKIE = {
  /** HttpOnly. Access token; sent with every same-origin request. */
  ACCESS_TOKEN: IS_PROD ? "__Host-narbit_at" : "narbit_at",
  /** HttpOnly. Refresh token; only ever sent to the refresh route. */
  REFRESH_TOKEN: IS_PROD ? "__Secure-narbit_rt" : "narbit_rt",
  /** Readable. `user_uuid` for `/users/{uuid}/…` URLs; not a secret. */
  USER_UUID: "narbit_uid",
  /** Readable, parent domain. Presence marker for the landing navbar. */
  SESSION: "narbit_session",
  /** Readable. Set by `proxy.ts` while cookie auth is on, so the client knows. */
  MODE: "narbit_bff",
} as const;

export const BFF_COOKIE_SECURE = IS_PROD;

export const BFF_REFRESH_PATH = "/api/v1/auth/refresh";

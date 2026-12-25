/**
 * Cookie names mirrored from client auth storage so RSC can read session
 * via `await cookies()` without touching localStorage.
 *
 * These are intentionally readable by JS (same threat model as localStorage).
 * Do not put refresh tokens in cookies.
 */
export const SESSION_COOKIE = {
  ACCESS_TOKEN: "narbit_access_token",
  USER_UUID: "narbit_user_uuid",
} as const;

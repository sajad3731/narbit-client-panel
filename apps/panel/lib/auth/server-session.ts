import { cookies } from "next/headers";
import { getAuthMode } from "@/lib/bff/auth-mode";
import { BFF_COOKIE } from "@/lib/bff/cookie-names";
import { SESSION_COOKIE } from "./session-cookie-names";

export type ServerAuthSession = {
  accessToken: string;
  userUuid: string;
};

/**
 * Read the session cookies for RSC prefetch.
 * Returns null when the user has not authenticated on this browser yet.
 *
 * Cookie mode reads the HttpOnly pair set by the BFF, falling back to the
 * legacy cookies on the one request where `proxy.ts` migrates a legacy session
 * (its new Set-Cookie lines are not visible to this render). Legacy mode reads
 * the cookies the client mirrors after login / auth init.
 */
export async function getServerAuthSession(): Promise<ServerAuthSession | null> {
  const jar = await cookies();
  const read = (accessName: string, uuidName: string) => {
    const accessTokenRaw = jar.get(accessName)?.value;
    const userUuidRaw = jar.get(uuidName)?.value;
    if (!accessTokenRaw || !userUuidRaw) return null;
    try {
      return {
        accessToken: decodeURIComponent(accessTokenRaw),
        userUuid: decodeURIComponent(userUuidRaw),
      };
    } catch {
      return null;
    }
  };

  const legacy = () =>
    read(SESSION_COOKIE.ACCESS_TOKEN, SESSION_COOKIE.USER_UUID);
  if (getAuthMode() !== "cookie") return legacy();
  return read(BFF_COOKIE.ACCESS_TOKEN, BFF_COOKIE.USER_UUID) ?? legacy();
}

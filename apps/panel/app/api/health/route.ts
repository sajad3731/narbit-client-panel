import { connection } from "next/server";

/**
 * Connectivity probe target for `lib/pwa/reachability.ts`.
 *
 * `navigator.onLine` only reports whether a network interface exists — it is
 * `true` on a captive portal and on a filtered connection that drops every real
 * request. The "try again" button on the offline page needs a request that
 * actually leaves the device, and this is the cheapest same-origin one.
 *
 * The service worker skips everything under `/api/`, so this can never be
 * answered from Cache Storage — a cached 204 would report "online" while the
 * device is offline, which is the exact failure this endpoint exists to avoid.
 */

/**
 * `connection()` is the Cache Components replacement for
 * `export const dynamic = "force-dynamic"`, which `cacheComponents` rejects
 * outright. It also keeps the route out of static generation, where Next's
 * build-time Response shim refuses to construct a 204.
 */
async function respond(): Promise<Response> {
  await connection();

  return new Response(null, {
    status: 204,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

export async function GET(): Promise<Response> {
  return respond();
}

/** The probe uses HEAD; Next does not derive it from GET for route handlers. */
export async function HEAD(): Promise<Response> {
  return respond();
}

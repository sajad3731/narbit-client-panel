import { cacheLife, cacheTag } from "next/cache";
import {
  contentGetCoinPageBundle,
  type CoinPagePublicOutputDTOV1,
  type CurrencyType,
} from "@narbit/data";

/**
 * Outcome of a coin-page read.
 *
 * `missing` and `unavailable` both produce a `null` coin, but they are not the
 * same thing and the route must not treat them alike:
 *
 * - `missing`   — the backend says this ticker does not exist (`/markets/aaa`).
 *                 The route has to answer 404.
 * - `unavailable` — the content API failed or is unreachable. The coin may well
 *                 be real, so the page renders its degraded empty state rather
 *                 than claiming the URL does not exist.
 */
export type CoinPageResult =
  | { status: "ok"; coin: CoinPagePublicOutputDTOV1 }
  | { status: "missing" }
  | { status: "unavailable" };

/**
 * Statuses that mean "no such coin".
 *
 * The bundle endpoint validates the ticker against the backend's currency
 * enum, so an unknown code comes back as 422 VALIDATION_ERROR, not 404 — but
 * a published coin that is later withdrawn answers 404, and both mean the URL
 * is not a real page.
 */
const MISSING_STATUSES = new Set([400, 404, 422]);

/**
 * Cached read for the coin landing page.
 *
 * Under Cache Components (`cacheComponents: true`) the legacy fetch options —
 * `cache: "no-store"` and `next: { revalidate }` — are NOT cache signals. Any
 * server IO that is not inside a `"use cache"` function counts as dynamic, so
 * the section reading it drops out of the prerendered shell and only exists
 * after hydration. That is how the coin page came to ship 832 characters of
 * HTML with no <h1>, no description, no FAQ and no structured data.
 *
 * `use cache` also dedupes within a render, so this replaces the `cache()`
 * wrapper the page used to hold.
 *
 * Two rules this function has to respect:
 *
 * 1. Only serializable data may cross the cache boundary — `customFetch` also
 *    returns a `Headers` instance, which is not.
 * 2. The failure has to be caught INSIDE the cache boundary. A `use cache`
 *    call that rejects fails the cache fill itself, which aborts the prerender
 *    even when the caller wraps it in try/catch — so an unreachable content API
 *    would break `next build` rather than degrade one section. The same rule is
 *    why `notFound()` is NOT called here: throwing the notFound signal out of a
 *    cache fill is the same hazard. The caller reads `status` and calls it.
 */
export async function getCoinPageResult(code: string): Promise<CoinPageResult> {
  "use cache";
  cacheLife("hours");
  cacheTag("coin-page", `coin-page-${code.toUpperCase()}`);

  try {
    const res = await contentGetCoinPageBundle(
      code.toUpperCase() as CurrencyType
    );
    return { status: "ok", coin: res.data };
  } catch (err) {
    // `customFetch` throws the parsed error body with the HTTP status attached.
    const status = (err as { status?: number } | null)?.status;

    if (typeof status === "number" && MISSING_STATUSES.has(status)) {
      return { status: "missing" };
    }

    console.error(`[coin-page] fetch failed for ${code}:`, err);
    return { status: "unavailable" };
  }
}

/**
 * Content-only accessor for sections that just render what they get.
 *
 * Returns `null` for both a missing coin and a failed read — by the time a
 * section runs, the route has already turned a missing coin into a 404.
 */
export async function getCoinPage(
  code: string
): Promise<CoinPagePublicOutputDTOV1 | null> {
  const result = await getCoinPageResult(code);
  return result.status === "ok" ? result.coin : null;
}

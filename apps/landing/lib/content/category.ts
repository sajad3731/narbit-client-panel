/**
 * Cached reads for /markets/category/[category].
 *
 * See {@link file://./coin.ts} for why `"use cache"` is required rather than
 * `cache: "no-store"` / `next: { revalidate }`, and why the failures below are
 * caught inside the cache boundary rather than by the caller.
 */
import { cacheLife, cacheTag } from "next/cache";
import {
  contentGetCategoryBySlug,
  contentListCategoryFaqs,
  type CoinCategoryPublicOutputDTOV1,
  type CoinFaqPublicOutputDTOV1,
} from "@narbit/data";

/**
 * Outcome of a category read.
 *
 * Mirrors {@link file://./coin.ts}: `missing` and `unavailable` both yield a
 * `null` category, but only `missing` means the URL is not a real page.
 *
 * - `missing`     — the content API says no such slug (`/markets/category/zzz`).
 *                   The route has to answer 404.
 * - `unavailable` — the content API failed or is unreachable. The category may
 *                   well exist, so a transient outage must not 404 (and so
 *                   de-index) a real category page.
 */
export type CategoryResult =
  | { status: "ok"; category: CoinCategoryPublicOutputDTOV1 }
  | { status: "missing" }
  | { status: "unavailable" };

/**
 * Statuses that mean "no such category".
 *
 * An unknown slug comes back as 404 CONTENT_NOT_FOUND; 400/422 cover a slug
 * the API rejects as malformed before it ever looks it up.
 */
const MISSING_STATUSES = new Set([400, 404, 422]);

/**
 * Status-aware category read.
 *
 * `notFound()` is deliberately NOT called in here. Throwing the notFound
 * signal out of a `"use cache"` fill aborts the prerender the same way a
 * rejected fetch does — which is the reason the failures below are caught
 * inside the cache boundary at all. The route reads `status` and calls it.
 */
export async function getCategoryResult(slug: string): Promise<CategoryResult> {
  "use cache";
  cacheLife("hours");
  cacheTag("coin-category", `coin-category-${slug.toLowerCase()}`);

  try {
    const res = await contentGetCategoryBySlug(slug);
    return { status: "ok", category: res.data };
  } catch (err) {
    // `customFetch` throws the parsed error body with the HTTP status attached.
    const status = (err as { status?: number } | null)?.status;

    if (typeof status === "number" && MISSING_STATUSES.has(status)) {
      return { status: "missing" };
    }

    console.error(`[coin-category] fetch failed for ${slug}:`, err);
    return { status: "unavailable" };
  }
}

/**
 * Content-only accessor for sections that just render what they get.
 *
 * Returns `null` for both a missing category and a failed read — by the time a
 * section runs, the route has already turned a missing slug into a 404.
 */
export async function getCategoryBySlug(
  slug: string
): Promise<CoinCategoryPublicOutputDTOV1 | null> {
  const result = await getCategoryResult(slug);
  return result.status === "ok" ? result.category : null;
}

/** FAQ entries for one category — visible accordion and FAQPage JSON-LD alike. */
export async function getCategoryFaqs(
  slug: string
): Promise<CoinFaqPublicOutputDTOV1[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("coin-category", `coin-category-faqs-${slug.toLowerCase()}`);

  try {
    const res = await contentListCategoryFaqs(slug, { page: 1, page_size: 20 });
    return res.data.items ?? [];
  } catch (err) {
    console.error(`[coin-category-faqs] fetch failed for ${slug}:`, err);
    return [];
  }
}

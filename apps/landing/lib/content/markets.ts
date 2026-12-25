import { cacheLife, cacheTag } from "next/cache";
import {
  contentGetMarketsOverview,
  contentListGlobalFaqs,
  type CoinFaqListPublicOutputDTOV1,
  type MarketsOverviewPublicOutputDTOV1,
} from "@narbit/data";

/**
 * Both reads below degrade to empty instead of throwing.
 *
 * They are now rendered inside the prerendered shell, so an uncaught failure
 * during `next build` takes down the whole build rather than one request. The
 * request-time render still fetches for real — a visitor sees the live table
 * either way — so an empty shell is a strictly smaller loss than a failed
 * deploy. Same trade-off `fetchSitemapData` already makes.
 */
const EMPTY_OVERVIEW: MarketsOverviewPublicOutputDTOV1 = {
  categories: [],
  stats: { items: [], total: 0 },
};

const EMPTY_FAQS: CoinFaqListPublicOutputDTOV1 = {
  items: [],
  total: 0,
  page: 1,
  page_size: 20,
};

/**
 * Cached reads shared by /markets and /markets/category/[category].
 *
 * See {@link file://./coin.ts} for why `"use cache"` is required rather than
 * `cache: "no-store"` / `next: { revalidate }`.
 */

export const MARKETS_PAGE_SIZE = 10;

export interface MarketsOverviewParams {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
}

/**
 * Coin table behind the market hub.
 *
 * Prices move, but this is also the only crawlable index of every coin page, so
 * it must be prerenderable. A minutes-long cache keeps the listed numbers close
 * enough while putting the whole table — names, prices and `/markets/<code>`
 * links — into the static HTML.
 */
export async function getMarketsOverview({
  page = 1,
  pageSize = MARKETS_PAGE_SIZE,
  search,
  category,
}: MarketsOverviewParams): Promise<MarketsOverviewPublicOutputDTOV1> {
  "use cache";
  cacheLife("minutes");
  cacheTag("markets-overview");

  try {
    const res = await contentGetMarketsOverview({
      page,
      page_size: pageSize,
      search,
      category: category && category !== "ALL" ? category : undefined,
    });
    return res.data;
  } catch (err) {
    console.error("[markets-overview] fetch failed:", err);
    return EMPTY_OVERVIEW;
  }
}

/**
 * Every coin and category the market surface links to.
 *
 * `fetchSitemapData` lists only the coins and categories that have a published
 * content article, which is the right set for sitemap.xml but a strict subset
 * of what exists: the coin table on /markets links `/markets/<code>` for every
 * tradable coin, article or not. Feeding `generateStaticParams` the sitemap set
 * alone is what left real coins like HYPE outside the prerendered param space.
 *
 * That gap only mattered once the market routes moved to `dynamicParams = false`
 * — an unlisted param is now a hard 404 rather than a render-on-demand page, so
 * this set has to be the whole linked surface or a real coin disappears.
 *
 * A single page at the API's maximum `page_size` (100 — it rejects more with a
 * 422): there are ~15 coins, so paging here would multiply build-time requests
 * to save nothing.
 *
 * Degrades to empty like every other read in this file; the caller unions the
 * result with the sitemap feed, so a failure here costs coverage, not a build.
 */
export async function getLinkedMarketSlugs(): Promise<{
  coins: string[];
  categories: string[];
}> {
  "use cache";
  cacheLife("hours");
  cacheTag("markets-overview");

  try {
    const res = await contentGetMarketsOverview({ page: 1, page_size: 100 });
    const data = res.data;

    return {
      coins: (data.stats?.items ?? [])
        .map((item) => item.currency?.code)
        .filter((code): code is string => Boolean(code)),
      categories: (data.categories ?? [])
        .map((cat) => cat.slug)
        .filter((slug): slug is string => Boolean(slug)),
    };
  } catch (err) {
    console.error("[markets-overview] slug fetch failed:", err);
    return { coins: [], categories: [] };
  }
}

/** Site-wide FAQ, used for both the visible accordion and its FAQPage JSON-LD. */
export async function getGlobalFaqs(): Promise<CoinFaqListPublicOutputDTOV1> {
  "use cache";
  cacheLife("hours");
  cacheTag("global-faqs");

  try {
    const res = await contentListGlobalFaqs({ page: 1, page_size: 20 });
    return res.data;
  } catch (err) {
    console.error("[global-faqs] fetch failed:", err);
    return EMPTY_FAQS;
  }
}

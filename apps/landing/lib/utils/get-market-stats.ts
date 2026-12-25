import { apiFetch } from "@narbit/data/demo";
import { cacheLife, cacheTag } from "next/cache";
import {
  type GetMarketStatsOutputDTOV2,
  type GetMarketStatsV2Normalized,
  normalizeMarketStatsV2,
} from "@narbit/data";
import { getPricesGetMarketStatsV2Url } from "@narbit/data/fetchers/prices";
import { getApiBaseUrl } from "@/lib/utils/api-base-url";
import { marketStatsParams } from "@/lib/utils/market-stats";

/**
 * Server-side fetch for GET /api/v2/prices/market-stats, normalized like the
 * client hook (Toman, `irt_items`). Read the coin's row with
 * `pickMarketStatsItem` (lib/utils/market-stats.ts).
 *
 * Previously copy-pasted verbatim into HeroSection.tsx and MarketDetail.tsx;
 * the two had already begun to be maintained separately, and the USDT quote
 * rule is exactly the kind of thing that would have landed in only one of them.
 *
 * This used to be `cache: "no-store"`. Under Cache Components that makes every
 * caller dynamic, which took the coin page's <h1>, coin name, description and
 * market-info table out of the prerendered HTML entirely. A short `use cache`
 * window puts them back while keeping the numbers close to live; the client
 * price card still refetches every 30s on top.
 *
 * Returns `null` rather than throwing, and catches inside the cache boundary:
 * a `use cache` call that rejects fails the cache fill and aborts the whole
 * prerender, so a price-endpoint blip would break `next build` instead of
 * leaving one section empty. See lib/content/coin.ts.
 *
 * The URL comes from the generated builder with the same params as the client
 * hooks, so `currency_types` goes out as repeated keys: a hand-built
 * `URLSearchParams({ currency_types })` sends a list as one comma-joined value,
 * which the API rejects with 422.
 */
export async function getMarketStats(
  code: string,
  page = 1,
  pageSize = 1
): Promise<GetMarketStatsV2Normalized | null> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });
  cacheTag("market-stats", `market-stats-${code.toUpperCase()}`);

  const path = getPricesGetMarketStatsV2Url(
    marketStatsParams(code, page, pageSize)
  );

  try {
    const res = await apiFetch(`${getApiBaseUrl()}${path}`);

    if (!res.ok) {
      console.error(
        `[market-stats] ${res.status} ${res.statusText} for ${code}`
      );
      return null;
    }

    return normalizeMarketStatsV2(
      (await res.json()) as GetMarketStatsOutputDTOV2
    );
  } catch (err) {
    console.error(`[market-stats] fetch failed for ${code}:`, err);
    return null;
  }
}

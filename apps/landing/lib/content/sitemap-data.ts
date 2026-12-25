import { apiFetch } from "@narbit/data/demo";
import { cacheLife, cacheTag } from "next/cache";
import { getApiBaseUrl } from "@/lib/utils/api-base-url";

export type SitemapApiResponse = {
  coins: string[];
  categories: { slug: string }[];
};

const EMPTY: SitemapApiResponse = { coins: [], categories: [] };

/**
 * Cache Components refuses an empty `generateStaticParams`. When the sitemap
 * feed has no coins or categories (unpublished content, fetch failure, empty
 * env) we still emit this slug so `next build` can validate the route.
 * Pages must treat it as missing and call `notFound()`.
 *
 * Not used by `app/sitemap.ts` — a missing crawl entry is fine, a failed
 * build is not.
 */
export const BUILD_VALIDATION_SLUG = "__placeholder__";

export function slugsOrBuildPlaceholder(slugs: string[]): string[] {
  return slugs.length > 0 ? slugs : [BUILD_VALIDATION_SLUG];
}

/**
 * Coin + category slugs that make up the crawlable market surface.
 *
 * Shared by `app/sitemap.ts` and the `generateStaticParams` of the market
 * routes so both agree on what exists and the fetch is deduped rather than
 * issued twice. Failures degrade to empty: sitemap.xml just omits those
 * URLs. `generateStaticParams` must still emit {@link BUILD_VALIDATION_SLUG}.
 *
 * `use cache` — not `next: { revalidate }`, which Cache Components ignores —
 * is what gives `/sitemap.xml` a revalidate window. Without it the route is
 * frozen at build time and a newly published coin never appears in the sitemap
 * until the next deploy.
 */
export async function fetchSitemapData(): Promise<SitemapApiResponse> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 3600, expire: 86400 });
  cacheTag("sitemap");

  const base = getApiBaseUrl();
  if (!base) {
    console.warn("[sitemap] NEXT_PUBLIC_API_URL is unset, returning empty");
    return EMPTY;
  }

  const url = `${base}/api/v1/content/sitemap`;
  try {
    const res = await apiFetch(url);
    if (!res.ok) {
      console.warn(`[sitemap] ${res.status} ${res.statusText} from ${url}`);
      return EMPTY;
    }
    const data = (await res.json()) as SitemapApiResponse;
    return {
      coins: data.coins ?? [],
      categories: data.categories ?? [],
    };
  } catch (err) {
    console.error("[sitemap] fetch failed:", err);
    return EMPTY;
  }
}

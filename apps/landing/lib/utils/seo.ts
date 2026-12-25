/** Canonical origin for every absolute URL the app emits. */
export const BASE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL || "https://narbit-landing-demo.sajad-mahdian.workers.dev"
).replace(/\/$/, "");

/**
 * Last time the marketing copy meaningfully changed.
 *
 * JSON-LD `dateModified` used to be `new Date().toISOString()`, which is
 * synchronous IO during prerender — a hard build error under Cache Components,
 * and a meaningless "modified just now" signal to crawlers either way. Bump
 * this by hand when the page content actually changes.
 */
export const CONTENT_LAST_MODIFIED = "2026-08-22T00:00:00.000Z";

/**
 * `/faq/withdrawal-times` was published after {@link CONTENT_LAST_MODIFIED}, so it
 * carries its own date — a `dateModified` older than `datePublished` is an
 * invalid signal. Bump this when the PAYA schedule or copy changes.
 */
export const WITHDRAWAL_TIMES_LAST_MODIFIED = "2026-10-21T00:00:00.000Z";

/**
 * Shared social card (1200x630).
 *
 * Every page must set this explicitly. The `opengraph-image` file convention
 * looks tidier, but Next only merges it into pages that do NOT declare their
 * own `openGraph` object — and most pages here do, so they silently shipped
 * without an image. The previous value was the 64x64 `logo.webp`, below the
 * minimum size every social platform accepts.
 */
export const OG_IMAGE = {
  url: "/assets/images/og/narbit-og.png",
  width: 1200,
  height: 630,
  alt: "Narbit — example.com",
} as const;

/**
 * Canonical URL for a page. The site is Persian-only on unprefixed URLs, so
 * there is no `languages` / hreflang map.
 *
 * @param pathname path, e.g. "/about" or "/" for home
 */
export function alternatesFor(pathname: string = "/") {
  return { canonical: canonicalUrl(pathname) };
}

/** Absolute canonical URL of the page. */
export function canonicalUrl(pathname: string = "/") {
  return pathname === "/" ? `${BASE_URL}/` : `${BASE_URL}${pathname}`;
}

/** Indexing directive shared by every indexable page. */
export function robotsFor() {
  return { index: true, follow: true };
}

/** OpenGraph locale + image fields. */
export function openGraphLocale() {
  return {
    locale: "fa_IR",
    images: [OG_IMAGE],
  };
}

/** Twitter card fields shared by every page. */
export function twitterCard(title?: string, description?: string) {
  return {
    card: "summary_large_image" as const,
    site: "@narbit",
    creator: "@narbit",
    title,
    description,
    images: [OG_IMAGE],
  };
}

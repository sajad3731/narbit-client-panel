import { locales, defaultLocale } from "../config";
import type { Locale } from "../types";

/**
 * Build the public URL for a path in a given locale.
 *
 * `defaultLocale` is served WITHOUT a prefix (`/about`, not `/fa/about`), so
 * every locale-prefixed helper below has to special-case it. Getting this wrong
 * emits hreflang/canonical/sitemap URLs that 308-redirect, which search engines
 * treat as a weaker signal than a direct 200.
 */
export function localizedPath(locale: Locale, pathname: string = ""): string {
  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const clean = normalized === "/" ? "" : normalized.replace(/\/$/, "");

  if (locale === defaultLocale) {
    return clean || "/";
  }

  return `/${locale}${clean}`;
}

/** Absolute URL for a path in a given locale. */
export function localizedUrl(
  baseUrl: string,
  locale: Locale,
  pathname: string = ""
): string {
  const origin = baseUrl.replace(/\/$/, "");
  const path = localizedPath(locale, pathname);
  return path === "/" ? `${origin}/` : `${origin}${path}`;
}

export interface AlternateLink {
  hrefLang: string;
  href: string;
}

/**
 * Create alternate links for SEO (hreflang tags)
 *
 * @param baseUrl - Base URL of the site (e.g., "https://example.com")
 * @param pathname - Current pathname without locale prefix (e.g., "/about")
 *
 * @example
 * ```ts
 * const alternates = createAlternateLinks("https://example.com", "/about");
 * // Returns:
 * // [
 * //   { hrefLang: "en", href: "https://example.com/en/about" },
 * //   { hrefLang: "fa", href: "https://example.com/about" },
 * //   { hrefLang: "x-default", href: "https://example.com/about" }
 * // ]
 * ```
 */
export function createAlternateLinks(
  baseUrl: string,
  pathname: string = ""
): AlternateLink[] {
  const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;

  const alternates: AlternateLink[] = locales.map((locale) => ({
    hrefLang: locale,
    href: localizedUrl(baseUrl, locale, normalizedPath),
  }));

  // Add x-default pointing to the default locale
  alternates.push({
    hrefLang: "x-default",
    href: localizedUrl(baseUrl, defaultLocale, normalizedPath),
  });

  return alternates;
}

export interface MetadataAlternates {
  canonical: string;
  languages: Record<string, string>;
}

/**
 * Get metadata alternates for Next.js Metadata API
 *
 * @example
 * ```ts
 * // app/[lang]/page.tsx
 * export async function generateMetadata({ params }): Promise<Metadata> {
 *   const alternates = getMetadataAlternates(
 *     "https://example.com",
 *     "/about",
 *     params.lang
 *   );
 *
 *   return {
 *     alternates,
 *   };
 * }
 * ```
 */
export function getMetadataAlternates(
  baseUrl: string,
  pathname: string = "",
  currentLocale: Locale = defaultLocale
): MetadataAlternates {
  const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;

  const languages: Record<string, string> = {};

  for (const locale of locales) {
    languages[locale] = localizedUrl(baseUrl, locale, normalizedPath);
  }

  // x-default points to default locale
  languages["x-default"] = localizedUrl(baseUrl, defaultLocale, normalizedPath);

  return {
    canonical: localizedUrl(baseUrl, currentLocale, normalizedPath),
    languages,
  };
}

/**
 * Generate sitemap entries for all locales
 *
 * @example
 * ```ts
 * // app/sitemap.ts
 * import { generateSitemapEntries } from "@narbit/i18n/server";
 *
 * export default function sitemap() {
 *   const pages = ["/", "/about", "/contact"];
 *   return generateSitemapEntries("https://example.com", pages);
 * }
 * ```
 */
export function generateSitemapEntries(
  baseUrl: string,
  paths: string[],
  lastModified: Date = new Date()
): {
  url: string;
  lastModified: Date;
  alternates: { languages: Record<string, string> };
}[] {
  return paths.flatMap((path) => {
    const languages: Record<string, string> = {};
    for (const l of locales) {
      languages[l] = localizedUrl(baseUrl, l, path);
    }
    languages["x-default"] = localizedUrl(baseUrl, defaultLocale, path);

    return locales.map((locale) => ({
      url: localizedUrl(baseUrl, locale, path),
      lastModified,
      alternates: { languages },
    }));
  });
}

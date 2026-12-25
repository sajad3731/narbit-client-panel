/**
 * Default locale constant
 * This matches the default locale from @narbit/i18n
 */
const DEFAULT_LOCALE = "fa" as const;

/**
 * Build a locale-aware path
 *
 * For the default locale (fa), returns the path without locale prefix.
 * For non-default locales (en), returns the path with locale prefix.
 *
 * @param locale - The locale code (e.g., 'fa', 'en')
 * @param path - The path to build (e.g., '/signin', '/profile', '/')
 * @returns The locale-aware path
 *
 * @example
 * ```ts
 * buildLocalePath('fa', '/signin') // Returns '/signin'
 * buildLocalePath('en', '/signin') // Returns '/en/signin'
 * buildLocalePath('fa', '/') // Returns '/'
 * buildLocalePath('en', '/') // Returns '/en'
 * ```
 */
export function buildLocalePath(locale: string, path: string = "/"): string {
  // Normalize path to always start with /
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  // For default locale, return path without locale prefix
  // if (locale === DEFAULT_LOCALE) {
  return normalizedPath;
  // }

  // For non-default locales, add locale prefix
  // return `/${locale}${normalizedPath}`;
}

/**
 * Build a root path for a given locale
 *
 * For the default locale (fa), returns '/'.
 * For non-default locales (en), returns '/{locale}'.
 *
 * @param locale - The locale code (e.g., 'fa', 'en')
 * @returns The root path for the locale
 *
 * @example
 * ```ts
 * buildLocaleRoot('fa') // Returns '/'
 * buildLocaleRoot('en') // Returns '/en'
 * ```
 */
export function buildLocaleRoot(locale: string): string {
  if (locale === DEFAULT_LOCALE) {
    return "/";
  }
  return `/${locale}`;
}

/**
 * Build a locale-aware path from path segments
 *
 * Combines multiple path segments and applies locale handling.
 *
 * @param locale - The locale code (e.g., 'fa', 'en')
 * @param segments - Path segments to combine (e.g., ['login'], ['profile', 'settings'])
 * @returns The locale-aware path
 *
 * @example
 * ```ts
 * buildLocalePathFromSegments('fa', ['login']) // Returns '/signin'
 * buildLocalePathFromSegments('en', ['login']) // Returns '/en/signin'
 * buildLocalePathFromSegments('fa', ['profile', 'settings']) // Returns '/profile/settings'
 * buildLocalePathFromSegments('en', ['profile', 'settings']) // Returns '/en/profile/settings'
 * ```
 */
export function buildLocalePathFromSegments(
  locale: string,
  ...segments: string[]
): string {
  // Filter out empty segments and join
  const path = "/" + segments.filter(Boolean).join("/");
  return buildLocalePath(locale, path);
}

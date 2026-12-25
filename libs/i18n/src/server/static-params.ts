import { locales } from "../config";
import type { Locale } from "../types";

/**
 * Generate static params for Next.js generateStaticParams
 *
 * @example
 * ```ts
 * // app/[lang]/page.tsx
 * export function generateStaticParams() {
 *   return generateI18nStaticParams();
 * }
 * // Returns: [{ lang: "en" }, { lang: "fa" }]
 * ```
 */
export function generateI18nStaticParams(): { lang: Locale }[] {
  return locales.map((locale) => ({ lang: locale }));
}

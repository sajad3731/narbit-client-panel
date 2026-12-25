import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  locales,
  defaultLocale,
  defaultCookieOptions,
  isValidLocale,
} from "./config";
import type { Locale } from "./types";

/**
 * Get the preferred locale from the request.
 *
 * Priority:
 * 1. Cookie (NEXT_LOCALE) — set only by an explicit user choice, or by this
 *    middleware once a locale-prefixed URL has been visited.
 * 2. Default locale.
 *
 * `Accept-Language` is deliberately NOT consulted by default. A visitor whose
 * browser advertises `en` must still land on the default locale (fa) the first
 * time; English is reachable only by an explicit switch. Opt back in per-app
 * with `createI18nMiddleware({ detectFromHeader: true })`.
 */
function getLocale(request: NextRequest, detectFromHeader: boolean): Locale {
  // An explicit choice always wins.
  const cookieLocale = request.cookies.get(defaultCookieOptions.name)?.value;
  if (cookieLocale && isValidLocale(cookieLocale)) {
    return cookieLocale;
  }

  if (!detectFromHeader) {
    return defaultLocale;
  }

  return matchAcceptLanguage(request.headers.get("accept-language"));
}

/**
 * Minimal `Accept-Language` matcher, used only when `detectFromHeader` is on.
 * Picks the highest-q language whose base tag is a supported locale.
 */
function matchAcceptLanguage(header: string | null): Locale {
  if (!header) return defaultLocale;

  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return {
        base: (tag ?? "").trim().toLowerCase().split("-")[0],
        q: q ? Number.parseFloat(q.slice(2)) : 1,
      };
    })
    .filter((entry) => entry.base && !Number.isNaN(entry.q))
    .sort((a, b) => b.q - a.q);

  for (const { base } of ranked) {
    if (locales.includes(base as Locale)) {
      return base as Locale;
    }
  }

  return defaultLocale;
}

/**
 * Check if the pathname starts with a locale
 */
function pathnameHasLocale(pathname: string): boolean {
  return locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );
}

/**
 * Paths that should be excluded from locale routing
 */
const excludedPaths = [
  "/api",
  "/_next",
  "/static",
  "/favicon.ico",
  "/robots.txt",
  "/sitemap.xml",
  "/manifest.json",
];

export interface CreateI18nMiddlewareOptions {
  /** Custom excluded paths */
  excludePaths?: string[];
  /** Whether to set locale cookie on redirect */
  setCookie?: boolean;
  /**
   * Fall back to the `Accept-Language` header when no `NEXT_LOCALE` cookie is
   * present. Off by default so a first-time visitor always gets `defaultLocale`
   * regardless of their browser language.
   */
  detectFromHeader?: boolean;
}

/**
 * Create i18n middleware / proxy handler for Next.js 14–16.
 *
 * Next.js 16: export this from `proxy.ts` as `proxy` (middleware.ts renamed).
 *
 * @example
 * ```ts
 * // proxy.ts (Next.js 16+)
 * import { createI18nMiddleware } from "@narbit/i18n/middleware";
 *
 * export const proxy = createI18nMiddleware();
 *
 * export const config = {
 *   matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
 * };
 * ```
 */
export function createI18nMiddleware(
  options: CreateI18nMiddlewareOptions = {}
) {
  const {
    excludePaths = [],
    setCookie = true,
    detectFromHeader = false,
  } = options;
  const allExcludedPaths = [...excludedPaths, ...excludePaths];

  return function middleware(request: NextRequest): NextResponse | undefined {
    const { pathname } = request.nextUrl;

    // Skip excluded paths
    if (
      allExcludedPaths.some((path) => pathname.startsWith(path)) ||
      pathname.includes(".")
    ) {
      return;
    }

    // Check if pathname already has a locale
    const hasLocale = pathnameHasLocale(pathname);

    if (hasLocale) {
      // Extract locale from pathname and set cookie
      const pathLocale = pathname.split("/")[1] as Locale;

      if (setCookie && isValidLocale(pathLocale)) {
        const response = NextResponse.next();
        response.cookies.set({
          name: defaultCookieOptions.name,
          value: pathLocale,
          maxAge: defaultCookieOptions.maxAge,
          path: defaultCookieOptions.path,
          sameSite: defaultCookieOptions.sameSite,
          secure: defaultCookieOptions.secure,
        });
        return response;
      }

      return;
    }

    // Special handling for root path: always rewrite to /fa (default locale)
    if (pathname === "/") {
      const rewriteUrl = new URL(`/${defaultLocale}`, request.url);
      rewriteUrl.search = request.nextUrl.search;

      const response = NextResponse.rewrite(rewriteUrl);

      // Set cookie for future requests
      if (setCookie) {
        response.cookies.set({
          name: defaultCookieOptions.name,
          value: defaultLocale,
          maxAge: defaultCookieOptions.maxAge,
          path: defaultCookieOptions.path,
          sameSite: defaultCookieOptions.sameSite,
          secure: defaultCookieOptions.secure,
        });
      }

      return response;
    }

    // Get the locale to use for other paths
    const locale = getLocale(request, detectFromHeader);

    // For default locale, rewrite (URL stays the same)
    // For non-default locales, redirect (URL changes to show locale)
    if (locale === defaultLocale) {
      const rewriteUrl = new URL(`/${locale}${pathname}`, request.url);
      rewriteUrl.search = request.nextUrl.search;

      const response = NextResponse.rewrite(rewriteUrl);

      // Set cookie for future requests
      if (setCookie) {
        response.cookies.set({
          name: defaultCookieOptions.name,
          value: locale,
          maxAge: defaultCookieOptions.maxAge,
          path: defaultCookieOptions.path,
          sameSite: defaultCookieOptions.sameSite,
          secure: defaultCookieOptions.secure,
        });
      }

      return response;
    }

    // Redirect to locale-prefixed path for non-default locales
    const newUrl = new URL(`/${locale}${pathname}`, request.url);

    // Preserve search params
    newUrl.search = request.nextUrl.search;

    const response = NextResponse.redirect(newUrl);

    // Set cookie for future requests
    if (setCookie) {
      response.cookies.set({
        name: defaultCookieOptions.name,
        value: locale,
        maxAge: defaultCookieOptions.maxAge,
        path: defaultCookieOptions.path,
        sameSite: defaultCookieOptions.sameSite,
        secure: defaultCookieOptions.secure,
      });
    }

    return response;
  };
}

/**
 * Middleware config matcher for i18n routes
 */
export const i18nMiddlewareMatcher = [
  // Match all pathnames except static files and api routes
  "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
];

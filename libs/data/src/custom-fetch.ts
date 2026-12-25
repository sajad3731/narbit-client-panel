/**
 * Auth-aware fetch for Orval-generated clients.
 *
 * - Client (React Query): omit `cache` / `next` — RQ owns freshness.
 * - Server (RSC): pass `cache` + `next.revalidate` / `next.tags` explicitly.
 *
 * Auth: prefer per-request `accessToken` on the server so Node runtimes never
 * share a module-level bearer across concurrent users. Client apps may still
 * register `setAccessTokenGetter` once at init (e.g. mobileBridge).
 *
 * Display-type dispatch (TOAST/ALERT/VALIDATION/ACTION) stays in the panel
 * QueryClient cache `onError` — this module stays decoupled from toasts.
 */

import { IS_DEMO } from "./demo/config";

/** Demo build: requests are answered by an in-memory mock, never the network. */
const send = async (url: string, init: RequestInit): Promise<Response> =>
  IS_DEMO ? (await import("./demo/server")).demoFetch(url, init) : fetch(url, init);

export type NextFetchCacheOptions = {
  revalidate?: number | false;
  tags?: string[];
};

/** Extends RequestInit with Next.js App Router fetch extensions + auth override. */
export type CustomFetchOptions = RequestInit & {
  cache?: RequestCache;
  next?: NextFetchCacheOptions;
  /** Per-request bearer override (preferred on RSC — avoids cross-request leaks). */
  accessToken?: string | null;
  /**
   * Do not invoke the `setOnUnauthorized` callback when this request gets a
   * 401. For requests sent while a session is already ending (logout revoke),
   * whose own 401 must not start another logout/redirect.
   */
  skipUnauthorizedHandler?: boolean;
};

let accessTokenGetter: (() => Promise<string | null>) | null = null;
let onUnauthorized: (() => void) | null = null;
let refreshHandler: (() => Promise<boolean>) | null = null;
let refreshInFlight: Promise<boolean> | null = null;
let baseUrlOverride: string | null = null;

/**
 * Force the API origin for every request, ahead of env and `<html>` lookups.
 * Call once at client app init; `null` restores the default lookup. Do not
 * call on the server, where the module is shared across requests.
 */
export function setBaseUrlOverride(baseUrl: string | null): void {
  baseUrlOverride = baseUrl;
}

/**
 * Set a function that returns the current access token (or null).
 * Call once at client app init. Do not register user-specific tokens on the
 * server via this setter — use `options.accessToken` per request instead.
 */
export function setAccessTokenGetter(
  getter: () => Promise<string | null>
): void {
  accessTokenGetter = getter;
}

/**
 * Set a callback to run when any API response has status 401 (Unauthorized).
 * Invoked only in the browser (`typeof window !== 'undefined'`).
 */
export function setOnUnauthorized(callback: () => void): void {
  onUnauthorized = callback;
}

/**
 * Set a function that tries to renew the session after a 401 and resolves
 * `true` on success. Browser only. When set, a 401 first awaits this handler
 * (one shared call for all requests that fail together), retries the request
 * once on success, and only then falls back to the `setOnUnauthorized`
 * callback. Requests with `skipUnauthorizedHandler` never trigger it.
 */
export function setRefreshHandler(
  handler: (() => Promise<boolean>) | null
): void {
  refreshHandler = handler;
}

function refreshSession(handler: () => Promise<boolean>): Promise<boolean> {
  refreshInFlight ??= handler()
    .catch(() => false)
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

/**
 * Runtime API origin.
 *
 * Order: the build-time public env var, then the value the app's root layout
 * stamps on `<html data-api-base-url>`, then the legacy `window.__API_BASE_URL__`
 * global.
 *
 * The attribute replaced an inline <script> that assigned that global. React
 * cannot execute a script it renders on the client, so the script warned on
 * every client render pass of the layout. The global is still read last so a
 * page served from an older cached HTML — or any other surface that still sets
 * it, such as a native bridge — keeps working.
 *
 * `setBaseUrlOverride` wins over all of these. Pass `""` in the browser to send
 * requests to the page's own origin, where a BFF proxy attaches auth from
 * HttpOnly cookies.
 */
const getBaseUrl = (): string => {
  if (baseUrlOverride !== null) return baseUrlOverride;
  if (
    typeof process !== "undefined" &&
    process.env?.NEXT_PUBLIC_API_URL != null
  ) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (typeof document !== "undefined") {
    const fromAttribute = document.documentElement?.dataset?.apiBaseUrl;
    if (fromAttribute) return fromAttribute;
  }
  if (
    typeof window !== "undefined" &&
    (window as unknown as { __API_BASE_URL__?: string }).__API_BASE_URL__
  ) {
    return (window as unknown as { __API_BASE_URL__: string }).__API_BASE_URL__;
  }
  return "";
};

/**
 * Orval serializes array query params with `Array#toString()`, which joins
 * items with a comma (`gift_code_variant_types=NORMAL%2CSOCIAL`).
 * FastAPI expects each item as its own key
 * (`gift_code_variant_types=NORMAL&gift_code_variant_types=SOCIAL`).
 */
function expandCommaSeparatedQueryParams(url: string): string {
  const queryIndex = url.indexOf("?");
  if (queryIndex === -1) return url;

  const path = url.slice(0, queryIndex);
  const query = url.slice(queryIndex + 1);
  if (!/[,]|%2c/i.test(query)) return url;

  const params = new URLSearchParams(query);
  const expanded = new URLSearchParams();
  let expandedAny = false;

  for (const [key, value] of params) {
    if (!value.includes(",")) {
      expanded.append(key, value);
      continue;
    }

    expandedAny = true;
    for (const part of value.split(",")) {
      if (part.length > 0) {
        expanded.append(key, part);
      }
    }
  }

  if (!expandedAny) return url;

  const nextQuery = expanded.toString();
  return nextQuery.length > 0 ? `${path}?${nextQuery}` : path;
}

const buildUrl = (path: string): string => {
  const base = getBaseUrl().replace(/\/$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return base ? `${base}${normalizedPath}` : normalizedPath;
};

function isServer(): boolean {
  return typeof window === "undefined";
}

/**
 * Strip Next-only fields on the client so browsers / RQ never see them.
 * On the server, forward them to `fetch` for the Next Data Cache.
 * Always strips `accessToken` (auth is applied via Authorization header only)
 * and `skipUnauthorizedHandler` (consumed by `customFetch` itself).
 */
function resolveFetchInit(options: CustomFetchOptions): RequestInit {
  const {
    accessToken: _token,
    skipUnauthorizedHandler: _skipUnauthorizedHandler,
    next,
    cache,
    ...rest
  } = options;

  if (!isServer()) {
    return { ...rest };
  }

  return {
    ...rest,
    ...(cache !== undefined ? { cache } : {}),
    ...(next !== undefined ? { next } : {}),
  };
}

export const customFetch = async <T>(
  url: string,
  options: CustomFetchOptions = {}
): Promise<T> => {
  const requestUrl = buildUrl(expandCommaSeparatedQueryParams(url));
  const headers = new Headers(options.headers);

  const token =
    options.accessToken !== undefined
      ? options.accessToken
      : accessTokenGetter
        ? await accessTokenGetter()
        : null;

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const init = { ...resolveFetchInit(options), headers };
  let response = await send(requestUrl, init);

  if (
    response.status === 401 &&
    !isServer() &&
    refreshHandler &&
    !options.skipUnauthorizedHandler &&
    (await refreshSession(refreshHandler))
  ) {
    response = await send(requestUrl, init);
  }

  const contentType = response.headers.get("content-type");
  let data: unknown;
  if (contentType?.includes("application/json")) {
    const text = await response.text();
    data = text ? JSON.parse(text) : null;
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    if (
      response.status === 401 &&
      typeof window !== "undefined" &&
      onUnauthorized &&
      !options.skipUnauthorizedHandler
    ) {
      onUnauthorized();
    }
    // Attach HTTP status so downstream 401 reconciliation works when `detail`
    // is absent (bare/framework 401s).
    if (data && typeof data === "object") {
      (data as { status?: number }).status = response.status;
    }
    throw data;
  }

  return { data, status: response.status, headers: response.headers } as T;
};

export type ErrorType<Error> = Error & { status?: number; data?: unknown };

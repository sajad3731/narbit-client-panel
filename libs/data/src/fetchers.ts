/**
 * @narbit/data/fetchers — plain async network functions (Orval `fetch` client).
 * Prefer this entry from Server Components / RSC prefetch. No React Query hooks.
 *
 * Pass Next cache opts + per-request `accessToken` via `CustomFetchOptions`
 * (e.g. `otcGetCurrencies({ next: { revalidate: 60 }, accessToken })` as a
 * typed variable — Orval still types the arg as `RequestInit`).
 */
export * from "./generated/fetchers";
export type { CustomFetchOptions, NextFetchCacheOptions } from "./custom-fetch";
export { customFetch } from "./custom-fetch";

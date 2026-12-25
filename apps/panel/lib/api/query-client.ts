/**
 * Panel QueryClient factory with global TOAST wiring.
 *
 * The TanStack Query `QueryCache`/`MutationCache` `onError` hooks are the correct
 * place for GLOBAL behavior (toasts) without coupling `libs/data` to the toast
 * system. They dispatch on `display_type`:
 *   - TOAST (and the generic fallback) → Sonner toast, here.
 *   - ALERT / VALIDATION / ACTION → form-scoped, handled by `useApiFormError` in
 *     the originating form (no-op here).
 *
 * 401 reconciliation: a 401 is never toasted here. On protected routes it is
 * session expiry, already handled by `onUnauthorized` (logout + redirect). On
 * `(auth)` routes it is an in-form credential error (ALERT), handled by the form.
 * See docs/API_ERRORS.md §1-§2.
 */
import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { dispatchApiError, getApiErrorStatus } from "@narbit/data";
import { getGenericApiErrorMessage } from "./generic-message";

/**
 * Freshness tiers, ordered by how expensive it is to show a stale value.
 *
 * This is a money surface: a stale balance is not a cosmetic bug, it is a number
 * someone makes a decision on. Rather than sprinkling ad-hoc `staleTime`s at
 * call sites, pick the tier that matches the consequence of being wrong and
 * spread it:
 *
 *   useLedgerGetUserBalance(params, { query: { ...CACHE_TIER.REALTIME } })
 *
 * Nothing here is ever written to Cache Storage or IndexedDB — see docs/PWA.md.
 * These caches are in-memory and die with the tab, which is deliberate.
 */
export const CACHE_TIER = {
  /** Balances, open orders, trade quotes, withdraw previews. Never show a cached number. */
  REALTIME: {
    staleTime: 0,
    gcTime: 30_000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  },
  /** Prices, tickers, market lists. Briefly stale is acceptable; hammering is not. */
  FAST: {
    staleTime: 5_000,
    gcTime: 60_000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  },
  /** KYC status, notifications, referral summaries. Changes on user action, not continuously. */
  SESSION: {
    staleTime: 60_000,
    gcTime: 5 * 60_000,
  },
  /** Profile, bank accounts, feature flags. Matches the existing FEATURES_STALE_TIME_MS. */
  PROFILE: {
    staleTime: 5 * 60_000,
    gcTime: 10 * 60_000,
  },
  /** Coin metadata, networks, fee and limit tables. Effectively config. */
  STATIC: {
    staleTime: 60 * 60_000,
    gcTime: 24 * 60 * 60_000,
  },
} as const;

/**
 * Retry policy. A 4xx is a verdict, not a hiccup — retrying an INSUFFICIENT_BALANCE
 * or a VALIDATION error three times just delays the error the user needs to see,
 * and on a 401 it multiplies the logout race. Retry transport failures only.
 */
function retryOnlyTransportErrors(
  failureCount: number,
  error: unknown
): boolean {
  const status = getApiErrorStatus(error);
  if (typeof status === "number" && status >= 400 && status < 500) return false;
  return failureCount < 2;
}

/**
 * Spread into a generated mutation hook to opt it out of the global error
 * toaster, for flows that surface the error themselves (inline OTP/password
 * errors, money confirmations, etc.):
 *   `useApiRouterTypeX(SUPPRESS_ERROR_TOAST)`
 */
export const SUPPRESS_ERROR_TOAST = {
  mutation: { meta: { suppressErrorToast: true } },
};

/** Query variant of {@link SUPPRESS_ERROR_TOAST}. */
export const SUPPRESS_QUERY_ERROR_TOAST = {
  query: { meta: { suppressErrorToast: true } },
};

/**
 * Opt-out flag a query/mutation can set in its `meta` to keep the global toaster
 * from firing — for flows that surface the error themselves (inline OTP/password
 * errors, etc.). Set `meta: { suppressErrorToast: true }` on the hook call.
 */
function isToastSuppressed(
  source: { meta?: Record<string, unknown> } | undefined
): boolean {
  return source?.meta?.suppressErrorToast === true;
}

function toastApiError(error: unknown): void {
  // Skip 401s — reconciled by the auth redirect or the in-form ALERT, never both.
  if (getApiErrorStatus(error) === 401) return;

  dispatchApiError(error, "fa", getGenericApiErrorMessage(), {
    // De-dupe by code so repeated background refetches collapse to one visible toast.
    toast: (message, detail) => toast.error(message, { id: detail.code }),
    // No detail (network / unknown / non-2xx no body) → one generic toast.
    fallback: (message) => toast.error(message, { id: "api-error-generic" }),
    // Form-scoped surfaces are handled by useApiFormError, not globally.
    alert: () => {},
    validation: () => {},
    action: () => {},
  });
}

/** Create the panel QueryClient with fa-only global error toasts. */
export function createPanelQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        retry: retryOnlyTransportErrors,
        // Explicit, because the offline UX depends on it: with `networkMode:
        // 'online'` React Query PAUSES queries while the browser reports no
        // connection instead of failing them. Failing them would push every
        // in-flight query through the QueryCache `onError` below and bury the
        // offline banner under a stack of network-error toasts.
        networkMode: "online",
      },
      mutations: {
        retry: false,
        networkMode: "online",
      },
    },
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (isToastSuppressed(query)) return;
        toastApiError(error);
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (isToastSuppressed(mutation)) return;
        toastApiError(error);
      },
    }),
  });
}

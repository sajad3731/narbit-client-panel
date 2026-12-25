import {
  dehydrate,
  HydrationBoundary,
  type QueryClient,
} from "@tanstack/react-query";
import { Suspense } from "react";
import { connection } from "next/server";
import { otcSearchBaseCurrencies } from "@narbit/data/fetchers/otc";
import { getServerAuthSession } from "@/lib/auth/server-session";
import {
  createServerQueryClient,
  serverAuthFetchOptions,
  toDehydratedQueryData,
} from "@/lib/api/server-query";
import { TradeClient } from "./trade-client";
import { TradePageSkeleton } from "./_components/trade-skeletons";
import { OTC_DEFAULT_BASE_PARAMS } from "./otc-base-currencies-params";

/** Mirrors Orval `getOtcSearchBaseCurrenciesQueryKey` without importing hooks. */
function otcSearchBaseCurrenciesQueryKey(
  userUuid: string,
  params: typeof OTC_DEFAULT_BASE_PARAMS
) {
  return [`/api/v1/users/${userUuid}/otc/markets/bases`, params] as const;
}

async function prefetchTradeQueries(
  queryClient: QueryClient,
  userUuid: string,
  accessToken: string
): Promise<void> {
  const request = serverAuthFetchOptions(accessToken);

  await queryClient.prefetchQuery({
    queryKey: otcSearchBaseCurrenciesQueryKey(
      userUuid,
      OTC_DEFAULT_BASE_PARAMS
    ),
    queryFn: async () =>
      toDehydratedQueryData(
        await otcSearchBaseCurrencies(
          userUuid,
          OTC_DEFAULT_BASE_PARAMS,
          request
        )
      ),
  });
}

/**
 * Cookies + React Query prefetch (which stamps `Date.now()`) sit below a
 * Suspense boundary. `connection()` opts the hole into request time so Cache
 * Components does not treat that stamp as a blocking prerender.
 */
async function TradePrefetchBoundary() {
  await connection();
  const queryClient = createServerQueryClient();
  const session = await getServerAuthSession();

  if (session) {
    try {
      await prefetchTradeQueries(
        queryClient,
        session.userUuid,
        session.accessToken
      );
    } catch {
      // Prefetch is best-effort — client island will refetch on error/401.
    }
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={<TradePageSkeleton />}>
        <TradeClient />
      </Suspense>
    </HydrationBoundary>
  );
}

/**
 * Market/side selection lives entirely in the client island: it keeps `?base=`,
 * `?quote=` and `?side=` in sync via `history.replaceState`, so this server
 * component must not read `searchParams` or key off them — doing so remounted
 * the whole island (and refetched every query) on each market switch.
 */
export default function TradePage() {
  return (
    <Suspense fallback={<TradePageSkeleton />}>
      <TradePrefetchBoundary />
    </Suspense>
  );
}

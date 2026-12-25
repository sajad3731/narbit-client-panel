/**
 * OTC market/quote invalidation after a money-moving OTC action (trade submit).
 *
 * The trade form renders two market reads: the per-pair quote
 * (`otc/markets/<base>/<quote>/quote` — the price the confirm modal previews)
 * and the quote-currency list for the selected base
 * (`otc/markets/bases/<base>/quotes`), plus the base-currency search that backs
 * the picker. After a trade is created the quote token is spent and the
 * server-side price/limits can have moved, so every cached OTC market read for
 * the user is stale — leaving them means the form re-renders the pre-trade
 * price until the next refetch interval fires.
 *
 * All of these share the `/api/v1/users/<uuid>/otc/markets` key prefix, so one
 * predicate covers them and keeps covering new market endpoints.
 */
import type { QueryClient } from "@tanstack/react-query";
import { invalidateUserQueriesByPrefix } from "./invalidate-by-prefix";

/**
 * Marks every OTC market query for `userUuid` stale.
 *
 * Callers that navigate right after a trade should NOT await it — see
 * `invalidateUserQueriesByPrefix`.
 */
export function invalidateOtcMarketQuotes(
  queryClient: QueryClient,
  userUuid: string
): Promise<void> {
  return invalidateUserQueriesByPrefix(queryClient, userUuid, "/otc/markets");
}

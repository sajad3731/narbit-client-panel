/**
 * Everything a completed OTC trade makes stale, in one call.
 *
 * Called from two places on purpose:
 *
 *  1. The create-trade POST success handler — the trade form, header wallet
 *     menu and dashboard are mounted right then and must drop their pre-trade
 *     numbers.
 *  2. The trade result page — the POST returns 201 as soon as the trade is
 *     accepted, which can be before the ledger legs settle (the trade may still
 *     be PENDING / AWAITING_FULFILLMENT). A refetch fired at POST time can
 *     therefore read the old balance and cache it as fresh for the 60s default
 *     `staleTime`. Invalidating again once the result page has the trade, and
 *     again whenever its status changes, closes that window. It also covers a
 *     result page opened without the POST having run in this tab (reload, deep
 *     link, another device).
 */
import type { QueryClient } from "@tanstack/react-query";
import { getOtcSearchTradesQueryKey } from "@narbit/data/hooks/otc";
import { invalidateUserBalances } from "./invalidate-balances";
import { invalidateOtcMarketQuotes } from "./invalidate-otc-quotes";

/**
 * Marks the user's wallet reads (every `/ledger/` query: balances, accounts
 * list, portfolio stats, allocation, history), OTC market quotes and the OTC
 * trade list stale.
 *
 * The trade list is matched by its exact path, not a `/otc/trades` prefix, so
 * the `/otc/trades/<uuid>` detail the result page is rendering is left alone —
 * invalidating it from that page would refetch the query that triggered the
 * invalidation.
 *
 * Fire-and-forget: callers navigate (or have just navigated) and must not wait
 * on refetches — see `invalidateUserQueriesByPrefix`.
 */
export function invalidateAfterTrade(
  queryClient: QueryClient,
  userUuid: string
): void {
  if (!userUuid) return;
  void invalidateUserBalances(queryClient, userUuid);
  void invalidateOtcMarketQuotes(queryClient, userUuid);
  void queryClient.invalidateQueries({
    queryKey: getOtcSearchTradesQueryKey(userUuid),
  });
}

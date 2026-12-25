/**
 * Balance invalidation after a money-moving action (trade, deposit, withdraw).
 *
 * The default `staleTime` is 60s, so without an explicit invalidation a user who
 * trades and then opens the wallet can read a pre-trade number for up to a
 * minute. On a money surface that is not a cosmetic bug — see CACHE_TIER in
 * `query-client.ts`.
 *
 * Invalidating the two `ledger/balance/<currency>/<account>` keys the trade form
 * itself renders is not enough: portfolio stats, the accounts list, allocation
 * and history are separate endpoints, and they feed the wallet page, the header
 * wallet menu and the dashboard portfolio card. Ledger reads on the generated
 * key share the `/api/v1/users/<uuid>/ledger/` prefix, so one predicate covers
 * them and keeps covering new ledger endpoints as they are added.
 *
 * Those three screens, though, cache their ledger reads under hand-written keys
 * (`["portfolio-stats", uuid]`, `["accounts", uuid, ...]`, ...) that the path
 * prefix never matches, so they are invalidated by name as well.
 */
import type { QueryClient } from "@tanstack/react-query";
import { invalidateUserQueriesByPrefix } from "./invalidate-by-prefix";

/**
 * Roots of the hand-written ledger query keys, each shaped
 * `[<root>, userUuid, ...params]`. Used by the header wallet menu, the wallet
 * page and the dashboard portfolio card. A new hand-written ledger key must be
 * added here, or it keeps serving a pre-trade number after money moves.
 */
const LEDGER_CUSTOM_KEY_ROOTS: ReadonlySet<string> = new Set([
  "portfolio-stats",
  "portfolio-history",
  "allocation",
  "accounts",
]);

/**
 * Marks every ledger query for `userUuid` stale: the generated
 * `/api/v1/users/<uuid>/ledger/...` keys and the hand-written ones in
 * `LEDGER_CUSTOM_KEY_ROOTS`.
 *
 * Callers that navigate right after the mutation should NOT await it — see
 * `invalidateUserQueriesByPrefix`.
 */
export async function invalidateUserBalances(
  queryClient: QueryClient,
  userUuid: string
): Promise<void> {
  if (!userUuid) return;
  await Promise.all([
    invalidateUserQueriesByPrefix(queryClient, userUuid, "/ledger/"),
    queryClient.invalidateQueries({
      predicate: (query) => {
        const [root, owner] = query.queryKey;
        return (
          typeof root === "string" &&
          LEDGER_CUSTOM_KEY_ROOTS.has(root) &&
          owner === userUuid
        );
      },
    }),
  ]);
}

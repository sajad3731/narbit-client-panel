/**
 * Transfer-history invalidation after creating or cancelling a deposit/withdraw.
 *
 * The history screens (`/history` and its crypto tab) and the per-transfer
 * detail pages are ordinary cached queries, so a user who withdraws and then
 * opens history sees a list without the row they just created for up to the 60s
 * `staleTime`.
 *
 * These are four narrow helpers rather than one `invalidateTransferHistory`
 * because the four families are independent: a fiat withdraw must not spend
 * requests refetching the crypto deposit list. Each prefix covers both the
 * search/list key and the `<uuid>` detail key beneath it, so cancelling from a
 * detail page refreshes that page and the list behind it in one call.
 */
import type { QueryClient } from "@tanstack/react-query";
import { invalidateUserQueriesByPrefix } from "./invalidate-by-prefix";

/** `/crypto/withdraws` — list and detail. */
export function invalidateCryptoWithdrawHistory(
  queryClient: QueryClient,
  userUuid: string
): Promise<void> {
  return invalidateUserQueriesByPrefix(
    queryClient,
    userUuid,
    "/crypto/withdraws"
  );
}

/** `/crypto/deposits` — list and detail. */
export function invalidateCryptoDepositHistory(
  queryClient: QueryClient,
  userUuid: string
): Promise<void> {
  return invalidateUserQueriesByPrefix(
    queryClient,
    userUuid,
    "/crypto/deposits"
  );
}

/** `/fiat/withdraws` — list and detail. */
export function invalidateFiatWithdrawHistory(
  queryClient: QueryClient,
  userUuid: string
): Promise<void> {
  return invalidateUserQueriesByPrefix(
    queryClient,
    userUuid,
    "/fiat/withdraws"
  );
}

/** `/fiat/deposits` — list and detail. */
export function invalidateFiatDepositHistory(
  queryClient: QueryClient,
  userUuid: string
): Promise<void> {
  return invalidateUserQueriesByPrefix(queryClient, userUuid, "/fiat/deposits");
}

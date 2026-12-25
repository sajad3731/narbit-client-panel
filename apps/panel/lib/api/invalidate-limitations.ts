/**
 * Withdraw-limit invalidation after a completed withdraw.
 *
 * `GET /api/v1/users/<uuid>/limitations` returns the KYC-tier withdraw caps and
 * how much of the daily allowance is already spent. A confirmed withdraw
 * consumes allowance, so the cached copy is wrong the moment the confirm
 * succeeds — and it is read on exactly the screens a user revisits right after
 * withdrawing: the fiat withdraw form's max-amount guard, the crypto withdraw
 * detail, and the daily-limit modal. Left stale, the form will accept an amount
 * the server then rejects.
 */
import type { QueryClient } from "@tanstack/react-query";
import { invalidateUserQueriesByPrefix } from "./invalidate-by-prefix";

/**
 * Marks the user's limitations query stale.
 *
 * Callers that navigate right after the confirm should NOT await it — see
 * `invalidateUserQueriesByPrefix`.
 */
export function invalidateUserLimitations(
  queryClient: QueryClient,
  userUuid: string
): Promise<void> {
  return invalidateUserQueriesByPrefix(queryClient, userUuid, "/limitations");
}

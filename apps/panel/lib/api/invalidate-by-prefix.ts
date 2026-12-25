/**
 * Shared mechanics for the user-scoped invalidation helpers in this directory.
 *
 * Orval builds every query key as `[<literal REST path>, ...(params ? [params] : [])]`,
 * so the path is always `queryKey[0]` and a `startsWith` test on it matches a
 * whole endpoint family at once — list and detail, every param variant, and any
 * endpoint added under the same path later. That is why the helpers below key
 * off a path prefix rather than enumerating generated key builders: the
 * enumeration would silently stop covering new endpoints.
 */
import type { QueryClient } from "@tanstack/react-query";

/**
 * Marks every query for `userUuid` whose path starts with
 * `/api/v1/users/<uuid><suffix>` stale.
 *
 * Uses the default `refetchType: "active"`: mounted queries refetch now,
 * unmounted ones refetch when they mount. The returned promise settles once the
 * active refetches finish — callers that are about to navigate should NOT await
 * it, or the navigation waits on a request whose result the outgoing screen
 * will never show.
 *
 * `suffix` must be specific enough to not swallow unrelated reads: the bare
 * user path `/api/v1/users/<uuid>` is a prefix of every user-scoped endpoint,
 * so single-resource invalidations (GetUser) use an exact query key instead.
 */
export function invalidateUserQueriesByPrefix(
  queryClient: QueryClient,
  userUuid: string,
  suffix: string
): Promise<void> {
  if (!userUuid) return Promise.resolve();
  const prefix = `/api/v1/users/${userUuid}${suffix}`;
  return queryClient.invalidateQueries({
    predicate: (query) => {
      const [first] = query.queryKey;
      return typeof first === "string" && first.startsWith(prefix);
    },
  });
}

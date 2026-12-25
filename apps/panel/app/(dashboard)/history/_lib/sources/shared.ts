import { customFetch, type SortOrderType } from "@narbit/data";
import type { QueryKey } from "@tanstack/react-query";
import type { SortOrder } from "../search-params";

export function toApiOrder(order: SortOrder): SortOrderType {
  return order === "asc" ? "ASCENDING" : "DESCENDING";
}

/**
 * GET for a search endpoint with array params exploded
 * (`status_types=A&status_types=B`).
 *
 * The Orval URL builders stringify arrays with `toString()`, which sends
 * `status_types=A,B` — one invalid enum value as far as the API is concerned.
 * That never surfaced because the old screens only sent one status; the
 * grouped status filter sends several. The path comes from the Orval query
 * key, so the request URL and cache key can't drift apart.
 */
export function explodedSearch<TParams extends object, TRaw>(
  getQueryKey: (userUuid: string) => QueryKey
) {
  return (userUuid: string, params: TParams, init: RequestInit) => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      if (Array.isArray(value)) {
        value.forEach((v) => search.append(key, String(v)));
      } else {
        search.append(key, String(value));
      }
    });
    const path = String(getQueryKey(userUuid)[0]);
    const query = search.toString();
    return customFetch<TRaw>(query ? `${path}?${query}` : path, {
      ...init,
      method: "GET",
    });
  };
}

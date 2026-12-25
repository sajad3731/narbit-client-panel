import type { ApiRouterTypeREFERRALSearchReferralsParams } from "../generated/model/api-router-type-referral-search-referrals-params";

/**
 * The backend types `kyc_filter` as a bare string; these are the only two
 * values it accepts. There is no `verified` filter — the verified list is the
 * `all` list narrowed on `is_more_than_basic_kyc`.
 */
export type ReferralKycFilter = "all" | "not_verified";

/** The filter shape the UI works in: camelCase keys and 1-based pages. */
export interface SearchReferralsFilters {
  kycFilter?: ReferralKycFilter;
  page?: number;
  pageSize?: number;
}

/**
 * Turns the UI filters into the wire query params, omitting every absent value
 * rather than emitting it as `undefined`. The params object is the second
 * element of the React Query key, so a stray `undefined` would fragment the
 * cache.
 */
export function serializeSearchReferralsParams(
  filters?: SearchReferralsFilters
): ApiRouterTypeREFERRALSearchReferralsParams {
  const params: ApiRouterTypeREFERRALSearchReferralsParams = {};
  if (!filters) return params;

  if (filters.kycFilter !== undefined) params.kyc_filter = filters.kycFilter;
  if (filters.page !== undefined) params.page = filters.page;
  if (filters.pageSize !== undefined) params.page_size = filters.pageSize;

  return params;
}

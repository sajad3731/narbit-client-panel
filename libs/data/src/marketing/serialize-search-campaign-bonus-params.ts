import type { ApiRouterTypeMARKETINGSearchCampaignBonusParams } from "../generated/model/api-router-type-marketing-search-campaign-bonus-params";
import type { SortOrderType } from "../generated/model/sort-order-type";

/** The filter shape the UI works in: `Date` objects and 1-based pages. */
export interface SearchCampaignBonusFilters {
  createdAtFrom?: Date | string | null;
  createdAtTo?: Date | string | null;
  sortOrder?: SortOrderType;
  page?: number;
  pageSize?: number;
}

function toIsoDateTime(
  value: Date | string | null | undefined
): string | undefined {
  if (value == null) return undefined;
  return value instanceof Date ? value.toISOString() : value;
}

/**
 * Turns the UI filters into the wire query params: `Date` → ISO-8601, and every
 * absent value is omitted rather than emitted as `undefined`. The params object
 * is the second element of the React Query key, so a stray `undefined` would
 * fragment the cache.
 */
export function serializeSearchCampaignBonusParams(
  filters?: SearchCampaignBonusFilters
): ApiRouterTypeMARKETINGSearchCampaignBonusParams {
  const params: ApiRouterTypeMARKETINGSearchCampaignBonusParams = {};
  if (!filters) return params;

  const createdAtFrom = toIsoDateTime(filters.createdAtFrom);
  if (createdAtFrom !== undefined) params.created_at_from = createdAtFrom;

  const createdAtTo = toIsoDateTime(filters.createdAtTo);
  if (createdAtTo !== undefined) params.created_at_to = createdAtTo;

  if (filters.sortOrder !== undefined) params.sort_order = filters.sortOrder;
  if (filters.page !== undefined) params.page = filters.page;
  if (filters.pageSize !== undefined) params.page_size = filters.pageSize;

  return params;
}

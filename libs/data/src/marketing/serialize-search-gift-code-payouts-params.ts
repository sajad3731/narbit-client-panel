import { irtToRial, type Irt } from "@narbit/utils";
import type { ApiRouterTypeMARKETINGSearchGiftCodePayoutsParams } from "../generated/model/api-router-type-marketing-search-gift-code-payouts-params";
import type { CampaignPayoutStatusType } from "../generated/model/campaign-payout-status-type";
import { CurrencyType } from "../generated/model/currency-type";
import type { GiftCodePayoutSortFieldType } from "../generated/model/gift-code-payout-sort-field-type";
import type { GiftCodeVariantType } from "../generated/model/gift-code-variant-type";
import type { SortOrderType } from "../generated/model/sort-order-type";
import { type GiftCodeType } from "../model";

/**
 * The filter shape the UI works in: camelCase keys, `Date` objects, 1-based
 * pages, and Toman for every Rial-denominated bound.
 *
 * `amountFrom` / `amountTo` are Toman only when `currencyTypes` is exclusively
 * IRR — that bound is in the payout currency, so a mixed or missing currency
 * filter leaves the amount in the asset's own unit. `valueInIrtFrom` /
 * `valueInIrtTo` are always Toman.
 */
export interface SearchGiftCodePayoutsFilters {
  statusTypes?: CampaignPayoutStatusType[] | null;
  currencyTypes?: CurrencyType[] | null;
  giftCodeVariantTypes?: GiftCodeVariantType[] | null;
  giftCodeTypes?: GiftCodeType[] | null;
  createdAtFrom?: Date | string | null;
  createdAtTo?: Date | string | null;
  amountFrom?: Irt | number | string | null;
  amountTo?: Irt | number | string | null;
  valueInIrtFrom?: Irt | number | string | null;
  valueInIrtTo?: Irt | number | string | null;
  sortField?: GiftCodePayoutSortFieldType;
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

function amountIsRial(
  currencyTypes: CurrencyType[] | null | undefined
): boolean {
  return (
    currencyTypes != null &&
    currencyTypes.length > 0 &&
    currencyTypes.every((currency) => currency === CurrencyType.IRR)
  );
}

function toWireAmount(
  value: Irt | number | string | null | undefined,
  asRial: boolean
): number | string | undefined {
  if (value == null || value === "") return undefined;
  return asRial ? irtToRial(value) : value;
}

/**
 * Turns the UI filters into the wire query params. Rial amount bounds and every
 * IRR-value bound are multiplied back to Rial. Absent values are omitted
 * rather than emitted as `undefined` — the params object is part of the React
 * Query key, so a stray `undefined` would fragment the cache.
 */
export function serializeSearchGiftCodePayoutsParams(
  filters?: SearchGiftCodePayoutsFilters
): ApiRouterTypeMARKETINGSearchGiftCodePayoutsParams {
  const params: ApiRouterTypeMARKETINGSearchGiftCodePayoutsParams = {};
  if (!filters) return params;

  if (filters.statusTypes != null && filters.statusTypes.length > 0) {
    params.status_types = filters.statusTypes;
  }
  if (filters.currencyTypes != null && filters.currencyTypes.length > 0) {
    params.currency_types = filters.currencyTypes;
  }
  if (
    filters.giftCodeVariantTypes != null &&
    filters.giftCodeVariantTypes.length > 0
  ) {
    params.gift_code_variant_types = filters.giftCodeVariantTypes;
  }

  const createdAtFrom = toIsoDateTime(filters.createdAtFrom);
  if (createdAtFrom !== undefined) params.created_at_from = createdAtFrom;

  const createdAtTo = toIsoDateTime(filters.createdAtTo);
  if (createdAtTo !== undefined) params.created_at_to = createdAtTo;

  const rialAmount = amountIsRial(filters.currencyTypes);
  const amountFrom = toWireAmount(filters.amountFrom, rialAmount);
  if (amountFrom !== undefined) params.amount_from = amountFrom;

  const amountTo = toWireAmount(filters.amountTo, rialAmount);
  if (amountTo !== undefined) params.amount_to = amountTo;

  const valueInIrrFrom = toWireAmount(filters.valueInIrtFrom, true);
  if (valueInIrrFrom !== undefined) params.value_in_irr_from = valueInIrrFrom;

  const valueInIrrTo = toWireAmount(filters.valueInIrtTo, true);
  if (valueInIrrTo !== undefined) params.value_in_irr_to = valueInIrrTo;

  if (filters.sortField !== undefined) params.sort_field = filters.sortField;
  if (filters.sortOrder !== undefined) params.sort_order = filters.sortOrder;
  if (filters.page !== undefined) params.page = filters.page;
  if (filters.pageSize !== undefined) params.page_size = filters.pageSize;
  if (filters.giftCodeTypes !== undefined)
    params.gift_code_types = filters.giftCodeTypes;

  return params;
}

import { decimalize, rialToIrt, type Irt } from "@narbit/utils";
import type {
  apiRouterTypeMARKETINGGetCampaignBonusResponseSuccess,
  apiRouterTypeMARKETINGSearchCampaignBonusResponseSuccess,
} from "../generated/hooks/marketing/marketing";
import type { GetCampaignBonusOutputDTOV1 } from "../generated/model/get-campaign-bonus-output-dto-v1";
import type { SearchCampaignBonusItemsOutputDTOV1 } from "../generated/model/search-campaign-bonus-items-output-dto-v1";
import type { SearchCampaignBonusOutputDTOV1 } from "../generated/model/search-campaign-bonus-output-dto-v1";
import {
  isRialCurrency,
  remapIrrCurrencyToIrt,
} from "../_common/remap-irr-currency";

/**
 * `amount` is denominated in `currency_type`: Rial when that is IRR (converted
 * to Toman, with the meta remapped IRR → TMN so the label matches), otherwise a
 * quantity of the asset itself with the wire padding dropped.
 *
 * `value_in_irr` is always Rial, so it always converts — and because its unit
 * changed it is renamed to `value_in_irt` (see docs/MONEY.md).
 *
 * `GetCampaignBonusOutputDTOV1` (the detail payload) is structurally identical
 * to the list item, so one normalizer serves both.
 */
export interface CampaignBonusNormalized extends Omit<
  SearchCampaignBonusItemsOutputDTOV1,
  "amount" | "value_in_irr"
> {
  amount: Irt | string;
  value_in_irt: Irt;
}

export function normalizeCampaignBonus(
  item: SearchCampaignBonusItemsOutputDTOV1 | GetCampaignBonusOutputDTOV1
): CampaignBonusNormalized {
  const { value_in_irr, ...rest } = item;
  const rial = isRialCurrency(item.currency_type_meta.code);

  return {
    ...rest,
    currency_type_meta: rial
      ? remapIrrCurrencyToIrt(item.currency_type_meta)
      : item.currency_type_meta,
    amount: rial ? rialToIrt(item.amount) : decimalize(item.amount).toFixed(),
    value_in_irt: rialToIrt(value_in_irr),
  };
}

export interface SearchCampaignBonusNormalized extends Omit<
  SearchCampaignBonusOutputDTOV1,
  "items"
> {
  items: CampaignBonusNormalized[];
}

export function normalizeSearchCampaignBonus(
  payload: SearchCampaignBonusOutputDTOV1
): SearchCampaignBonusNormalized {
  return { ...payload, items: payload.items.map(normalizeCampaignBonus) };
}

export interface ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized extends Omit<
  apiRouterTypeMARKETINGSearchCampaignBonusResponseSuccess,
  "data"
> {
  data: SearchCampaignBonusNormalized;
}

export function normalizeApiRouterTypeMARKETINGSearchCampaignBonusResponse(
  response: apiRouterTypeMARKETINGSearchCampaignBonusResponseSuccess
): ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized {
  return { ...response, data: normalizeSearchCampaignBonus(response.data) };
}

export interface ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized extends Omit<
  apiRouterTypeMARKETINGGetCampaignBonusResponseSuccess,
  "data"
> {
  data: CampaignBonusNormalized;
}

export function normalizeApiRouterTypeMARKETINGGetCampaignBonusResponse(
  response: apiRouterTypeMARKETINGGetCampaignBonusResponseSuccess
): ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized {
  return { ...response, data: normalizeCampaignBonus(response.data) };
}

import { decimalize, rialToIrt, type Irt } from "@narbit/utils";
import type { apiRouterTypeMARKETINGSearchCampaignsResponseSuccess } from "../generated/hooks/marketing/marketing";
import type { reportGetCampaignResponseSuccess } from "../generated/hooks/report/report";
import type { CampaignListItemOutputDTOV1 } from "../generated/model/campaign-list-item-output-dto-v1";
import type { GetReportCampaignOutputDTOV1 } from "../generated/model/get-report-campaign-output-dto-v1";
import type { SearchCampaignsOutputDTOV1 } from "../generated/model/search-campaigns-output-dto-v1";
import {
  isRialCurrency,
  remapIrrCurrencyToIrt,
} from "../_common/remap-irr-currency";

/**
 * `bonus_amount` is denominated in `bonus_currency_type`: Rial when that is IRR
 * (converted to Toman, with the meta remapped IRR → TMN so the label matches),
 * otherwise a quantity of the asset itself (grams, a coin count, …) with the
 * wire padding dropped: "0.005000000000000000" → "0.005".
 */
export interface CampaignNormalized extends Omit<
  CampaignListItemOutputDTOV1,
  "bonus_amount"
> {
  bonus_amount: Irt | string;
}

export function normalizeCampaign(
  campaign: CampaignListItemOutputDTOV1
): CampaignNormalized {
  const rial = isRialCurrency(campaign.currency_type_meta.code);

  return {
    ...campaign,
    currency_type_meta: rial
      ? remapIrrCurrencyToIrt(campaign.currency_type_meta)
      : campaign.currency_type_meta,
    bonus_amount: rial
      ? rialToIrt(campaign.bonus_amount)
      : decimalize(campaign.bonus_amount).toFixed(),
  };
}

export interface SearchCampaignsNormalized extends Omit<
  SearchCampaignsOutputDTOV1,
  "items"
> {
  items: CampaignNormalized[];
}

export function normalizeSearchCampaigns(
  payload: SearchCampaignsOutputDTOV1
): SearchCampaignsNormalized {
  return { ...payload, items: payload.items.map(normalizeCampaign) };
}

export interface ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized extends Omit<
  apiRouterTypeMARKETINGSearchCampaignsResponseSuccess,
  "data"
> {
  data: SearchCampaignsNormalized;
}

export function normalizeApiRouterTypeMARKETINGSearchCampaignsResponse(
  response: apiRouterTypeMARKETINGSearchCampaignsResponseSuccess
): ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized {
  return { ...response, data: normalizeSearchCampaigns(response.data) };
}

/**
 * The REPORT campaign detail carries the same shape as a list item plus
 * `bonus_irr_amount` — the bonus valued in Rial regardless of which asset it is
 * paid in, so it always converts and takes the `_irt` name.
 */
export interface ReportCampaignNormalized extends Omit<
  GetReportCampaignOutputDTOV1,
  "bonus_amount" | "bonus_irr_amount"
> {
  bonus_amount: Irt | string;
  bonus_irt_amount: Irt;
}

export function normalizeReportCampaign(
  campaign: GetReportCampaignOutputDTOV1
): ReportCampaignNormalized {
  const { bonus_irr_amount, ...rest } = campaign;
  const rial = isRialCurrency(campaign.currency_type_meta.code);

  return {
    ...rest,
    currency_type_meta: rial
      ? remapIrrCurrencyToIrt(campaign.currency_type_meta)
      : campaign.currency_type_meta,
    bonus_amount: rial
      ? rialToIrt(campaign.bonus_amount)
      : decimalize(campaign.bonus_amount).toFixed(),
    bonus_irt_amount: rialToIrt(bonus_irr_amount),
  };
}

export interface ReportGetCampaignResponseNormalized extends Omit<
  reportGetCampaignResponseSuccess,
  "data"
> {
  data: ReportCampaignNormalized;
}

export function normalizeReportGetCampaignResponse(
  response: reportGetCampaignResponseSuccess
): ReportGetCampaignResponseNormalized {
  return { ...response, data: normalizeReportCampaign(response.data) };
}

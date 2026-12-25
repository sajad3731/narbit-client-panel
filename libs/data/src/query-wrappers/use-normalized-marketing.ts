import {
  getApiRouterTypeMARKETINGGetCampaignBonusQueryOptions,
  getApiRouterTypeMARKETINGSearchCampaignBonusQueryOptions,
  getApiRouterTypeMARKETINGSearchCampaignsQueryOptions,
  getApiRouterTypeMARKETINGSearchGiftCodePayoutsQueryOptions,
  type ApiRouterTypeMARKETINGGetCampaignBonusQueryError,
  type ApiRouterTypeMARKETINGSearchCampaignBonusQueryError,
  type ApiRouterTypeMARKETINGSearchCampaignsQueryError,
  type ApiRouterTypeMARKETINGSearchGiftCodePayoutsQueryError,
} from "../generated/hooks/marketing/marketing";
import type {
  ApiRouterTypeMARKETINGSearchCampaignBonusParams,
  ApiRouterTypeMARKETINGSearchCampaignsParams,
  ApiRouterTypeMARKETINGSearchGiftCodePayoutsParams,
} from "../generated/model";
import {
  normalizeApiRouterTypeMARKETINGSearchCampaignsResponse,
  type ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized,
} from "../marketing/normalize-campaign";
import {
  normalizeApiRouterTypeMARKETINGGetCampaignBonusResponse,
  normalizeApiRouterTypeMARKETINGSearchCampaignBonusResponse,
  type ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized,
  type ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized,
} from "../marketing/normalize-campaign-bonus";
import {
  normalizeApiRouterTypeMARKETINGSearchGiftCodePayoutsResponse,
  type ApiRouterTypeMARKETINGSearchGiftCodePayoutsResponseNormalized,
} from "../marketing/normalize-gift-code-payout";

import { runNormalized } from "./run-normalized";

export function useApiRouterTypeMARKETINGSearchCampaignsNormalized(
  userUuid: string,
  params?: ApiRouterTypeMARKETINGSearchCampaignsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeMARKETINGSearchCampaignsQueryOptions<ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getApiRouterTypeMARKETINGSearchCampaignsQueryOptions<ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeApiRouterTypeMARKETINGSearchCampaignsResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeMARKETINGSearchCampaignsQueryOptions<ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized>
      >[2]
    );

  return runNormalized<
    ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized,
    ApiRouterTypeMARKETINGSearchCampaignsQueryError
  >(queryOptions);
}

export function useApiRouterTypeMARKETINGSearchCampaignBonusNormalized(
  userUuid: string,
  params?: ApiRouterTypeMARKETINGSearchCampaignBonusParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeMARKETINGSearchCampaignBonusQueryOptions<ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getApiRouterTypeMARKETINGSearchCampaignBonusQueryOptions<ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeApiRouterTypeMARKETINGSearchCampaignBonusResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeMARKETINGSearchCampaignBonusQueryOptions<ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized>
      >[2]
    );

  return runNormalized<
    ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized,
    ApiRouterTypeMARKETINGSearchCampaignBonusQueryError
  >(queryOptions);
}

export function useApiRouterTypeMARKETINGGetCampaignBonusNormalized(
  userUuid: string,
  campaignPayoutUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeMARKETINGGetCampaignBonusQueryOptions<ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getApiRouterTypeMARKETINGGetCampaignBonusQueryOptions<ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized>(
      userUuid,
      campaignPayoutUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeApiRouterTypeMARKETINGGetCampaignBonusResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeMARKETINGGetCampaignBonusQueryOptions<ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized>
      >[2]
    );

  return runNormalized<
    ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized,
    ApiRouterTypeMARKETINGGetCampaignBonusQueryError
  >(queryOptions);
}

export function useApiRouterTypeMARKETINGSearchGiftCodePayoutsNormalized(
  userUuid: string,
  params?: ApiRouterTypeMARKETINGSearchGiftCodePayoutsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getApiRouterTypeMARKETINGSearchGiftCodePayoutsQueryOptions<ApiRouterTypeMARKETINGSearchGiftCodePayoutsResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getApiRouterTypeMARKETINGSearchGiftCodePayoutsQueryOptions<ApiRouterTypeMARKETINGSearchGiftCodePayoutsResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeApiRouterTypeMARKETINGSearchGiftCodePayoutsResponse,
        },
      } as Parameters<
        typeof getApiRouterTypeMARKETINGSearchGiftCodePayoutsQueryOptions<ApiRouterTypeMARKETINGSearchGiftCodePayoutsResponseNormalized>
      >[2]
    );

  return runNormalized<
    ApiRouterTypeMARKETINGSearchGiftCodePayoutsResponseNormalized,
    ApiRouterTypeMARKETINGSearchGiftCodePayoutsQueryError
  >(queryOptions);
}

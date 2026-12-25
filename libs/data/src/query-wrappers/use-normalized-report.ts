import {
  getReportGetCampaignQueryOptions,
  getReportGetManualTradeQueryOptions,
  getReportGetReferralTotalBonusQueryOptions,
  getReportSearchManualTradesQueryOptions,
  type ReportGetCampaignQueryError,
  type ReportGetManualTradeQueryError,
  type ReportGetReferralTotalBonusQueryError,
  type ReportSearchManualTradesQueryError,
} from "../generated/hooks";
import type { ReportSearchManualTradesParams } from "../generated/model";
import {
  normalizeReportGetManualTradeResponse,
  normalizeReportSearchManualTradesResponse,
  type ReportGetManualTradeResponseNormalized,
  type ReportSearchManualTradesResponseNormalized,
} from "../report/normalize-report";
import {
  normalizeReportGetCampaignResponse,
  type ReportGetCampaignResponseNormalized,
} from "../marketing/normalize-campaign";
import {
  normalizeReportGetReferralTotalBonusResponse,
  type ReportGetReferralTotalBonusResponseNormalized,
} from "../referral/normalize-referral-total-bonus";

import { runNormalized } from "./run-normalized";

export function useReportSearchManualTradesNormalized(
  userUuid: string,
  params?: ReportSearchManualTradesParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getReportSearchManualTradesQueryOptions<ReportSearchManualTradesResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getReportSearchManualTradesQueryOptions<ReportSearchManualTradesResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeReportSearchManualTradesResponse,
        },
      } as Parameters<
        typeof getReportSearchManualTradesQueryOptions<ReportSearchManualTradesResponseNormalized>
      >[2]
    );

  return runNormalized<
    ReportSearchManualTradesResponseNormalized,
    ReportSearchManualTradesQueryError
  >(queryOptions);
}

export function useReportGetManualTradeNormalized(
  userUuid: string,
  manualTradeUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getReportGetManualTradeQueryOptions<ReportGetManualTradeResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getReportGetManualTradeQueryOptions<ReportGetManualTradeResponseNormalized>(
      userUuid,
      manualTradeUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeReportGetManualTradeResponse,
        },
      } as Parameters<
        typeof getReportGetManualTradeQueryOptions<ReportGetManualTradeResponseNormalized>
      >[2]
    );

  return runNormalized<
    ReportGetManualTradeResponseNormalized,
    ReportGetManualTradeQueryError
  >(queryOptions);
}

export function useReportGetCampaignNormalized(
  userUuid: string,
  campaignUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getReportGetCampaignQueryOptions<ReportGetCampaignResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getReportGetCampaignQueryOptions<ReportGetCampaignResponseNormalized>(
      userUuid,
      campaignUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeReportGetCampaignResponse,
        },
      } as Parameters<
        typeof getReportGetCampaignQueryOptions<ReportGetCampaignResponseNormalized>
      >[2]
    );

  return runNormalized<
    ReportGetCampaignResponseNormalized,
    ReportGetCampaignQueryError
  >(queryOptions);
}

export function useReportGetReferralTotalBonusNormalized(
  userUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getReportGetReferralTotalBonusQueryOptions<ReportGetReferralTotalBonusResponseNormalized>
        >[1]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getReportGetReferralTotalBonusQueryOptions<ReportGetReferralTotalBonusResponseNormalized>(
      userUuid,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeReportGetReferralTotalBonusResponse,
        },
      } as Parameters<
        typeof getReportGetReferralTotalBonusQueryOptions<ReportGetReferralTotalBonusResponseNormalized>
      >[1]
    );

  return runNormalized<
    ReportGetReferralTotalBonusResponseNormalized,
    ReportGetReferralTotalBonusQueryError
  >(queryOptions);
}

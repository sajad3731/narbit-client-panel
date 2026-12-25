import {
  getOtcGetTradeQueryOptions,
  getOtcSearchTradesQueryOptions,
  getOtcListQuotesForBaseQueryOptions,
  getOtcGetQuoteQueryOptions,
  getOtcGetLimitOrderParamsQueryOptions,
  type OtcGetTradeQueryError,
  type OtcSearchTradesQueryError,
  type OtcListQuotesForBaseQueryError,
  type OtcGetQuoteQueryError,
  type OtcGetLimitOrderParamsQueryError,
} from "../generated/hooks/otc/otc";
import type {
  CurrencyType,
  OtcGetQuoteParams,
  OtcGetLimitOrderParamsParams,
  OtcSearchTradesParams,
} from "../generated/model";
import {
  normalizeOtcGetTradeResponse,
  normalizeOtcListTradesResponse,
  type OtcGetTradeResponseNormalized,
  type OtcListTradesResponseNormalized,
} from "../otc/normalize-trade";
import {
  normalizeOtcListQuotesForBaseResponse,
  type OtcListQuotesForBaseResponseNormalized,
} from "../otc/normalize-quotes-for-base";
import {
  normalizeOtcGetQuoteResponse,
  type OtcGetQuoteResponseNormalized,
} from "../otc/normalize-quote";
import {
  normalizeOtcGetLimitOrderParamsResponse,
  type OtcGetLimitOrderParamsResponseNormalized,
} from "../otc/normalize-limit-order-params";
import { runNormalized } from "./run-normalized";

export function useOtcGetTradeNormalized(
  userUuid: string,
  tradeUuid: string,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getOtcGetTradeQueryOptions<OtcGetTradeResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getOtcGetTradeQueryOptions<OtcGetTradeResponseNormalized>(
      userUuid,
      tradeUuid,
      {
        ...options,
        query: { ...options?.query, select: normalizeOtcGetTradeResponse },
      } as Parameters<
        typeof getOtcGetTradeQueryOptions<OtcGetTradeResponseNormalized>
      >[2]
    );
  return runNormalized<OtcGetTradeResponseNormalized, OtcGetTradeQueryError>(
    queryOptions
  );
}

export function useOtcListQuotesForBaseNormalized(
  userUuid: string,
  baseCurrencyType: CurrencyType,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getOtcListQuotesForBaseQueryOptions<OtcListQuotesForBaseResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getOtcListQuotesForBaseQueryOptions<OtcListQuotesForBaseResponseNormalized>(
      userUuid,
      baseCurrencyType,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeOtcListQuotesForBaseResponse,
        },
      } as Parameters<
        typeof getOtcListQuotesForBaseQueryOptions<OtcListQuotesForBaseResponseNormalized>
      >[2]
    );
  return runNormalized<
    OtcListQuotesForBaseResponseNormalized,
    OtcListQuotesForBaseQueryError
  >(queryOptions);
}

export function useOtcGetQuoteNormalized(
  userUuid: string,
  baseCurrencyType: CurrencyType,
  quoteCurrencyType: CurrencyType,
  params: OtcGetQuoteParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getOtcGetQuoteQueryOptions<OtcGetQuoteResponseNormalized>
        >[4]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getOtcGetQuoteQueryOptions<OtcGetQuoteResponseNormalized>(
      userUuid,
      baseCurrencyType,
      quoteCurrencyType,
      params,
      {
        ...options,
        query: { ...options?.query, select: normalizeOtcGetQuoteResponse },
      } as Parameters<
        typeof getOtcGetQuoteQueryOptions<OtcGetQuoteResponseNormalized>
      >[4]
    );
  return runNormalized<OtcGetQuoteResponseNormalized, OtcGetQuoteQueryError>(
    queryOptions
  );
}

export function useOtcListTradesNormalized(
  userUuid: string,
  params?: OtcSearchTradesParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getOtcSearchTradesQueryOptions<OtcListTradesResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getOtcSearchTradesQueryOptions<OtcListTradesResponseNormalized>(
      userUuid,
      params,
      {
        ...options,
        query: { ...options?.query, select: normalizeOtcListTradesResponse },
      } as Parameters<
        typeof getOtcSearchTradesQueryOptions<OtcListTradesResponseNormalized>
      >[2]
    );
  return runNormalized<
    OtcListTradesResponseNormalized,
    OtcSearchTradesQueryError
  >(queryOptions);
}

/** Prices and order values of an IRR market come back in Toman. */
export function useOtcGetLimitOrderParamsNormalized(
  userUuid: string,
  baseCurrencyType: CurrencyType,
  quoteCurrencyType: CurrencyType,
  params: OtcGetLimitOrderParamsParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getOtcGetLimitOrderParamsQueryOptions<OtcGetLimitOrderParamsResponseNormalized>
        >[4]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getOtcGetLimitOrderParamsQueryOptions<OtcGetLimitOrderParamsResponseNormalized>(
      userUuid,
      baseCurrencyType,
      quoteCurrencyType,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: (response) =>
            normalizeOtcGetLimitOrderParamsResponse(
              response,
              quoteCurrencyType
            ),
        },
      } as Parameters<
        typeof getOtcGetLimitOrderParamsQueryOptions<OtcGetLimitOrderParamsResponseNormalized>
      >[4]
    );
  return runNormalized<
    OtcGetLimitOrderParamsResponseNormalized,
    OtcGetLimitOrderParamsQueryError
  >(queryOptions);
}

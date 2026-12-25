import {
  getPricesGetMarketStatsV2QueryOptions,
  getPricesGetBulkCurrencyPricesQueryOptions,
  getPricesGetCurrencySparklineQueryOptions,
  type PricesGetMarketStatsV2QueryError,
  type PricesGetBulkCurrencyPricesQueryError,
  type PricesGetCurrencySparklineQueryError,
} from "../generated/hooks/prices/prices";
import type {
  CurrencyType,
  PricesGetMarketStatsV2Params,
  PricesGetBulkCurrencyPricesParams,
  PricesGetCurrencySparklineParams,
} from "../generated/model";
import {
  normalizeMarketStatsV2Response,
  type PricesGetMarketStatsV2ResponseNormalized,
} from "../prices/normalize-market-stats";
import {
  normalizeBulkCurrencyPricesResponse,
  type PricesGetBulkCurrencyPricesResponseNormalized,
} from "../prices/normalize-currency-prices";
import {
  normalizeCurrencySparklineResponse,
  type PricesGetCurrencySparklineResponseNormalized,
} from "../prices/normalize-currency-sparkline";
import { runNormalized } from "./run-normalized";

export function usePricesGetBulkCurrencyPricesNormalized(
  params?: PricesGetBulkCurrencyPricesParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getPricesGetBulkCurrencyPricesQueryOptions<PricesGetBulkCurrencyPricesResponseNormalized>
        >[1]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getPricesGetBulkCurrencyPricesQueryOptions<PricesGetBulkCurrencyPricesResponseNormalized>(
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeBulkCurrencyPricesResponse,
        },
      } as Parameters<
        typeof getPricesGetBulkCurrencyPricesQueryOptions<PricesGetBulkCurrencyPricesResponseNormalized>
      >[1]
    );
  return runNormalized<
    PricesGetBulkCurrencyPricesResponseNormalized,
    PricesGetBulkCurrencyPricesQueryError
  >(queryOptions);
}

export function usePricesGetCurrencySparklineNormalized(
  currencyType: CurrencyType,
  params?: PricesGetCurrencySparklineParams,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getPricesGetCurrencySparklineQueryOptions<PricesGetCurrencySparklineResponseNormalized>
        >[2]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getPricesGetCurrencySparklineQueryOptions<PricesGetCurrencySparklineResponseNormalized>(
      currencyType,
      params,
      {
        ...options,
        query: {
          ...options?.query,
          select: normalizeCurrencySparklineResponse,
        },
      } as Parameters<
        typeof getPricesGetCurrencySparklineQueryOptions<PricesGetCurrencySparklineResponseNormalized>
      >[2]
    );
  return runNormalized<
    PricesGetCurrencySparklineResponseNormalized,
    PricesGetCurrencySparklineQueryError
  >(queryOptions);
}

export function usePricesGetMarketStatsV2Normalized(
  params?: PricesGetMarketStatsV2Params,
  options?: {
    query?: Omit<
      NonNullable<
        Parameters<
          typeof getPricesGetMarketStatsV2QueryOptions<PricesGetMarketStatsV2ResponseNormalized>
        >[1]
      >["query"],
      "select"
    >;
    request?: RequestInit;
  }
) {
  const queryOptions =
    getPricesGetMarketStatsV2QueryOptions<PricesGetMarketStatsV2ResponseNormalized>(
      params,
      {
        ...options,
        query: { ...options?.query, select: normalizeMarketStatsV2Response },
      } as Parameters<
        typeof getPricesGetMarketStatsV2QueryOptions<PricesGetMarketStatsV2ResponseNormalized>
      >[1]
    );
  return runNormalized<
    PricesGetMarketStatsV2ResponseNormalized,
    PricesGetMarketStatsV2QueryError
  >(queryOptions);
}
